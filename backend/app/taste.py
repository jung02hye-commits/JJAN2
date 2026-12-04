"""취향 기능 (왓챠피디아 레퍼런스)
- 별점(0.5~5.0)을 남기고
- 같은 술을 평가한 사람들과 '취향 일치도'를 계산해
- 유저 페이지에서 둘 다 좋아한 술 / 그 사람이 좋아했는데 내가 안 마셔본 술 / 그 사람이 별로였던 술 / 평가가 갈린 술을 보여준다.
"""

import random

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from . import models as m
from . import schemas as s
from .catalog import DRINKS, card, load_products
from .db import get_db

router = APIRouter(prefix="/api")

MIN_COMMON = 3  # 일치도를 계산하려면 함께 평가한 술이 이만큼 있어야 함
LIKE = 4.0  # 이 점수 이상이면 '좋아함'
DISLIKE = 2.0  # 이 점수 이하면 '별로'
CONFLICT = 2.5  # 두 사람 점수 차이가 이 이상이면 '평가가 갈린 술'


# ------------------------------------------------------------------ 계산 (DB 없이 테스트 가능)
def match_score(mine: dict[int, float], theirs: dict[int, float]) -> tuple[int | None, int]:
    """취향 일치도(%)와 함께 평가한 술 개수. 평균 점수 차이가 0이면 100%, 4.5(최대)면 0%."""
    common = mine.keys() & theirs.keys()
    if len(common) < MIN_COMMON:
        return None, len(common)
    diff = sum(abs(mine[p] - theirs[p]) for p in common) / len(common)
    return round((1 - diff / 4.5) * 100), len(common)


def rank_key(match: int, common: int) -> float:
    """함께 평가한 술이 적으면 일치도를 조금 깎아서 정렬 (우연히 2~3개 겹친 100% 방지)"""
    return match * common / (common + 3)


def compare(mine: dict[int, float], theirs: dict[int, float]) -> dict[str, list[int]]:
    common = mine.keys() & theirs.keys()
    return {
        "both_liked": sorted([p for p in common if mine[p] >= LIKE and theirs[p] >= LIKE], key=lambda p: -(mine[p] + theirs[p])),
        "conflicts": sorted([p for p in common if abs(mine[p] - theirs[p]) >= CONFLICT], key=lambda p: -abs(mine[p] - theirs[p])),
        "their_liked_new": sorted([p for p in theirs if p not in mine and theirs[p] >= LIKE], key=lambda p: -theirs[p]),
        "their_disliked": sorted([p for p in theirs if theirs[p] <= DISLIKE], key=lambda p: theirs[p]),
    }


# ------------------------------------------------------------------ DB 도우미
def get_or_create_user(db: Session, device_id: str) -> m.User:
    u = db.scalar(select(m.User).where(m.User.device_id == device_id))
    if u is None:
        u = m.User(device_id=device_id, nickname="잔친구")
        db.add(u)
        db.flush()
        u.nickname = f"잔친구{u.id:03d}"
        db.commit()
    return u


def ratings_of(db: Session, user_id: int) -> dict[int, float]:
    return {r.product_id: r.score for r in db.scalars(select(m.Rating).where(m.Rating.user_id == user_id))}


def upsert_rating(db: Session, user_id: int, product_id: int, score: float | None) -> None:
    r = db.scalar(select(m.Rating).where(m.Rating.user_id == user_id, m.Rating.product_id == product_id))
    if score is None:
        if r:
            db.delete(r)
    elif r:
        r.score = score
    else:
        db.add(m.Rating(user_id=user_id, product_id=product_id, score=score))


def all_ratings(db: Session) -> dict[int, dict[int, float]]:
    out: dict[int, dict[int, float]] = {}
    for r in db.scalars(select(m.Rating)):
        out.setdefault(r.user_id, {})[r.product_id] = r.score
    return out


# ------------------------------------------------------------------ 스키마
class UserOut(BaseModel):
    id: int
    nickname: str
    bio: str
    is_sample: bool
    rating_count: int = 0


class MeIn(BaseModel):
    nickname: str = Field(min_length=1, max_length=12)
    bio: str = Field(default="", max_length=40)


class RatingIn(BaseModel):
    product_id: int
    score: float | None = None  # None이면 평가 삭제

    @field_validator("score")
    @classmethod
    def half_steps(cls, v):
        if v is not None and (v < 0.5 or v > 5 or (v * 2) % 1):
            raise ValueError("별점은 0.5부터 5.0까지 0.5 단위예요.")
        return v


class RatedProduct(BaseModel):
    product: s.ProductCard
    my_score: float | None = None
    their_score: float | None = None


class SimilarUser(BaseModel):
    user: UserOut
    match: int
    common_count: int
    both_liked: list[str] = []  # 둘 다 좋아한 술 이름 (최대 3개)


class SimilarOut(BaseModel):
    my_count: int
    need: int  # 일치도를 보려면 더 평가해야 하는 개수 (0이면 충분)
    users: list[SimilarUser]


class UserPage(BaseModel):
    user: UserOut
    is_me: bool
    match: int | None
    common_count: int
    avg_score: float | None
    favorite_category: str | None
    both_liked: list[RatedProduct]
    their_liked_new: list[RatedProduct]
    their_disliked: list[RatedProduct]
    conflicts: list[RatedProduct]
    all_rated: list[RatedProduct]


class ProductRatings(BaseModel):
    my_score: float | None
    avg: float | None
    count: int
    taste_mates: list[dict]  # 취향 비슷한 사람들의 이 술 평가 [{user_id, nickname, match, score}]


def user_out(db: Session, u: m.User) -> UserOut:
    n = db.scalar(select(func.count(m.Rating.id)).where(m.Rating.user_id == u.id)) or 0
    return UserOut(id=u.id, nickname=u.nickname, bio=u.bio, is_sample=u.is_sample, rating_count=n)


def cards_by_id(db: Session) -> dict[int, s.ProductCard]:
    return {p.id: card(p) for p in load_products(db, select(m.Product).where(m.Product.category.in_(DRINKS)))}


# ------------------------------------------------------------------ API
@router.get("/me", response_model=UserOut)
def get_me(device_id: str, db: Session = Depends(get_db)):
    return user_out(db, get_or_create_user(db, device_id))


@router.patch("/me", response_model=UserOut)
def update_me(body: MeIn, device_id: str, db: Session = Depends(get_db)):
    u = get_or_create_user(db, device_id)
    u.nickname, u.bio = body.nickname.strip(), body.bio.strip()
    db.commit()
    return user_out(db, u)


@router.put("/ratings", response_model=UserOut)
def put_rating(body: RatingIn, device_id: str, db: Session = Depends(get_db)):
    if not db.get(m.Product, body.product_id):
        raise HTTPException(404, "술을 찾을 수 없어요.")
    u = get_or_create_user(db, device_id)
    upsert_rating(db, u.id, body.product_id, body.score)
    db.commit()
    return user_out(db, u)


@router.get("/rate/items", response_model=list[RatedProduct])
def rate_items(device_id: str, db: Session = Depends(get_db)):
    """평가하기 화면: 인기순 술 목록 + 내 별점"""
    u = get_or_create_user(db, device_id)
    mine = ratings_of(db, u.id)
    products = sorted(load_products(db, select(m.Product).where(m.Product.category.in_(DRINKS))), key=lambda p: -p.popularity)
    return [RatedProduct(product=card(p), my_score=mine.get(p.id)) for p in products]


@router.get("/taste/similar", response_model=SimilarOut)
def similar_users(device_id: str, db: Session = Depends(get_db)):
    me = get_or_create_user(db, device_id)
    everyone = all_ratings(db)
    mine = everyone.get(me.id, {})
    names = {p.id: p.name for p in db.scalars(select(m.Product))}
    rows = []
    for u in db.scalars(select(m.User).where(m.User.id != me.id)):
        theirs = everyone.get(u.id, {})
        match, common = match_score(mine, theirs)
        if match is None:
            continue
        liked = compare(mine, theirs)["both_liked"][:3]
        rows.append((rank_key(match, common), SimilarUser(user=user_out(db, u), match=match, common_count=common, both_liked=[names[p] for p in liked])))
    rows.sort(key=lambda r: -r[0])
    return SimilarOut(my_count=len(mine), need=max(0, 5 - len(mine)), users=[r[1] for r in rows[:20]])


@router.get("/users/{user_id}", response_model=UserPage)
def user_page(user_id: int, device_id: str, db: Session = Depends(get_db)):
    u = db.get(m.User, user_id)
    if not u:
        raise HTTPException(404, "사용자를 찾을 수 없어요.")
    me = get_or_create_user(db, device_id)
    mine, theirs = ratings_of(db, me.id), ratings_of(db, u.id)
    cards = cards_by_id(db)
    match, common = match_score(mine, theirs) if u.id != me.id else (None, 0)
    groups = compare(mine, theirs) if u.id != me.id else {k: [] for k in ["both_liked", "conflicts", "their_liked_new", "their_disliked"]}

    def items(ids: list[int], limit: int = 12) -> list[RatedProduct]:
        return [RatedProduct(product=cards[p], my_score=mine.get(p), their_score=theirs.get(p)) for p in ids[:limit] if p in cards]

    cat_scores: dict[str, list[float]] = {}
    for p, sc in theirs.items():
        if p in cards:
            cat_scores.setdefault(cards[p].category, []).append(sc)
    fav = max(cat_scores, key=lambda c: (sum(cat_scores[c]) / len(cat_scores[c]), len(cat_scores[c]))) if cat_scores else None

    return UserPage(
        user=user_out(db, u),
        is_me=u.id == me.id,
        match=match,
        common_count=common,
        avg_score=round(sum(theirs.values()) / len(theirs), 1) if theirs else None,
        favorite_category=fav,
        both_liked=items(groups["both_liked"]),
        their_liked_new=items(groups["their_liked_new"]),
        their_disliked=items(groups["their_disliked"]),
        conflicts=items(groups["conflicts"]),
        all_rated=items(sorted(theirs, key=lambda p: -theirs[p]), limit=100),
    )


@router.get("/products/{product_id}/ratings", response_model=ProductRatings)
def product_ratings(product_id: int, device_id: str, db: Session = Depends(get_db)):
    me = get_or_create_user(db, device_id)
    everyone = all_ratings(db)
    mine = everyone.get(me.id, {})
    scores = [r[product_id] for uid, r in everyone.items() if product_id in r and uid != me.id]
    if product_id in mine:
        scores.append(mine[product_id])
    mates = []
    for u in db.scalars(select(m.User).where(m.User.id != me.id)):
        theirs = everyone.get(u.id, {})
        if product_id not in theirs:
            continue
        match, common = match_score(mine, theirs)
        if match is not None and match >= 70:
            mates.append((rank_key(match, common), {"user_id": u.id, "nickname": u.nickname, "match": match, "score": theirs[product_id]}))
    mates.sort(key=lambda x: -x[0])
    return ProductRatings(
        my_score=mine.get(product_id),
        avg=round(sum(scores) / len(scores), 1) if scores else None,
        count=len(scores),
        taste_mates=[x[1] for x in mates[:3]],
    )


# ------------------------------------------------------------------ 샘플 사용자 (테스트용 가상 인물)
SAMPLE_USERS = [
    ("달달한게최고", "단 술만 마셔요", {"달달한": 1.5, "순한": 1.0, "묵직한": -1.5, "깔끔한": -0.4}),
    ("와인초보민지", "모스카토로 입문했어요", {"달달한": 1.2, "순한": 0.8, "톡 쏘는": 0.6, "묵직한": -1.2, "cat:위스키": -1.0}),
    ("하이볼장인", "탄산수는 늘 냉장고에", {"method:하이볼": 1.5, "깔끔한": 1.0, "톡 쏘는": 0.8, "cat:칵테일": 0.8, "달달한": -0.4}),
    ("레드와인러버", "고기엔 레드", {"묵직한": 2.0, "sub:레드": 1.5, "달달한": -1.5, "톡 쏘는": -0.6}),
    ("상큼상큼", "산미 좋아해요", {"상큼한": 1.6, "톡 쏘는": 1.0, "묵직한": -1.0, "달달한": -0.3}),
    ("홈카페바텐더", "집에서 칵테일 만들어요", {"cat:리큐르": 1.6, "달달한": 0.8, "cat:와인": -0.4}),
    ("위스키입문러", "하이볼 말고 온더락도 도전 중", {"cat:위스키": 1.4, "묵직한": 0.6, "달달한": 0.3, "cat:과실주": -1.0}),
    ("스파클링요정", "기념일엔 무조건 스파클링", {"sub:스파클링": 1.5, "톡 쏘는": 1.2, "sub:로제": 0.6, "묵직한": -1.2}),
    ("과일향파", "과일 향 나는 술이면 다 좋아", {"sub:멜론": 1.6, "sub:복숭아": 1.6, "sub:청사과": 1.4, "sub:코코넛": 1.2, "cat:과실주": 1.5, "달달한": 0.6, "묵직한": -1.0}),
    ("드라이파", "단 술은 별로예요", {"깔끔한": 1.6, "달달한": -1.6, "상큼한": 0.6, "순한": -0.4}),
    ("가성비탐험가", "2만 원 아래 맛있는 술 찾는 중", {"price": 1.0, "톡 쏘는": 0.3}),
    ("선물고수", "부모님 선물 담당", {"occ:선물": 1.6, "묵직한": 0.6, "순한": -0.3}),
]


def sample_score(p: m.Product, min_price: int | None, prefs: dict[str, float], rnd: random.Random) -> float:
    w = 0.0
    for k, v in prefs.items():
        if ":" in k:
            kind, val = k.split(":", 1)
            hit = (kind == "cat" and p.category == val) or (kind == "sub" and p.subcategory == val) or \
                  (kind == "method" and val in (p.drink_methods or [])) or (kind == "occ" and val in (p.occasions or []))
            w += v if hit else 0
        elif k == "price" and min_price:
            w += v * (25000 - min_price) / 15000
        elif k in (p.tastes or []):
            w += v
    raw = 3.0 + 0.8 * w + rnd.gauss(0, 0.45)
    return min(5.0, max(0.5, round(raw * 2) / 2))


def seed_samples(db: Session) -> None:
    rnd = random.Random(42)
    products = load_products(db, select(m.Product).where(m.Product.category.in_(DRINKS)))
    prices = {p.id: card(p).min_price for p in products}
    for nickname, bio, prefs in SAMPLE_USERS:
        if db.scalar(select(m.User.id).where(m.User.nickname == nickname, m.User.is_sample)):
            continue  # 이미 있으면 건드리지 않음 (재시작해도 평가가 늘지 않게)
        u = m.User(nickname=nickname, bio=bio, is_sample=True)
        db.add(u)
        db.flush()
        for p in products:
            if rnd.random() > 0.72:
                continue
            db.add(m.Rating(user_id=u.id, product_id=p.id, score=sample_score(p, prices[p.id], prefs, rnd)))
    db.commit()

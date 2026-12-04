"""취향 기능 (왓챠피디아 레퍼런스) — 계산 로직과 샘플 사용자.

API 라우트는 main.py 맨 아래 '취향' 구역에 있어요.
"""

import random
from datetime import date

from sqlalchemy import select
from sqlalchemy.orm import Session

from .models import Product, Rating, User

MIN_COMMON = 3  # 일치도를 계산하려면 함께 평가한 술이 이만큼 있어야 함
LIKE = 4.0  # 이 점수 이상이면 '좋아함'
DISLIKE = 2.0  # 이 점수 이하면 '별로'
CONFLICT = 2.5  # 두 사람 점수 차이가 이 이상이면 '평가가 갈린 술'


def match_score(mine: dict[int, float], theirs: dict[int, float]) -> tuple[int | None, int]:
    """취향 일치도(%)와 함께 평가한 술 개수. 평균 별점 차이가 0이면 100%, 4.5(최대)면 0%."""
    common = mine.keys() & theirs.keys()
    if len(common) < MIN_COMMON:
        return None, len(common)
    diff = sum(abs(mine[p] - theirs[p]) for p in common) / len(common)
    return round((1 - diff / 4.5) * 100), len(common)


def rank_key(match: int, common: int) -> float:
    """함께 평가한 술이 적으면 조금 깎아서 정렬 (우연히 3개 겹친 100% 방지)"""
    return match * common / (common + 3)


def compare(mine: dict[int, float], theirs: dict[int, float]) -> dict[str, list[int]]:
    common = mine.keys() & theirs.keys()
    return {
        "both_liked": sorted([p for p in common if mine[p] >= LIKE and theirs[p] >= LIKE], key=lambda p: -(mine[p] + theirs[p])),
        "conflicts": sorted([p for p in common if abs(mine[p] - theirs[p]) >= CONFLICT], key=lambda p: -abs(mine[p] - theirs[p])),
        "their_liked_new": sorted([p for p in theirs if p not in mine and theirs[p] >= LIKE], key=lambda p: -theirs[p]),
        "their_disliked": sorted([p for p in theirs if theirs[p] <= DISLIKE], key=lambda p: theirs[p]),
    }


def ratings_of(db: Session, user_id: int) -> dict[int, float]:
    return {r.product_id: r.score for r in db.scalars(select(Rating).where(Rating.user_id == user_id))}


def all_ratings(db: Session) -> dict[int, dict[int, float]]:
    out: dict[int, dict[int, float]] = {}
    for r in db.scalars(select(Rating)):
        out.setdefault(r.user_id, {})[r.product_id] = r.score
    return out


def upsert_rating(db: Session, user_id: int, product_id: int, score: float | None) -> None:
    r = db.scalar(select(Rating).where(Rating.user_id == user_id, Rating.product_id == product_id))
    if score is None:
        if r:
            db.delete(r)
    elif r:
        r.score = score
    else:
        db.add(Rating(user_id=user_id, product_id=product_id, score=score))


def nickname_of(u: User) -> str:
    return u.nickname or f"잔친구{u.id:03d}"


# --------------------------------------------------------------------------- #
# 샘플 사용자 (테스트용 가상 인물, 화면에 '샘플'로 표시)
# --------------------------------------------------------------------------- #
SAMPLE_USERS = [
    ("달달한게최고", "단 술만 마셔요", {"달달한": 1.5, "순한": 1.0, "묵직한": -1.2, "깔끔한": -0.4}),
    ("와인초보민지", "모스카토로 입문했어요", {"달달한": 1.2, "순한": 0.8, "톡 쏘는": 0.6, "묵직한": -1.2, "cat:위스키": -1.0}),
    ("하이볼장인", "탄산수는 늘 냉장고에", {"cat:하이볼·RTD": 1.4, "깔끔한": 1.0, "톡 쏘는": 0.8, "sub:버번": 1.0, "달달한": -0.4}),
    ("레드와인러버", "고기엔 레드", {"묵직한": 1.6, "sub:레드": 1.6, "달달한": -1.5, "톡 쏘는": -0.6}),
    ("상큼상큼", "산미 좋아해요", {"상큼한": 1.6, "톡 쏘는": 1.0, "묵직한": -1.0, "달달한": -0.3}),
    ("홈카페바텐더", "집에서 칵테일 만들어요", {"cat:리큐르": 1.6, "달달한": 0.8, "cat:맥주": -0.6}),
    ("위스키입문러", "하이볼 말고 온더락도 도전 중", {"cat:위스키": 1.6, "묵직한": 0.6, "달달한": 0.2, "cat:과실주": -1.0}),
    ("스파클링요정", "기념일엔 무조건 스파클링", {"sub:스파클링": 1.5, "톡 쏘는": 1.2, "sub:로제": 0.6, "묵직한": -1.2}),
    ("과일향파", "과일 향 나는 술이면 다 좋아", {"sub:멜론": 1.6, "sub:복숭아": 1.6, "sub:청사과": 1.4, "sub:코코넛": 1.2, "cat:과실주": 1.5, "달달한": 0.6, "묵직한": -1.0}),
    ("드라이파", "단 술은 별로예요", {"깔끔한": 1.6, "달달한": -1.6, "상큼한": 0.6, "순한": -0.4}),
    ("가성비탐험가", "2만 원 아래 맛있는 술 찾는 중", {"price": 1.0, "톡 쏘는": 0.3}),
    ("막걸리사랑", "전통주가 제일 좋아요", {"cat:전통주": 1.8, "순한": 0.6, "cat:위스키": -0.8}),
]


def sample_score(p: Product, prefs: dict[str, float], rnd: random.Random) -> float:
    w = 0.0
    for k, v in prefs.items():
        if ":" in k:
            kind, val = k.split(":", 1)
            hit = (kind == "cat" and p.category == val) or (kind == "sub" and p.subtype == val)
            w += v if hit else 0
        elif k == "price":
            w += v * (25000 - p.price) / 15000
        elif k in (p.tastes or []):
            w += v
    raw = 3.0 + 0.8 * w + rnd.gauss(0, 0.45)
    return min(5.0, max(0.5, round(raw * 2) / 2))


def seed_samples(db: Session) -> None:
    """샘플 사용자가 없을 때만 만들어요 (재시작해도 평가가 늘지 않게)."""
    rnd = random.Random(42)
    products = list(db.scalars(select(Product).order_by(Product.id)))
    for nickname, bio, prefs in SAMPLE_USERS:
        if db.scalar(select(User.id).where(User.nickname == nickname, User.is_sample)):
            continue
        u = User(birthdate=date(1998, 1, 1), agreed_terms=True, agreed_privacy=True, nickname=nickname, bio=bio, is_sample=True)
        db.add(u)
        db.flush()
        for p in products:
            if rnd.random() > 0.72:
                continue
            db.add(Rating(user_id=u.id, product_id=p.id, score=sample_score(p, prefs, rnd)))
    db.commit()

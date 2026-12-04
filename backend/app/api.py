"""HTTP API for the Jan(잔) prototype. Everything lives under /api."""
from __future__ import annotations

import random
from collections import defaultdict
from datetime import date, timedelta

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from . import logic
from . import seed_data as S
from .db import get_db
from .models import Cocktail, Drink, Rating, Reservation, Stock, Store, Theme, User

router = APIRouter(prefix="/api")

CAT_LABEL = {k: v["label"] for k, v in S.CATEGORIES.items()}
STATUS_LABEL = {"reserved": "예약됨", "picked_up": "픽업 완료", "cancelled": "취소됨"}


# ------------------------------------------------------------------ helpers

def fmt_abv(v: float) -> str:
    return f"{v:g}"


def short_distance(walk: str) -> str:
    return walk.split("·")[-1].strip()


class Ctx:
    """Lookups shared by most endpoints, loaded once per request."""

    def __init__(self, db: Session):
        self.db = db
        self.stats: dict[int, tuple[float, int]] = {
            did: (round(avg, 1), cnt)
            for did, avg, cnt in db.execute(select(Rating.drink_id, func.avg(Rating.score), func.count(Rating.id)).group_by(Rating.drink_id))
        }
        self.cocktail_count: dict[int, int] = dict(db.execute(select(Cocktail.base_drink_id, func.count(Cocktail.id)).group_by(Cocktail.base_drink_id)).all())
        self.stock: dict[int, list[Stock]] = defaultdict(list)
        for st in db.scalars(select(Stock).where(Stock.qty > 0)):
            self.stock[st.drink_id].append(st)
        for lst in self.stock.values():
            lst.sort(key=lambda s: s.store.distance_m)

    def card(self, d: Drink, **extra) -> dict:
        avg, cnt = self.stats.get(d.id, (None, 0))
        nearest = self.stock.get(d.id, [])
        if d.category == "whisky" and d.note:
            note = d.note
        elif d.category == "liqueur" and self.cocktail_count.get(d.id):
            note = f"칵테일 {self.cocktail_count[d.id]}종 만들 수 있어요"
        elif nearest:
            note = f"{nearest[0].store.name} · {short_distance(nearest[0].store.walk)}"
        else:
            note = "근처 재고 없음"
        return {
            "slug": d.slug, "name": d.name, "category": d.category, "category_label": CAT_LABEL[d.category],
            "subtype": d.subtype, "abv": d.abv, "volume_ml": d.volume_ml, "price": d.price, "image": d.image,
            "badge": d.badge, "meta": f"{CAT_LABEL[d.category]} · {d.subtype} · {fmt_abv(d.abv)}%",
            "note": note, "rating_avg": avg, "rating_count": cnt, "pickup_available": bool(nearest), **extra,
        }


def get_me(db: Session) -> User:
    me = db.scalar(select(User).where(User.is_me.is_(True)))
    if not me:
        raise HTTPException(500, "demo user missing")
    return me


def drink_or_404(db: Session, slug: str) -> Drink:
    d = db.scalar(select(Drink).where(Drink.slug == slug))
    if not d:
        raise HTTPException(404, "술을 찾을 수 없어요")
    return d


def ratings_by_user(db: Session) -> dict[int, dict[str, float]]:
    out: dict[int, dict[str, float]] = defaultdict(dict)
    for uid, slug, score in db.execute(select(Rating.user_id, Drink.slug, Rating.score).join(Drink, Drink.id == Rating.drink_id)):
        out[uid][slug] = score
    return out


def similar_users(db: Session, me: User, min_common: int = 3) -> list[dict]:
    all_ratings = ratings_by_user(db)
    mine = all_ratings.get(me.id, {})
    users = {u.id: u for u in db.scalars(select(User).where(User.id != me.id))}
    out = []
    for uid, theirs in all_ratings.items():
        if uid == me.id or uid not in users:
            continue
        sim = logic.similarity(mine, theirs)
        if sim["common"] < min_common:
            continue
        u = users[uid]
        out.append({"id": u.id, "nickname": u.nickname, "avatar": u.avatar, "percent": sim["percent"],
                    "common": sim["common"], "conflicting": len(sim["conflicting"]), "rating_count": len(theirs)})
    out.sort(key=lambda x: -x["percent"])
    return out


def reservation_dict(r: Reservation, ctx: Ctx) -> dict:
    today = date.today()
    if r.pickup_date == today:
        deadline = "오늘 21:00까지"
    else:
        deadline = f"{r.pickup_date.month}/{r.pickup_date.day} 21:00까지"
    return {
        "id": r.id, "code": f"{r.code[:3]} {r.code[3:]}", "status": r.status, "status_label": STATUS_LABEL[r.status],
        "qty": r.qty, "unit_price": r.unit_price, "total": r.unit_price * r.qty,
        "pickup_date": r.pickup_date.isoformat(), "pickup_label": f"{r.pickup_date.month}/{r.pickup_date.day}",
        "deadline": deadline, "rated": r.rated, "can_rate": r.status == "picked_up" and not r.rated,
        "drink": ctx.card(r.drink),
        "store": {"id": r.store.id, "name": r.store.name, "address": r.store.address, "hours": r.store.hours, "walk": r.store.walk},
    }


# ------------------------------------------------------------------ basics

@router.get("/health")
def health():
    return {"ok": True}


@router.get("/options")
def options():
    return {"options": S.OPTIONS, "defaults": S.DEFAULT_SELECTION}


class AgeIn(BaseModel):
    birth_date: date


@router.post("/age")
def verify_age(body: AgeIn, db: Session = Depends(get_db)):
    if body.birth_date > date.today() or body.birth_date.year < 1900:
        raise HTTPException(400, "생년월일을 다시 확인해 주세요")
    ok = logic.is_legal_drinking_age(body.birth_date)
    if ok:
        me = get_me(db)
        me.birth_date = body.birth_date
        db.commit()
    return {"ok": ok, "message": "확인됐어요" if ok else "청소년보호법에 따라 19세 미만은 이용할 수 없어요"}


# ------------------------------------------------------------------ 맞춤 추천

class RecommendIn(BaseModel):
    who: str | None = None
    occasion: str | None = None
    foods: list[str] = Field(default_factory=list)
    budget: str | None = None
    tastes: list[str] = Field(default_factory=list)
    offset: int = 0


@router.post("/recommend")
def recommend(body: RecommendIn, db: Session = Depends(get_db)):
    ctx = Ctx(db)
    drinks = list(db.scalars(select(Drink)))
    by_slug = {d.slug: d for d in drinks}
    rows = [{"slug": d.slug, "tags": d.tags, "price": d.price, "rating_avg": ctx.stats.get(d.id, (0, 0))[0]} for d in drinks]
    req = body.model_dump()
    count, page = logic.recommend(rows, req, offset=max(0, body.offset))
    if not page and body.offset:
        count, page = logic.recommend(rows, req, offset=0)
    items = [ctx.card(by_slug[p["slug"]], role=p["role"], why=by_slug[p["slug"]].why, matched=p["matched"]) for p in page]
    chips = [c for c in [body.who, body.occasion, *body.foods, body.budget, *body.tastes] if c]
    return {"count": count, "pages": (count + 2) // 3, "items": items, "chips": chips}


# ------------------------------------------------------------------ 둘러보기

@router.get("/browse")
def browse(db: Session = Depends(get_db)):
    ctx = Ctx(db)
    drinks = list(db.scalars(select(Drink)))
    themes = [{"slug": t.slug, "title": t.title, "subtitle": t.subtitle} for t in db.scalars(select(Theme).order_by(Theme.id))]
    ranking = [ctx.card(d, rank=i + 1) for i, d in enumerate(sorted(drinks, key=lambda d: -d.pickup_count)[:3])]
    deals = []
    for d in drinks:
        for st in ctx.stock.get(d.id, []):
            if st.price < d.price:
                deals.append((d.price - st.price, d, st))
                break
    deals.sort(key=lambda x: -x[0])
    deal_cards = [ctx.card(d, deal_price=st.price, note=f"{st.store.name} · {short_distance(st.store.walk)}") for _, d, st in deals[:4]]
    cats = [{"key": k, "label": v["label"], "image": v["image"]} for k, v in S.CATEGORIES.items()]
    return {"themes": themes, "categories": cats, "ranking": ranking, "deals": deal_cards}


@router.get("/themes/{slug}")
def theme(slug: str, db: Session = Depends(get_db)):
    t = db.scalar(select(Theme).where(Theme.slug == slug))
    if not t:
        raise HTTPException(404, "테마를 찾을 수 없어요")
    ctx = Ctx(db)
    by_slug = {d.slug: d for d in db.scalars(select(Drink).where(Drink.slug.in_(t.drink_slugs)))}
    return {"slug": t.slug, "title": t.title, "subtitle": t.subtitle, "description": t.description,
            "items": [ctx.card(by_slug[s]) for s in t.drink_slugs if s in by_slug]}


CATEGORY_CHIPS = {
    "wine": ["전체", "화이트", "레드", "스파클링", "로제"],
    "whisky": ["전체", *S.WHISKY_STYLES],
    "liqueur": ["전체", "커피", "크림", "과일"],
}
FRUIT = {"복숭아", "사과", "코코넛", "멜론"}


@router.get("/categories/{cat}")
def category(cat: str, chip: str = "전체", sort: str = "recommend", pickup_only: bool = False, db: Session = Depends(get_db)):
    if cat not in CAT_LABEL:
        raise HTTPException(404, "카테고리를 찾을 수 없어요")
    ctx = Ctx(db)
    items = list(db.scalars(select(Drink).where(Drink.category == cat)))
    if chip and chip != "전체":
        if cat == "whisky":
            items = [d for d in items if chip in (d.tags or [])]
        elif cat == "liqueur" and chip == "과일":
            items = [d for d in items if d.subtype in FRUIT]
        else:
            items = [d for d in items if d.subtype == chip]
    if pickup_only:
        items = [d for d in items if ctx.stock.get(d.id)]
    keys = {
        "recommend": lambda d: -d.pickup_count,
        "price_asc": lambda d: d.price,
        "price_desc": lambda d: -d.price,
        "rating": lambda d: -(ctx.stats.get(d.id, (0, 0))[0] or 0),
    }
    items.sort(key=keys.get(sort, keys["recommend"]))
    label = CAT_LABEL[cat]
    if cat == "whisky" and chip != "전체":
        heading = f"{chip}{'로' if chip != '선물용' else '으로'} 좋은 위스키 {len(items)}개"
    else:
        heading = f"{'지금 픽업 가능한 ' if pickup_only else ''}{label} {len(items)}개"
    cocktails = []
    if cat == "liqueur":
        cocktails = [{"slug": c.slug, "name": c.name} for c in db.scalars(select(Cocktail).join(Drink, Drink.id == Cocktail.base_drink_id).where(Drink.category == "liqueur").order_by(Cocktail.id))]
    return {"category": cat, "label": label, "chips": CATEGORY_CHIPS[cat], "chip": chip, "heading": heading,
            "cocktails": cocktails, "items": [ctx.card(d) for d in items]}


@router.get("/search")
def search(q: str = "", db: Session = Depends(get_db)):
    ctx = Ctx(db)
    q = q.strip()
    drinks = list(db.scalars(select(Drink)))
    if q:
        drinks = [d for d in drinks if q in d.name or q in d.subtype or q in CAT_LABEL[d.category] or any(q in t for t in d.tags or [])]
    cocktails = []
    if q:
        cocktails = [{"slug": c.slug, "name": c.name, "summary": " + ".join(i["name"] for i in c.ingredients if i["name"] not in ("얼음",))}
                     for c in db.scalars(select(Cocktail)) if q in c.name]
    return {"q": q, "items": [ctx.card(d) for d in drinks], "cocktails": cocktails}


# ------------------------------------------------------------------ 상세

def cocktail_summary(c: Cocktail) -> dict:
    names = [i["name"] for i in c.ingredients if i["name"] != "얼음"]
    return {"slug": c.slug, "name": c.name, "meta": f"{' + '.join(names)} · {c.difficulty} · {c.minutes}분"}


@router.get("/drinks/{slug}")
def drink_detail(slug: str, db: Session = Depends(get_db)):
    ctx = Ctx(db)
    d = drink_or_404(db, slug)
    me = get_me(db)
    cocktails = list(db.scalars(select(Cocktail).where(Cocktail.base_drink_id == d.id).order_by(Cocktail.id)))
    pair, seen = [], set()
    for c in cocktails:
        for ing in c.ingredients:
            name = "얼음컵" if ing["name"] == "얼음" else ing["name"]
            if ing.get("drink_slug") or name in seen:
                continue
            seen.add(name)
            pair.append({"name": name, "where": S.INGREDIENT_WHERE.get(name, "근처 편의점")})
    others = [o for o in db.scalars(select(Drink).where(Drink.category == d.category, Drink.id != d.id))]
    others.sort(key=lambda o: -len(set(o.tags or []) & set(d.tags or [])))
    stores = [{"id": st.store.id, "name": st.store.name, "walk": st.store.walk, "price": st.price, "qty": st.qty,
               "stock_label": "재고 있음" if st.qty >= 3 else f"재고 {st.qty}병"} for st in ctx.stock.get(d.id, [])]

    # 나와 비슷한 사람들의 평가
    sims = {u["id"]: u for u in similar_users(db, me)}
    raters = []
    for r in db.scalars(select(Rating).where(Rating.drink_id == d.id)):
        u = sims.get(r.user_id)
        if u and u["percent"] >= 60:
            raters.append({**u, "score": r.score, "comment": r.comment})
    raters.sort(key=lambda x: -x["percent"])
    mine = db.scalar(select(Rating).where(Rating.drink_id == d.id, Rating.user_id == me.id))
    avg_similar = round(sum(r["score"] for r in raters) / len(raters), 1) if raters else None
    return {
        **ctx.card(d), "why": d.why, "taste": d.taste, "serve": d.serve, "tags": d.tags,
        "cocktails": [cocktail_summary(c) for c in cocktails], "pair_ingredients": pair,
        "similar": [ctx.card(o) for o in others[:3]], "stores": stores,
        "similar_raters": raters[:3], "similar_raters_count": len(raters), "similar_raters_avg": avg_similar,
        "my_rating": mine.score if mine else None,
    }


@router.get("/cocktails/{slug}")
def cocktail_detail(slug: str, db: Session = Depends(get_db)):
    c = db.scalar(select(Cocktail).where(Cocktail.slug == slug))
    if not c:
        raise HTTPException(404, "레시피를 찾을 수 없어요")
    ctx = Ctx(db)
    ings = []
    for i in c.ingredients:
        if i.get("drink_slug") == c.base_drink.slug:
            tag = "이 술"
        elif i.get("drink_slug"):
            tag = "함께 예약"
        else:
            where = S.INGREDIENT_WHERE.get(i["name"], "")
            tag = "편의점 픽업" if ("GS25" in where or "CU" in where) else ("주류 매장" if "와인앤모어" in where else "직접 준비")
        ings.append({**i, "tag": tag})
    others = [cocktail_summary(o) for o in db.scalars(select(Cocktail).where(Cocktail.base_drink_id == c.base_drink_id, Cocktail.id != c.id))]
    buy = [i["name"] if i["name"] != "얼음" else "얼음컵" for i in ings if i["tag"] in ("이 술", "편의점 픽업")]
    nearest = ctx.stock.get(c.base_drink_id, [])
    return {"slug": c.slug, "name": c.name, "difficulty": c.difficulty, "minutes": c.minutes, "abv_label": c.abv_label,
            "description": c.description, "ingredients": ings, "steps": c.steps, "tip": c.tip,
            "base": ctx.card(c.base_drink), "others": others,
            "bundle_label": f"{' + '.join(buy)}{' · ' + nearest[0].store.name + '에서 한 번에' if nearest else ''}"}


# ------------------------------------------------------------------ 매장 · 예약

@router.get("/stores")
def stores(drink: str | None = None, db: Session = Depends(get_db)):
    all_stores = list(db.scalars(select(Store).order_by(Store.distance_m)))
    stock_rows = list(db.scalars(select(Stock).where(Stock.qty > 0)))
    out = []
    target = drink_or_404(db, drink) if drink else None
    for s in all_stores:
        rows = [r for r in stock_rows if r.store_id == s.id]
        item = {"id": s.id, "name": s.name, "address": s.address, "hours": s.hours, "walk": s.walk,
                "map_x": s.map_x, "map_y": s.map_y, "item_count": len(rows)}
        if target:
            hit = next((r for r in rows if r.drink_id == target.id), None)
            item.update(price=hit.price if hit else None, qty=hit.qty if hit else 0,
                        stock_label=("재고 있음" if hit.qty >= 3 else f"재고 {hit.qty}병") if hit else "재고 없음")
        out.append(item)
    return {"stores": out}


class ReservationIn(BaseModel):
    drink_slug: str
    store_id: int
    qty: int = Field(1, ge=1, le=6)
    pickup_date: date


@router.post("/reservations")
def create_reservation(body: ReservationIn, db: Session = Depends(get_db)):
    me = get_me(db)
    d = drink_or_404(db, body.drink_slug)
    today = date.today()
    if not (today <= body.pickup_date <= today + timedelta(days=2)):
        raise HTTPException(400, "픽업 날짜는 오늘부터 모레까지 고를 수 있어요")
    st = db.scalar(select(Stock).where(Stock.drink_id == d.id, Stock.store_id == body.store_id))
    if not st or st.qty < body.qty:
        raise HTTPException(400, "이 매장에는 재고가 부족해요")
    st.qty -= body.qty
    r = Reservation(code=f"{random.randint(0, 999999):06d}", user_id=me.id, drink_id=d.id, store_id=body.store_id,
                    qty=body.qty, unit_price=st.price, pickup_date=body.pickup_date, status="reserved")
    db.add(r)
    db.commit()
    db.refresh(r)
    return reservation_dict(r, Ctx(db))


@router.get("/reservations")
def list_reservations(db: Session = Depends(get_db)):
    me = get_me(db)
    ctx = Ctx(db)
    rows = list(db.scalars(select(Reservation).where(Reservation.user_id == me.id).order_by(Reservation.pickup_date.desc(), Reservation.id.desc())))
    return {"active": [reservation_dict(r, ctx) for r in rows if r.status == "reserved"],
            "past": [reservation_dict(r, ctx) for r in rows if r.status != "reserved"]}


def my_reservation(db: Session, rid: int) -> Reservation:
    r = db.get(Reservation, rid)
    if not r or r.user_id != get_me(db).id:
        raise HTTPException(404, "예약을 찾을 수 없어요")
    return r


@router.get("/reservations/{rid}")
def get_reservation(rid: int, db: Session = Depends(get_db)):
    return reservation_dict(my_reservation(db, rid), Ctx(db))


@router.post("/reservations/{rid}/cancel")
def cancel_reservation(rid: int, db: Session = Depends(get_db)):
    r = my_reservation(db, rid)
    if r.status != "reserved":
        raise HTTPException(400, "진행 중인 예약만 취소할 수 있어요")
    r.status = "cancelled"
    st = db.scalar(select(Stock).where(Stock.drink_id == r.drink_id, Stock.store_id == r.store_id))
    if st:
        st.qty += r.qty
    db.commit()
    return reservation_dict(r, Ctx(db))


@router.post("/reservations/{rid}/pickup")
def mark_picked_up(rid: int, db: Session = Depends(get_db)):
    """Demo only: pretend the store scanned the pickup code."""
    r = my_reservation(db, rid)
    if r.status != "reserved":
        raise HTTPException(400, "진행 중인 예약만 픽업 처리할 수 있어요")
    r.status = "picked_up"
    r.drink.pickup_count += r.qty
    db.commit()
    return reservation_dict(r, Ctx(db))


# ------------------------------------------------------------------ 평가 · 취향

class RatingIn(BaseModel):
    drink_slug: str
    score: float = Field(..., ge=0.5, le=5.0)
    rebuy: str | None = None
    tags: list[str] = Field(default_factory=list)
    comment: str | None = None
    reservation_id: int | None = None


@router.post("/ratings")
def rate(body: RatingIn, db: Session = Depends(get_db)):
    me = get_me(db)
    d = drink_or_404(db, body.drink_slug)
    r = db.scalar(select(Rating).where(Rating.user_id == me.id, Rating.drink_id == d.id))
    if not r:
        r = Rating(user_id=me.id, drink_id=d.id, score=body.score)
        db.add(r)
    r.score, r.rebuy, r.tags, r.comment = body.score, body.rebuy, body.tags, body.comment
    if body.reservation_id:
        res = db.get(Reservation, body.reservation_id)
        if res and res.user_id == me.id:
            res.rated = True
    db.commit()
    return {"ok": True}


@router.get("/me")
def my_page(db: Session = Depends(get_db)):
    me = get_me(db)
    ctx = Ctx(db)
    rows = list(db.scalars(select(Rating).where(Rating.user_id == me.id).order_by(Rating.created_at.desc())))
    scores = [r.score for r in rows]
    pickups = db.scalar(select(func.count(Reservation.id)).where(Reservation.user_id == me.id, Reservation.status == "picked_up")) or 0
    summary = logic.taste_summary([(r.score, r.drink.tags or []) for r in rows])
    return {
        "nickname": me.nickname, "avatar": me.avatar, "rating_count": len(rows), "pickup_count": pickups,
        "average": round(logic.mean(scores), 1) if scores else None,
        "summary": summary, "distribution": logic.distribution(scores),
        "similar_users": similar_users(db, me),
        "ratings": [{**ctx.card(r.drink), "my_score": r.score} for r in rows[:6]],
    }


@router.get("/users/{uid}")
def taste_match(uid: int, db: Session = Depends(get_db)):
    me = get_me(db)
    other = db.get(User, uid)
    if not other or other.id == me.id:
        raise HTTPException(404, "사용자를 찾을 수 없어요")
    ctx = Ctx(db)
    all_r = ratings_by_user(db)
    mine, theirs = all_r.get(me.id, {}), all_r.get(other.id, {})
    sim = logic.similarity(mine, theirs)
    my_mean, their_mean = logic.mean(mine.values()), logic.mean(theirs.values())
    drinks = {d.slug: d for d in db.scalars(select(Drink).where(Drink.slug.in_(list(theirs))))}

    loved = sorted([s for s, v in theirs.items() if s not in mine and v >= 4.0], key=lambda s: -theirs[s])
    loved_cards = [ctx.card(drinks[s], their_score=theirs[s], predicted=logic.predict(my_mean, theirs[s], their_mean)) for s in loved]
    disliked = sorted([s for s, v in theirs.items() if v <= 2.5], key=lambda s: theirs[s])
    disliked_cards = [ctx.card(drinks[s], their_score=theirs[s], my_score=mine.get(s)) for s in disliked]
    conflicting = [ctx.card(drinks[s], their_score=theirs[s], my_score=mine[s], label=logic.conflict_label(mine[s], theirs[s])) for s in sim["conflicting"]]
    both = [ctx.card(drinks[s], their_score=theirs[s], my_score=mine[s]) for s in sim["both_liked"]]

    their_summary = logic.taste_summary([(v, drinks[s].tags or []) for s, v in theirs.items()])
    return {
        "id": other.id, "nickname": other.nickname, "avatar": other.avatar, "bio": other.bio, "rating_count": len(theirs),
        "similarity": sim["percent"], "common": sim["common"], "similar_count": len(sim["similar"]),
        "conflicting_count": len(conflicting), "loved_unseen_count": len(loved_cards),
        "headline": f"같은 술 {sim['common']}개 중 {len(sim['similar'])}개를 비슷하게 평가했어요.",
        "their_summary": their_summary,
        "loved_unseen": loved_cards, "disliked": disliked_cards, "conflicting": conflicting, "both_liked": both,
    }

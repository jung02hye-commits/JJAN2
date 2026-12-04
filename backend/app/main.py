import random
from datetime import date, datetime, timedelta
from typing import Annotated
from zoneinfo import ZoneInfo

from fastapi import Depends, FastAPI, Header, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, selectinload

from .db import Base, SessionLocal, engine, get_db, wait_for_db
from .models import Inventory, Product, Reservation, Review, Store, Theme, User
from .seed import seed

KST = ZoneInfo("Asia/Seoul")

app = FastAPI(title="Jan API", version="1.0.0")
app.add_middleware(
    CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"]
)

Db = Annotated[Session, Depends(get_db)]


@app.on_event("startup")
def on_startup() -> None:
    wait_for_db()
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        seed(db)


def today() -> date:
    return datetime.now(KST).date()


# --------------------------------------------------------------------------- #
# Question options (02 홈 · 상황 고르기)
# --------------------------------------------------------------------------- #
QUESTIONS = [
    {"key": "who", "title": "누구와", "max": 1,
     "options": ["혼자", "친구", "연인", "가족·부모님", "동기·선후배"]},
    {"key": "occasion", "title": "어떤 자리", "max": 1,
     "options": ["홈파티", "생일·기념일", "데이트", "혼술", "선물", "피크닉·여행", "모임·뒤풀이"]},
    {"key": "foods", "title": "어떤 음식", "max": 2,
     "options": ["고기", "회·해산물", "치킨·튀김", "피자·파스타", "매운 음식", "치즈·과일", "디저트", "안주 없이"]},
    {"key": "budget", "title": "예산 (1병)", "max": 1,
     "options": ["~1만", "1~2만", "2~3만", "3~5만", "5만 이상"]},
    {"key": "tastes", "title": "선호 맛", "max": 2,
     "options": ["달달한", "상큼한", "깔끔한", "묵직한", "톡 쏘는", "순한"]},
]
BUDGETS = {
    "~1만": (0, 10000),
    "1~2만": (10000, 20000),
    "2~3만": (20000, 30000),
    "3~5만": (30000, 50000),
    "5만 이상": (50000, 10_000_000),
}
CATEGORIES = ["와인", "위스키", "전통주", "맥주", "하이볼·RTD"]


@app.get("/api/health")
def health():
    return {"ok": True}


@app.get("/api/options")
def options():
    return {"questions": QUESTIONS, "categories": CATEGORIES}


# --------------------------------------------------------------------------- #
# Serializers
# --------------------------------------------------------------------------- #
def stock_label(stock: int) -> str:
    if stock <= 0:
        return "재고 없음"
    if stock <= 5:
        return "재고 적음"
    return "재고 있음"


def nearest_in_stock(p: Product) -> Inventory | None:
    rows = [i for i in p.inventory if i.stock > 0]
    return min(rows, key=lambda i: i.store.distance_m) if rows else None


def product_brief(p: Product) -> dict:
    inv = nearest_in_stock(p)
    return {
        "id": p.id,
        "name": p.name,
        "category": p.category,
        "subtype": p.subtype,
        "abv": p.abv,
        "volume": p.volume,
        "price": p.price,
        "main_taste": p.tastes[0] if p.tastes else "",
        "pickup_available": inv is not None,
        "nearest_store": (
            {"id": inv.store.id, "name": inv.store.name, "distance_m": inv.store.distance_m}
            if inv else None
        ),
    }


def store_offer(inv: Inventory) -> dict:
    s = inv.store
    return {
        "store_id": s.id,
        "name": s.name,
        "address": s.address,
        "hours": s.hours,
        "distance_m": s.distance_m,
        "walk_min": s.walk_min,
        "lat": s.lat,
        "lng": s.lng,
        "price": inv.price,
        "stock": inv.stock,
        "stock_label": stock_label(inv.stock),
    }


def load_products(db: Session, *where) -> list[Product]:
    stmt = (
        select(Product)
        .options(selectinload(Product.inventory).selectinload(Inventory.store))
        .where(*where)
    )
    return list(db.scalars(stmt))


# --------------------------------------------------------------------------- #
# Users (01 성인 확인)
# --------------------------------------------------------------------------- #
class UserIn(BaseModel):
    birthdate: date
    agreed_terms: bool
    agreed_privacy: bool


def korean_age(birth: date, on: date) -> int:
    return on.year - birth.year - ((on.month, on.day) < (birth.month, birth.day))


@app.post("/api/users", status_code=201)
def create_user(body: UserIn, db: Db):
    if not (body.agreed_terms and body.agreed_privacy):
        raise HTTPException(400, "필수 약관에 동의해 주세요.")
    if korean_age(body.birthdate, today()) < 19:
        raise HTTPException(403, "만 19세 이상만 이용할 수 있어요.")
    user = User(**body.model_dump())
    db.add(user)
    db.flush()
    _seed_demo_history(db, user)
    db.commit()
    return {"id": user.id, "birthdate": user.birthdate.isoformat()}


def _seed_demo_history(db: Session, user: User) -> None:
    """Give every new user a little history so 예약 내역/평가 flows are testable."""
    demo = [
        ("스파클링 로제", "와인앤모어 신촌점", 5, "picked_up"),
        ("RTD 하이볼 6캔", "CU 신촌역점", 11, "cancelled"),
    ]
    for pname, sname, days_ago, status in demo:
        p = db.scalar(select(Product).where(Product.name == pname))
        s = db.scalar(select(Store).where(Store.name == sname))
        inv = db.scalar(select(Inventory).where(Inventory.product_id == p.id, Inventory.store_id == s.id))
        db.add(Reservation(
            user_id=user.id, product_id=p.id, store_id=s.id, quantity=1,
            unit_price=inv.price if inv else p.price,
            pickup_date=today() - timedelta(days=days_ago),
            code=f"{random.randint(0, 999999):06d}", status=status,
        ))


def current_user(db: Db, x_user_id: Annotated[int | None, Header()] = None) -> User:
    if x_user_id is None:
        raise HTTPException(401, "성인 인증이 필요해요.")
    user = db.get(User, x_user_id)
    if user is None:
        raise HTTPException(401, "성인 인증이 필요해요.")
    return user


CurrentUser = Annotated[User, Depends(current_user)]


@app.get("/api/users/me")
def me(user: CurrentUser):
    return {"id": user.id, "birthdate": user.birthdate.isoformat()}


# --------------------------------------------------------------------------- #
# Recommendations (02 → 03)
# --------------------------------------------------------------------------- #
class RecoIn(BaseModel):
    who: str | None = None
    occasion: str | None = None
    foods: list[str] = Field(default_factory=list, max_length=2)
    budget: str | None = None
    tastes: list[str] = Field(default_factory=list, max_length=2)
    exclude: list[int] = Field(default_factory=list)


def _matches(p: Product, q: RecoIn) -> bool:
    if q.who and q.who not in p.companions:
        return False
    if q.occasion and q.occasion not in p.occasions:
        return False
    if q.foods and not set(q.foods) & set(p.foods):
        return False
    if q.tastes and not set(q.tastes) & set(p.tastes):
        return False
    if q.budget in BUDGETS:
        lo, hi = BUDGETS[q.budget]
        # 예산은 살짝 여유 있게 (아래로 5천 원까지 허용)
        if not (lo - 5000 <= p.price <= hi):
            return False
    return True


def _score(p: Product, q: RecoIn) -> float:
    score = p.popularity / 100
    if q.who and q.who in p.companions:
        score += 2
    if q.occasion and q.occasion in p.occasions:
        score += 3
    score += 3 * len(set(q.foods) & set(p.foods))
    score += 3 * len(set(q.tastes) & set(p.tastes))
    if q.budget in BUDGETS:
        lo, hi = BUDGETS[q.budget]
        if lo - 2000 <= p.price <= hi:  # 1.9만 원도 "2~3만"으로 봐요
            score += 2
        else:
            gap = (lo - p.price) if p.price < lo else (p.price - hi)
            score -= gap / 5000
    if nearest_in_stock(p) is None:
        score -= 5
    return score


@app.post("/api/recommendations/count")
def recommendation_count(q: RecoIn, db: Db):
    products = load_products(db)
    return {"count": sum(1 for p in products if _matches(p, q))}


@app.post("/api/recommendations")
def recommend(q: RecoIn, db: Db):
    products = [p for p in load_products(db) if p.id not in set(q.exclude)]
    ranked = sorted(products, key=lambda p: _score(p, q), reverse=True)
    if not ranked:
        return {"items": [], "has_more": False}

    picks: list[tuple[str, Product]] = []
    safe = ranked[0]
    picks.append(("실패 없는 선택", safe))
    rest = ranked[1:]

    if rest:
        pool = rest[:5]
        value = min(pool, key=lambda p: p.price)
        picks.append(("가성비 선택", value))
        rest = [p for p in rest if p.id != value.id]

    if rest:
        adventurous = next(
            (p for p in rest[:8] if p.category != safe.category or p.subtype != safe.subtype),
            rest[0],
        )
        picks.append(("살짝 모험", adventurous))

    return {
        "items": [
            {**product_brief(p), "role": role, "reason": p.short_reason} for role, p in picks
        ],
        "has_more": len(products) > len(picks),
    }


# --------------------------------------------------------------------------- #
# Home · 둘러보기 (09), 카테고리 (10), 테마 (11), 검색
# --------------------------------------------------------------------------- #
@app.get("/api/home")
def home(db: Db):
    products = load_products(db)
    popular = sorted(products, key=lambda p: p.popularity, reverse=True)[:3]

    deals = []
    for p in products:
        inv = [i for i in p.inventory if i.stock > 0]
        if not inv:
            continue
        best = min(inv, key=lambda i: (i.price, i.store.distance_m))
        deals.append((p.price - best.price, best.store.distance_m, p, best))
    deals.sort(key=lambda t: (-t[0], t[1]))

    themes = list(db.scalars(select(Theme).where(Theme.active).order_by(Theme.id)))
    return {
        "themes": [
            {"id": t.id, "title": t.title, "subtitle": t.subtitle, "index": i + 1, "total": len(themes)}
            for i, t in enumerate(themes)
        ],
        "categories": CATEGORIES,
        "popular": [product_brief(p) for p in popular],
        "deals": [
            {
                **product_brief(p),
                "price": inv.price,
                "nearest_store": {"id": inv.store.id, "name": inv.store.name, "distance_m": inv.store.distance_m},
            }
            for _, _, p, inv in deals[:6]
        ],
    }


@app.get("/api/products")
def list_products(
    db: Db,
    category: str | None = None,
    subtype: str | None = None,
    q: str | None = None,
    pickup_only: bool = False,
    price: Annotated[str | None, Query(description="예산 라벨, 예: 2~3만")] = None,
    sort: Annotated[str, Query(pattern="^(recommended|price_asc|price_desc)$")] = "recommended",
):
    where = []
    if category:
        where.append(Product.category == category)
    if subtype:
        where.append(Product.subtype == subtype)
    if q:
        like = f"%{q.strip()}%"
        where.append(or_(
            Product.name.ilike(like),
            Product.category.ilike(like),
            Product.subtype.ilike(like),
            Product.id.in_(
                select(Inventory.product_id).join(Store).where(Store.name.ilike(like))
            ),
        ))
    if price in BUDGETS:
        lo, hi = BUDGETS[price]
        where.append(Product.price.between(lo, hi))

    products = load_products(db, *where)
    if pickup_only:
        products = [p for p in products if nearest_in_stock(p) is not None]

    if sort == "price_asc":
        products.sort(key=lambda p: p.price)
    elif sort == "price_desc":
        products.sort(key=lambda p: -p.price)
    else:
        products.sort(key=lambda p: -p.popularity)

    subtypes: list[str] = []
    if category:
        subtypes = list(db.scalars(
            select(Product.subtype).where(Product.category == category)
            .group_by(Product.subtype).order_by(func.max(Product.popularity).desc())
        ))
    return {"items": [product_brief(p) for p in products], "count": len(products), "subtypes": subtypes}


@app.get("/api/products/{product_id}")
def product_detail(product_id: int, db: Db):
    products = load_products(db, Product.id == product_id)
    if not products:
        raise HTTPException(404, "술을 찾을 수 없어요.")
    p = products[0]

    others = load_products(db, Product.id != p.id)
    similar = sorted(
        others,
        key=lambda o: (
            (o.category == p.category) * 2
            + (o.subtype == p.subtype)
            + len(set(o.tastes) & set(p.tastes))
        ),
        reverse=True,
    )[:3]

    return {
        **product_brief(p),
        "reason": p.reason,
        "taste": [
            {"key": "sweetness", "label": "단맛", "value": p.sweetness, "text": p.sweetness_label},
            {"key": "acidity", "label": "산미", "value": p.acidity, "text": p.acidity_label},
            {"key": "body", "label": "바디", "value": p.body, "text": p.body_label,
             "tip": "바디: 입에 꽉 차는 느낌. 물 ↔ 우유처럼 생각하면 돼요"},
            {"key": "fizz", "label": "탄산", "value": p.fizz, "text": p.fizz_label},
            {"key": "strength", "label": "도수", "value": p.strength, "text": p.strength_label},
        ],
        "serving": {"temp": p.serve_temp, "glass": p.glass, "food": p.food_pairing},
        "similar": [{"id": o.id, "name": o.name} for o in similar],
        "stores": [store_offer(i) for i in sorted(p.inventory, key=lambda i: i.store.distance_m)],
    }


@app.get("/api/themes/{theme_id}")
def theme_detail(theme_id: int, db: Db):
    t = db.get(Theme, theme_id)
    if t is None:
        raise HTTPException(404, "테마를 찾을 수 없어요.")
    products = {p.id: p for p in load_products(db, Product.id.in_(t.product_ids))}
    return {
        "id": t.id,
        "title": t.title,
        "subtitle": t.subtitle,
        "description": t.description,
        "items": [product_brief(products[i]) for i in t.product_ids if i in products],
    }


@app.get("/api/stores")
def list_stores(db: Db):
    stores = db.scalars(select(Store).order_by(Store.distance_m))
    return {"items": [
        {"id": s.id, "name": s.name, "address": s.address, "hours": s.hours,
         "distance_m": s.distance_m, "walk_min": s.walk_min, "lat": s.lat, "lng": s.lng}
        for s in stores
    ]}


# --------------------------------------------------------------------------- #
# Reservations (05 → 06 → 07 → 08)
# --------------------------------------------------------------------------- #
class ReservationIn(BaseModel):
    product_id: int
    store_id: int
    quantity: int = Field(ge=1, le=10)
    pickup_date: date


class ReviewIn(BaseModel):
    rating: int = Field(ge=1, le=5)
    rebuy: str
    tags: list[str] = Field(default_factory=list)


def _date_label(d: date) -> str:
    diff = (d - today()).days
    prefix = {0: "오늘", 1: "내일", 2: "모레", -1: "어제"}.get(diff)
    md = f"{d.month}/{d.day:02d}"
    return f"{prefix} {md}" if prefix else md


def _expire(db: Session, r: Reservation) -> None:
    if r.status == "reserved" and r.pickup_date < today():
        r.status = "cancelled"
        inv = db.scalar(select(Inventory).where(
            Inventory.product_id == r.product_id, Inventory.store_id == r.store_id))
        if inv:
            inv.stock += r.quantity


def reservation_out(r: Reservation) -> dict:
    s = r.store
    return {
        "id": r.id,
        "code": r.code,
        "status": r.status,
        "quantity": r.quantity,
        "unit_price": r.unit_price,
        "total_price": r.unit_price * r.quantity,
        "pickup_date": r.pickup_date.isoformat(),
        "pickup_date_label": _date_label(r.pickup_date),
        "is_today": r.pickup_date == today(),
        "deadline": r.deadline,
        "product": {"id": r.product.id, "name": r.product.name, "category": r.product.category,
                    "abv": r.product.abv, "volume": r.product.volume},
        "store": {"id": s.id, "name": s.name, "address": s.address, "hours": s.hours,
                  "lat": s.lat, "lng": s.lng},
        "review": (
            {"rating": r.review.rating, "rebuy": r.review.rebuy, "tags": r.review.tags}
            if r.review else None
        ),
    }


def _get_reservation(db: Session, user: User, rid: int) -> Reservation:
    r = db.scalar(
        select(Reservation)
        .options(selectinload(Reservation.product), selectinload(Reservation.store),
                 selectinload(Reservation.review))
        .where(Reservation.id == rid, Reservation.user_id == user.id)
    )
    if r is None:
        raise HTTPException(404, "예약을 찾을 수 없어요.")
    return r


@app.post("/api/reservations", status_code=201)
def create_reservation(body: ReservationIn, db: Db, user: CurrentUser):
    offset = (body.pickup_date - today()).days
    if not 0 <= offset <= 2:
        raise HTTPException(400, "픽업 날짜는 오늘부터 모레까지 고를 수 있어요.")

    inv = db.scalar(
        select(Inventory)
        .where(Inventory.product_id == body.product_id, Inventory.store_id == body.store_id)
        .with_for_update()
    )
    if inv is None:
        raise HTTPException(404, "이 매장에서는 팔지 않는 술이에요.")
    if inv.stock < body.quantity:
        raise HTTPException(409, "재고가 부족해요.")

    inv.stock -= body.quantity
    store = db.get(Store, body.store_id)
    deadline = min("21:00", store.close_time) if store else "21:00"
    r = Reservation(
        user_id=user.id, product_id=body.product_id, store_id=body.store_id,
        quantity=body.quantity, unit_price=inv.price, pickup_date=body.pickup_date,
        deadline=deadline, code=f"{random.randint(0, 999999):06d}",
    )
    db.add(r)
    db.commit()
    return reservation_out(_get_reservation(db, user, r.id))


@app.get("/api/reservations")
def list_reservations(db: Db, user: CurrentUser):
    rows = list(db.scalars(
        select(Reservation)
        .options(selectinload(Reservation.product), selectinload(Reservation.store),
                 selectinload(Reservation.review))
        .where(Reservation.user_id == user.id)
        .order_by(Reservation.pickup_date.desc(), Reservation.id.desc())
    ))
    for r in rows:
        _expire(db, r)
    db.commit()
    return {
        "active": [reservation_out(r) for r in rows if r.status == "reserved"],
        "past": [reservation_out(r) for r in rows if r.status != "reserved"],
    }


@app.get("/api/reservations/{rid}")
def get_reservation(rid: int, db: Db, user: CurrentUser):
    r = _get_reservation(db, user, rid)
    _expire(db, r)
    db.commit()
    return reservation_out(r)


@app.post("/api/reservations/{rid}/cancel")
def cancel_reservation(rid: int, db: Db, user: CurrentUser):
    r = _get_reservation(db, user, rid)
    if r.status != "reserved":
        raise HTTPException(409, "진행 중인 예약만 취소할 수 있어요.")
    r.status = "cancelled"
    inv = db.scalar(select(Inventory).where(
        Inventory.product_id == r.product_id, Inventory.store_id == r.store_id))
    if inv:
        inv.stock += r.quantity
    db.commit()
    return reservation_out(r)


@app.post("/api/reservations/{rid}/pickup")
def mark_picked_up(rid: int, db: Db, user: CurrentUser):
    """매장 POS 연동 자리. 테스트용으로 픽업 완료 처리."""
    r = _get_reservation(db, user, rid)
    if r.status != "reserved":
        raise HTTPException(409, "진행 중인 예약만 픽업 처리할 수 있어요.")
    r.status = "picked_up"
    db.commit()
    return reservation_out(r)


@app.post("/api/reservations/{rid}/review")
def review_reservation(rid: int, body: ReviewIn, db: Db, user: CurrentUser):
    r = _get_reservation(db, user, rid)
    if r.status != "picked_up":
        raise HTTPException(409, "픽업한 술만 평가할 수 있어요.")
    if r.review:
        r.review.rating, r.review.rebuy, r.review.tags = body.rating, body.rebuy, body.tags
    else:
        db.add(Review(reservation_id=r.id, **body.model_dump()))
    db.commit()
    db.refresh(r)
    return reservation_out(r)

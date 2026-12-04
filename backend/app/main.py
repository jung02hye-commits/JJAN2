import os
import random
from contextlib import asynccontextmanager
from datetime import date, datetime, time, timedelta
from zoneinfo import ZoneInfo

from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select, text
from sqlalchemy.orm import Session, selectinload

from . import models as m
from . import schemas as s
from .db import Base, SessionLocal, engine, get_db, wait_for_db
from .catalog import DRINKS, card, cocktail_counts, load_products, stock_label
from .seed import seed
from .taste import get_or_create_user, router as taste_router, seed_samples, upsert_rating

KST = ZoneInfo("Asia/Seoul")
PICKUP_DEADLINE = time(21, 0)  # 와이어프레임: "오늘 밤 9시까지 받아 가세요"
BUDGETS = {"~1만": (0, 10000), "1~2만": (10000, 20000), "2~3만": (20000, 30000), "3~5만": (30000, 50000), "5만 이상": (50000, 10**9)}


@asynccontextmanager
async def lifespan(_: FastAPI):
    wait_for_db()
    Base.metadata.create_all(engine)
    with engine.begin() as conn:  # 이전 버전 DB에 사진 컬럼 추가
        conn.execute(text("ALTER TABLE products ADD COLUMN IF NOT EXISTS image VARCHAR(200) NOT NULL DEFAULT ''"))
    if os.getenv("SEED_DATA", "true").lower() == "true":
        with SessionLocal() as db:
            seed(db)
            seed_samples(db)
    yield


app = FastAPI(title="Jan(잔) 주류 픽업 API", version="0.2.0", lifespan=lifespan)
app.include_router(taste_router)
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("CORS_ORIGINS", "http://localhost:3000").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)


def now_kst() -> datetime:
    return datetime.now(KST)


def sort_cards(cards: list[s.ProductCard], products: dict[int, m.Product], sort: str) -> list[s.ProductCard]:
    if sort == "price_asc":
        return sorted(cards, key=lambda c: c.min_price or 10**9)
    if sort == "price_desc":
        return sorted(cards, key=lambda c: -(c.min_price or 0))
    return sorted(cards, key=lambda c: -products[c.id].popularity)  # 추천순(인기)


# ------------------------------------------------------------------ catalog
@app.get("/api/health")
def health():
    return {"ok": True}


@app.get("/api/home", response_model=s.HomeOut)
def home(db: Session = Depends(get_db)):
    products = [p for p in load_products(db, select(m.Product).where(m.Product.category.in_(DRINKS)))]
    popular = sorted(products, key=lambda p: -p.popularity)[:3]
    deal_ids = {i.product_id for i in db.scalars(select(m.Inventory).where(m.Inventory.is_deal, m.Inventory.stock > 0))}
    deals = [p for p in products if p.id in deal_ids]
    return s.HomeOut(
        themes=[s.ThemeOut.model_validate(t) for t in db.scalars(select(m.Theme).order_by(m.Theme.id))],
        popular=[card(p) for p in popular],
        deals=[card(p) for p in sorted(deals, key=lambda p: -p.popularity)],
    )


@app.get("/api/products", response_model=list[s.ProductCard])
def list_products(
    q: str | None = None,
    category: str | None = None,
    sub: str | None = None,
    method: str | None = Query(None, description="위스키 마시는 방법: 하이볼/온더락/니트/선물용"),
    cocktail_id: int | None = None,
    budget: str | None = None,
    available: bool = False,
    sort: str = "recommended",
    db: Session = Depends(get_db),
):
    stmt = select(m.Product).where(m.Product.category.in_(DRINKS))
    if category:
        stmt = stmt.where(m.Product.category == category)
    if sub:
        stmt = stmt.where(m.Product.subcategory == sub)
    if q:
        like = f"%{q}%"
        stmt = stmt.where(m.Product.name.ilike(like) | m.Product.category.ilike(like) | m.Product.subcategory.ilike(like))
    products = load_products(db, stmt)

    if q:  # 매장 이름으로도 검색
        store_hits = load_products(
            db,
            select(m.Product).join(m.Inventory).join(m.Store)
            .where(m.Store.name.ilike(f"%{q}%"), m.Product.category.in_(DRINKS)),
        )
        products += [p for p in store_hits if p.id not in {x.id for x in products}]
    if method:
        products = [p for p in products if method in (p.drink_methods or [])]
    if cocktail_id:
        ck = db.get(m.Cocktail, cocktail_id)
        products = [p for p in products if ck and p.id == ck.base_product_id]

    counts = cocktail_counts(db)
    cards = [card(p, counts) for p in products]
    if available:
        cards = [c for c in cards if c.available]
    if budget in BUDGETS:
        lo, hi = BUDGETS[budget]
        cards = [c for c in cards if c.min_price is not None and lo <= c.min_price < hi]
    return sort_cards(cards, {p.id: p for p in products}, sort)


@app.get("/api/categories/{category}")
def category_meta(category: str, db: Session = Depends(get_db)):
    """카테고리 화면 상단 칩 목록"""
    subs = sorted({p.subcategory for p in db.scalars(select(m.Product).where(m.Product.category == category)) if p.subcategory})
    out: dict = {"category": category, "subcategories": subs}
    if category == "위스키":
        out["methods"] = ["하이볼", "온더락", "니트", "선물용"]
    if category == "리큐르":
        out["cocktails"] = [
            {"id": c.id, "name": c.name}
            for c in db.scalars(select(m.Cocktail).join(m.Product, m.Cocktail.base_product_id == m.Product.id).where(m.Product.category == "리큐르"))
        ]
    return out


@app.get("/api/products/{product_id}", response_model=s.ProductDetail)
def get_product(product_id: int, db: Session = Depends(get_db)):
    found = load_products(db, select(m.Product).where(m.Product.id == product_id))
    if not found:
        raise HTTPException(404, "술을 찾을 수 없어요.")
    p = found[0]
    counts = cocktail_counts(db)
    base = card(p, counts)
    similar = load_products(db, select(m.Product).where(m.Product.id.in_(p.similar_ids or [])))
    detail = s.ProductDetail(
        **base.model_dump(),
        description=p.description,
        taste_metrics=p.taste_metrics or [],
        serving=p.serving or [],
        pairings=p.pairings or [],
        similar=[card(x, counts) for x in similar],
        stores=[
            s.StoreStock(store=s.StoreOut.model_validate(i.store), price=i.price, stock=i.stock, stock_label=stock_label(i.stock))
            for i in sorted(p.inventories, key=lambda i: i.store.distance_m)
        ],
        cocktails=[s.CocktailCard.model_validate(c) for c in db.scalars(select(m.Cocktail).where(m.Cocktail.base_product_id == p.id))],
    )
    return detail


@app.get("/api/cocktails/{cocktail_id}", response_model=s.CocktailDetail)
def get_cocktail(cocktail_id: int, db: Session = Depends(get_db)):
    c = db.get(m.Cocktail, cocktail_id)
    if not c:
        raise HTTPException(404, "레시피를 찾을 수 없어요.")
    base = load_products(db, select(m.Product).where(m.Product.id == c.base_product_id))[0]
    others = db.scalars(select(m.Cocktail).where(m.Cocktail.base_product_id == c.base_product_id, m.Cocktail.id != c.id))
    items = [{"product_id": i["product_id"], "quantity": 1} for i in c.ingredients if i.get("product_id")]
    options = store_options(db, items)
    bundle = next((o for o in options if o.available), None)
    return s.CocktailDetail(
        **s.CocktailCard.model_validate(c).model_dump(),
        abv_label=c.abv_label, description=c.description, ingredients=c.ingredients, steps=c.steps, tip=c.tip,
        base_product=card(base), others=[s.CocktailCard.model_validate(o) for o in others],
        bundle_store=bundle.store if bundle else None,
        bundle_items=items if bundle else [{"product_id": base.id, "quantity": 1}],
    )


@app.get("/api/themes/{theme_id}", response_model=s.ThemeDetail)
def get_theme(theme_id: int, db: Session = Depends(get_db)):
    t = db.get(m.Theme, theme_id)
    if not t:
        raise HTTPException(404, "테마를 찾을 수 없어요.")
    by_id = {p.id: p for p in load_products(db, select(m.Product).where(m.Product.id.in_(t.product_ids)))}
    return s.ThemeDetail(**s.ThemeOut.model_validate(t).model_dump(), products=[card(by_id[i]) for i in t.product_ids if i in by_id])


@app.get("/api/stores", response_model=list[s.StoreOut])
def list_stores(db: Session = Depends(get_db)):
    return db.scalars(select(m.Store).order_by(m.Store.distance_m)).all()


# ------------------------------------------------------------------ 맞춤 추천 (02 → 03)
def score(p: m.Product, body: s.RecommendIn, price: int | None) -> int:
    pts = 0
    if body.companion and body.companion in (p.companions or []):
        pts += 2
    if body.occasion and body.occasion in (p.occasions or []):
        pts += 3
    pts += 2 * len(set(body.foods) & set(p.foods or []))
    pts += 2 * len(set(body.tastes) & set(p.tastes or []))
    if body.budget in BUDGETS and price is not None:
        lo, hi = BUDGETS[body.budget]
        pts += 3 if lo <= price < hi else -3
    return pts


@app.post("/api/recommend", response_model=s.RecommendOut)
def recommend(body: s.RecommendIn, db: Session = Depends(get_db)):
    products = load_products(db, select(m.Product).where(m.Product.category.in_(DRINKS)))
    ranked = []
    for p in products:
        c = card(p)
        if not c.available:
            continue
        ranked.append((score(p, body, c.min_price), p.popularity, c))
    ranked.sort(key=lambda x: (-x[0], -x[1]))

    def fits_budget(c: s.ProductCard) -> bool:
        if body.budget not in BUDGETS:
            return True
        lo, hi = BUDGETS[body.budget]
        return c.min_price is not None and lo <= c.min_price < hi

    any_filter = any([body.companion, body.occasion, body.foods, body.budget, body.tastes])
    matches = [r for r in ranked if (r[0] > 0 or not any_filter) and fits_budget(r[2])]
    pool = [r for r in ranked if r[2].id not in set(body.exclude_ids)] or ranked

    picks: list[s.RecoPick] = []
    if pool:
        first = pool[0][2]
        picks.append(s.RecoPick(slot="실패 없는 선택", reason=products_desc(products, first.id), product=first))
        rest = [r for r in pool[1:]]
        top_score = pool[0][0]
        value = sorted([r for r in rest if r[0] >= top_score / 2], key=lambda r: r[2].min_price or 10**9)
        if value:
            picks.append(s.RecoPick(slot="가성비 선택", reason=products_desc(products, value[0][2].id), product=value[0][2]))
        used = {pk.product.id for pk in picks}
        adventure = next(
            (r for r in rest if r[2].id not in used and (r[2].category, r[2].subcategory) != (first.category, first.subcategory)),
            next((r for r in rest if r[2].id not in used), None),
        )
        if adventure:
            picks.append(s.RecoPick(slot="살짝 모험", reason=products_desc(products, adventure[2].id), product=adventure[2]))
    return s.RecommendOut(match_count=len(matches), picks=picks)


def products_desc(products: list[m.Product], pid: int) -> str:
    return next((p.description for p in products if p.id == pid), "")


# ------------------------------------------------------------------ 예약 (05 → 06 → 07 → 08)
def store_options(db: Session, items: list[dict]) -> list[s.StoreOption]:
    """선택한 상품을 모두 살 수 있는 매장을 거리순으로"""
    out = []
    for st in db.scalars(select(m.Store).order_by(m.Store.distance_m)):
        total, ok, low = 0, True, 99
        for it in items:
            inv = db.scalar(select(m.Inventory).where(m.Inventory.store_id == st.id, m.Inventory.product_id == it["product_id"]))
            if not inv:
                ok = False
                break
            total += inv.price * it["quantity"]
            low = min(low, inv.stock)
            if inv.stock < it["quantity"]:
                ok = False
        if total == 0 and not ok:
            continue
        out.append(s.StoreOption(store=s.StoreOut.model_validate(st), total=total, available=ok, stock_label=stock_label(low if ok else 0)))
    return out


@app.post("/api/reserve/options", response_model=list[s.StoreOption])
def reserve_options(items: list[s.ItemIn], db: Session = Depends(get_db)):
    return store_options(db, [i.model_dump() for i in items])


def is_adult(birth: date, today: date) -> bool:
    age = today.year - birth.year - ((today.month, today.day) < (birth.month, birth.day))
    return age >= 19


def order_query():
    return select(m.Order).options(
        selectinload(m.Order.store),
        selectinload(m.Order.items).selectinload(m.OrderItem.product).selectinload(m.Product.inventories).selectinload(m.Inventory.store),
    )


def restore_stock(db: Session, order: m.Order) -> None:
    for it in order.items:
        inv = db.scalar(select(m.Inventory).where(m.Inventory.store_id == order.store_id, m.Inventory.product_id == it.product_id))
        if inv:
            inv.stock += it.quantity


def expire_overdue(db: Session, orders: list[m.Order]) -> None:
    """마감(21:00)이 지난 예약은 자동 취소"""
    changed = False
    for o in orders:
        if o.status == "reserved" and now_kst() > o.deadline.astimezone(KST):
            o.status = "expired"
            restore_stock(db, o)
            changed = True
    if changed:
        db.commit()


def new_code(db: Session) -> str:
    while True:
        code = f"{random.randint(0, 999999):06d}"
        if not db.scalar(select(m.Order.id).where(m.Order.code == code, m.Order.status == "reserved")):
            if not db.scalar(select(m.Order.id).where(m.Order.code == code)):
                return code


@app.post("/api/orders", response_model=s.OrderOut, status_code=201)
def create_order(body: s.OrderCreate, db: Session = Depends(get_db)):
    now = now_kst()
    today = now.date()
    if not is_adult(body.birthdate, today):
        raise HTTPException(403, "만 19세 이상만 예약할 수 있어요.")
    if body.pickup_date < today or body.pickup_date > today + timedelta(days=2):
        raise HTTPException(400, "픽업 날짜는 오늘부터 모레까지 고를 수 있어요.")
    deadline = datetime.combine(body.pickup_date, PICKUP_DEADLINE, tzinfo=KST)
    if now >= deadline:
        raise HTTPException(400, "오늘 예약은 21시까지만 받아요. 내일 날짜를 골라 주세요.")
    store = db.get(m.Store, body.store_id)
    if not store:
        raise HTTPException(404, "매장을 찾을 수 없어요.")

    order = m.Order(code=new_code(db), device_id=body.device_id, store_id=store.id, pickup_date=body.pickup_date, deadline=deadline)
    total = 0
    for it in body.items:
        inv = db.scalar(
            select(m.Inventory).where(m.Inventory.store_id == store.id, m.Inventory.product_id == it.product_id).with_for_update()
        )
        if not inv or inv.stock < it.quantity:
            db.rollback()
            raise HTTPException(409, "이 매장에는 재고가 부족해요. 다른 매장을 골라 주세요.")
        inv.stock -= it.quantity
        total += inv.price * it.quantity
        order.items.append(m.OrderItem(product_id=it.product_id, quantity=it.quantity, unit_price=inv.price))
    order.total = total
    db.add(order)
    db.commit()
    return to_out(db.scalar(order_query().where(m.Order.id == order.id)))


def to_out(o: m.Order) -> s.OrderOut:
    return s.OrderOut(
        **{k: getattr(o, k) for k in ["id", "code", "pickup_date", "deadline", "status", "total", "created_at", "rating", "rebuy", "taste_tags"]},
        store=s.StoreOut.model_validate(o.store),
        items=[s.OrderItemOut(product_id=i.product_id, quantity=i.quantity, unit_price=i.unit_price, product=card(i.product)) for i in o.items],
    )


@app.get("/api/orders", response_model=list[s.OrderOut])
def list_orders(device_id: str, db: Session = Depends(get_db)):
    orders = list(db.scalars(order_query().where(m.Order.device_id == device_id).order_by(m.Order.id.desc())))
    expire_overdue(db, orders)
    return [to_out(o) for o in orders]


def get_owned(db: Session, code: str, device_id: str) -> m.Order:
    o = db.scalar(order_query().where(m.Order.code == code, m.Order.device_id == device_id))
    if not o:
        raise HTTPException(404, "예약을 찾을 수 없어요.")
    expire_overdue(db, [o])
    return o


@app.get("/api/orders/{code}", response_model=s.OrderOut)
def get_order(code: str, device_id: str, db: Session = Depends(get_db)):
    return to_out(get_owned(db, code, device_id))


@app.post("/api/orders/{code}/cancel", response_model=s.OrderOut)
def cancel_order(code: str, device_id: str, db: Session = Depends(get_db)):
    o = get_owned(db, code, device_id)
    if o.status != "reserved":
        raise HTTPException(400, "진행 중인 예약만 취소할 수 있어요.")
    restore_stock(db, o)
    o.status = "cancelled"
    db.commit()
    return to_out(o)


@app.post("/api/orders/{code}/pickup", response_model=s.OrderOut)
def mark_picked_up(code: str, device_id: str, db: Session = Depends(get_db)):
    """테스트용: 매장 픽업 완료 처리 (실서비스에서는 매장 POS가 호출)"""
    o = get_owned(db, code, device_id)
    if o.status != "reserved":
        raise HTTPException(400, "진행 중인 예약만 픽업 완료할 수 있어요.")
    o.status = "picked_up"
    db.commit()
    return to_out(o)


@app.post("/api/orders/{code}/review", response_model=s.OrderOut)
def review_order(code: str, body: s.ReviewIn, device_id: str, db: Session = Depends(get_db)):
    o = get_owned(db, code, device_id)
    if o.status != "picked_up":
        raise HTTPException(400, "픽업을 마친 예약만 평가할 수 있어요.")
    o.rating, o.rebuy, o.taste_tags = body.rating, body.rebuy, body.taste_tags
    user = get_or_create_user(db, device_id)  # 픽업 후 평가 = 취향 별점에도 반영
    for it in o.items:
        if it.product.category in DRINKS:
            upsert_rating(db, user.id, it.product_id, float(body.rating))
    db.commit()
    return to_out(o)

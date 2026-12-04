"""카탈로그 공용 도우미 (main.py · taste.py에서 함께 씀)"""

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from . import models as m
from . import schemas as s

DRINKS = ["와인", "위스키", "리큐르", "칵테일", "과실주"]


def stock_label(stock: int) -> str:
    if stock <= 0:
        return "재고 없음"
    if stock <= 2:
        return f"재고 {stock}병"
    if stock <= 3:
        return "재고 적음"
    return "재고 있음"


def load_products(db: Session, stmt=None) -> list[m.Product]:
    stmt = stmt if stmt is not None else select(m.Product)
    stmt = stmt.options(selectinload(m.Product.inventories).selectinload(m.Inventory.store))
    return list(db.scalars(stmt).unique())


def cocktail_counts(db: Session) -> dict[int, int]:
    counts: dict[int, int] = {}
    for c in db.scalars(select(m.Cocktail)):
        counts[c.base_product_id] = counts.get(c.base_product_id, 0) + 1
    return counts


def card(p: m.Product, counts: dict[int, int] | None = None) -> s.ProductCard:
    c = s.ProductCard.model_validate(p)
    in_stock = [i for i in p.inventories if i.stock > 0]
    pool = in_stock or p.inventories
    if pool:
        c.min_price = min(i.price for i in pool)
        nearest = min(pool, key=lambda i: i.store.distance_m)
        c.nearest_store = f"{nearest.store.name} · {nearest.store.distance_m}m"
    c.available = bool(in_stock)
    c.cocktail_count = (counts or {}).get(p.id, 0)
    return c



from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field


class ORM(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class StoreOut(ORM):
    id: int
    name: str
    kind: str
    address: str
    open_hours: str
    distance_m: int
    walk_min: int


class ProductCard(ORM):
    id: int
    name: str
    category: str
    subcategory: str
    abv: float
    volume_ml: int
    volume_label: str
    badge: str
    summary: str
    color: str
    image: str = ""
    min_price: int | None = None
    nearest_store: str | None = None  # 카드 하단 "GS25 이대점 · 350m"
    available: bool = False
    cocktail_count: int = 0


class StoreStock(BaseModel):
    store: StoreOut
    price: int
    stock: int
    stock_label: str  # 재고 있음 / 재고 적음 / 재고 2병 / 재고 없음


class CocktailCard(ORM):
    id: int
    name: str
    summary: str
    difficulty: str
    minutes: int


class ProductDetail(ProductCard):
    description: str
    taste_metrics: list[dict]
    serving: list[dict]
    pairings: list[dict]
    similar: list[ProductCard] = []
    stores: list[StoreStock] = []
    cocktails: list[CocktailCard] = []


class CocktailDetail(CocktailCard):
    abv_label: str
    description: str
    ingredients: list[dict]
    steps: list[str]
    tip: str
    base_product: ProductCard
    others: list[CocktailCard] = []
    bundle_store: StoreOut | None = None  # 재료를 한 번에 살 수 있는 매장
    bundle_items: list[dict] = []  # [{product_id, quantity}]


class ThemeOut(ORM):
    id: int
    title: str
    subtitle: str
    description: str
    color: str


class ThemeDetail(ThemeOut):
    products: list[ProductCard]


class HomeOut(BaseModel):
    themes: list[ThemeOut]
    popular: list[ProductCard]
    deals: list[ProductCard]


class RecommendIn(BaseModel):
    companion: str | None = None
    occasion: str | None = None
    foods: list[str] = Field(default_factory=list, max_length=2)
    budget: str | None = None
    tastes: list[str] = Field(default_factory=list, max_length=2)
    exclude_ids: list[int] = Field(default_factory=list)


class RecoPick(BaseModel):
    slot: str  # 실패 없는 선택 / 가성비 선택 / 살짝 모험
    reason: str
    product: ProductCard


class RecommendOut(BaseModel):
    match_count: int
    picks: list[RecoPick]


class ItemIn(BaseModel):
    product_id: int
    quantity: int = Field(ge=1, le=24)


class StoreOption(BaseModel):
    store: StoreOut
    total: int
    available: bool
    stock_label: str


class OrderCreate(BaseModel):
    device_id: str = Field(min_length=8, max_length=64)
    birthdate: date
    store_id: int
    pickup_date: date
    items: list[ItemIn] = Field(min_length=1)


class OrderItemOut(ORM):
    product_id: int
    quantity: int
    unit_price: int
    product: ProductCard


class OrderOut(ORM):
    id: int
    code: str
    pickup_date: date
    deadline: datetime
    status: str
    total: int
    created_at: datetime
    rating: int | None
    rebuy: str | None
    taste_tags: list[str] | None
    store: StoreOut
    items: list[OrderItemOut]


class ReviewIn(BaseModel):
    rating: int = Field(ge=1, le=5)
    rebuy: str | None = None
    taste_tags: list[str] = Field(default_factory=list)

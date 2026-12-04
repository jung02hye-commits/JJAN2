from datetime import date, datetime

from sqlalchemy import JSON, Date, DateTime, Float, ForeignKey, Integer, String, Text, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .db import Base


class Store(Base):
    __tablename__ = "stores"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    kind: Mapped[str] = mapped_column(String(20))  # 편의점 / 주류전문점
    address: Mapped[str] = mapped_column(String(200))
    open_hours: Mapped[str] = mapped_column(String(50))
    close_time: Mapped[str] = mapped_column(String(5))  # 예약 마감 계산용
    distance_m: Mapped[int] = mapped_column(Integer)  # 위치 기능 전 임시 거리
    walk_min: Mapped[int] = mapped_column(Integer)


class Product(Base):
    __tablename__ = "products"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(120), index=True)
    category: Mapped[str] = mapped_column(String(30), index=True)  # 와인 / 위스키 / 리큐르 / 칵테일 / 과실주 / 재료
    subcategory: Mapped[str] = mapped_column(String(30), default="")  # 화이트, 스파클링, 버번, 커피 …
    abv: Mapped[float] = mapped_column(Float, default=0)
    volume_ml: Mapped[int] = mapped_column(Integer, default=0)
    volume_label: Mapped[str] = mapped_column(String(30), default="")
    badge: Mapped[str] = mapped_column(String(30), default="")  # 실패 없는 선택, 하이볼 입문용 …
    summary: Mapped[str] = mapped_column(String(200), default="")  # 카드 한 줄 (달달한 · 하이볼용)
    description: Mapped[str] = mapped_column(Text, default="")  # 왜 이 술이에요 / 이런 술이에요
    color: Mapped[str] = mapped_column(String(9), default="#0088FF")
    image: Mapped[str] = mapped_column(String(200), default="")  # /img/bottles/*.png (frontend/public)
    popularity: Mapped[int] = mapped_column(Integer, default=0)

    # 추천 매칭용 태그
    tastes: Mapped[list] = mapped_column(JSON, default=list)
    foods: Mapped[list] = mapped_column(JSON, default=list)
    occasions: Mapped[list] = mapped_column(JSON, default=list)
    companions: Mapped[list] = mapped_column(JSON, default=list)
    drink_methods: Mapped[list] = mapped_column(JSON, default=list)  # 위스키: 하이볼/온더락/니트/선물용

    # 상세 화면
    taste_metrics: Mapped[list] = mapped_column(JSON, default=list)  # [{label, value(1-5), text}]
    serving: Mapped[list] = mapped_column(JSON, default=list)  # [{label, value}]
    pairings: Mapped[list] = mapped_column(JSON, default=list)  # 같이 사면 좋은 재료 [{name, where, product_id?}]
    similar_ids: Mapped[list] = mapped_column(JSON, default=list)

    inventories: Mapped[list["Inventory"]] = relationship(back_populates="product")


class Inventory(Base):
    __tablename__ = "inventories"
    __table_args__ = (UniqueConstraint("store_id", "product_id"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    store_id: Mapped[int] = mapped_column(ForeignKey("stores.id", ondelete="CASCADE"))
    product_id: Mapped[int] = mapped_column(ForeignKey("products.id", ondelete="CASCADE"))
    price: Mapped[int] = mapped_column(Integer)
    stock: Mapped[int] = mapped_column(Integer, default=0)
    is_deal: Mapped[bool] = mapped_column(default=False)  # 오늘 바로 픽업 · 근처 특가

    store: Mapped[Store] = relationship()
    product: Mapped[Product] = relationship(back_populates="inventories")


class Cocktail(Base):
    __tablename__ = "cocktails"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(60))
    base_product_id: Mapped[int] = mapped_column(ForeignKey("products.id"))
    summary: Mapped[str] = mapped_column(String(120))  # 깔루아 + 우유
    difficulty: Mapped[str] = mapped_column(String(10))
    minutes: Mapped[int] = mapped_column(Integer)
    abv_label: Mapped[str] = mapped_column(String(20))
    description: Mapped[str] = mapped_column(Text)
    ingredients: Mapped[list] = mapped_column(JSON)  # [{name, amount, source, product_id?}]
    steps: Mapped[list] = mapped_column(JSON)
    tip: Mapped[str] = mapped_column(String(200), default="")

    base_product: Mapped[Product] = relationship()


class Theme(Base):
    __tablename__ = "themes"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(80))
    subtitle: Mapped[str] = mapped_column(String(120))
    description: Mapped[str] = mapped_column(Text)
    product_ids: Mapped[list] = mapped_column(JSON)
    color: Mapped[str] = mapped_column(String(9), default="#FF8D28")


class Order(Base):
    __tablename__ = "orders"

    id: Mapped[int] = mapped_column(primary_key=True)
    code: Mapped[str] = mapped_column(String(6), unique=True, index=True)  # 6자리 픽업 코드
    device_id: Mapped[str] = mapped_column(String(64), index=True)
    store_id: Mapped[int] = mapped_column(ForeignKey("stores.id"))
    pickup_date: Mapped[date] = mapped_column(Date)
    deadline: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    status: Mapped[str] = mapped_column(String(20), default="reserved")  # reserved / picked_up / cancelled / expired
    total: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    rating: Mapped[int | None] = mapped_column(Integer, nullable=True)
    rebuy: Mapped[str | None] = mapped_column(String(20), nullable=True)
    taste_tags: Mapped[list | None] = mapped_column(JSON, nullable=True)

    store: Mapped[Store] = relationship()
    items: Mapped[list["OrderItem"]] = relationship(back_populates="order", cascade="all, delete-orphan")


class OrderItem(Base):
    __tablename__ = "order_items"

    id: Mapped[int] = mapped_column(primary_key=True)
    order_id: Mapped[int] = mapped_column(ForeignKey("orders.id", ondelete="CASCADE"))
    product_id: Mapped[int] = mapped_column(ForeignKey("products.id"))
    quantity: Mapped[int] = mapped_column(Integer)
    unit_price: Mapped[int] = mapped_column(Integer)

    order: Mapped[Order] = relationship(back_populates="items")
    product: Mapped[Product] = relationship()


class User(Base):
    """로그인 전 임시 프로필: 기기 ID 하나당 한 명. 샘플 사용자는 device_id가 없다."""

    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    device_id: Mapped[str | None] = mapped_column(String(64), unique=True, nullable=True)
    nickname: Mapped[str] = mapped_column(String(20))
    bio: Mapped[str] = mapped_column(String(80), default="")
    is_sample: Mapped[bool] = mapped_column(default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class Rating(Base):
    """별점 0.5 ~ 5.0 (0.5 단위)"""

    __tablename__ = "ratings"
    __table_args__ = (UniqueConstraint("user_id", "product_id"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    product_id: Mapped[int] = mapped_column(ForeignKey("products.id", ondelete="CASCADE"), index=True)
    score: Mapped[float] = mapped_column(Float)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

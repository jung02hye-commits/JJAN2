from datetime import date, datetime

from sqlalchemy import (
    ARRAY,
    Boolean,
    Date,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .db import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    birthdate: Mapped[date] = mapped_column(Date)
    agreed_terms: Mapped[bool] = mapped_column(Boolean, default=False)
    agreed_privacy: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    # 취향 기능 (유저 페이지)
    nickname: Mapped[str | None] = mapped_column(String(20), nullable=True)
    bio: Mapped[str] = mapped_column(String(80), default="", server_default="")
    is_sample: Mapped[bool] = mapped_column(Boolean, default=False, server_default="false")


class Product(Base):
    __tablename__ = "products"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    category: Mapped[str] = mapped_column(String(30))  # 와인, 위스키, 전통주, 맥주, 하이볼·RTD
    subtype: Mapped[str] = mapped_column(String(30))  # 화이트, 레드, 스파클링 ...
    abv: Mapped[float] = mapped_column(Float)
    volume: Mapped[str] = mapped_column(String(30))  # 750ml, 355ml×6 ...
    price: Mapped[int] = mapped_column(Integer)
    reason: Mapped[str] = mapped_column(Text)  # "왜 이 술이에요?"
    short_reason: Mapped[str] = mapped_column(Text)  # 추천 카드 한 줄 이유

    # 맛 지표 (1~5) + 사람 말로 된 설명
    sweetness: Mapped[int] = mapped_column(Integer)
    sweetness_label: Mapped[str] = mapped_column(String(40))
    acidity: Mapped[int] = mapped_column(Integer)
    acidity_label: Mapped[str] = mapped_column(String(40))
    body: Mapped[int] = mapped_column(Integer)
    body_label: Mapped[str] = mapped_column(String(40))
    fizz: Mapped[int] = mapped_column(Integer)
    fizz_label: Mapped[str] = mapped_column(String(40))
    strength: Mapped[int] = mapped_column(Integer)
    strength_label: Mapped[str] = mapped_column(String(40))

    serve_temp: Mapped[str] = mapped_column(String(40))
    glass: Mapped[str] = mapped_column(String(40))
    food_pairing: Mapped[str] = mapped_column(String(40))

    # 추천 매칭용 태그
    tastes: Mapped[list[str]] = mapped_column(ARRAY(String), default=list)
    foods: Mapped[list[str]] = mapped_column(ARRAY(String), default=list)
    occasions: Mapped[list[str]] = mapped_column(ARRAY(String), default=list)
    companions: Mapped[list[str]] = mapped_column(ARRAY(String), default=list)

    popularity: Mapped[int] = mapped_column(Integer, default=0)
    image: Mapped[str] = mapped_column(String(200), default="", server_default="")  # /images/bottles/*.png

    inventory: Mapped[list["Inventory"]] = relationship(back_populates="product")


class Store(Base):
    __tablename__ = "stores"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    address: Mapped[str] = mapped_column(String(200))
    hours: Mapped[str] = mapped_column(String(40))
    close_time: Mapped[str] = mapped_column(String(5))  # "23:00"
    distance_m: Mapped[int] = mapped_column(Integer)
    walk_min: Mapped[int] = mapped_column(Integer)
    lat: Mapped[float] = mapped_column(Float)
    lng: Mapped[float] = mapped_column(Float)

    inventory: Mapped[list["Inventory"]] = relationship(back_populates="store")


class Inventory(Base):
    __tablename__ = "inventory"
    __table_args__ = (UniqueConstraint("store_id", "product_id"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    store_id: Mapped[int] = mapped_column(ForeignKey("stores.id"))
    product_id: Mapped[int] = mapped_column(ForeignKey("products.id"))
    price: Mapped[int] = mapped_column(Integer)
    stock: Mapped[int] = mapped_column(Integer)

    store: Mapped[Store] = relationship(back_populates="inventory")
    product: Mapped[Product] = relationship(back_populates="inventory")


class Theme(Base):
    __tablename__ = "themes"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(100))
    subtitle: Mapped[str] = mapped_column(String(100))
    description: Mapped[str] = mapped_column(Text)
    product_ids: Mapped[list[int]] = mapped_column(ARRAY(Integer), default=list)
    active: Mapped[bool] = mapped_column(Boolean, default=True)


class Reservation(Base):
    __tablename__ = "reservations"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    product_id: Mapped[int] = mapped_column(ForeignKey("products.id"))
    store_id: Mapped[int] = mapped_column(ForeignKey("stores.id"))
    quantity: Mapped[int] = mapped_column(Integer, default=1)
    unit_price: Mapped[int] = mapped_column(Integer)
    pickup_date: Mapped[date] = mapped_column(Date)
    deadline: Mapped[str] = mapped_column(String(5), default="21:00")
    code: Mapped[str] = mapped_column(String(6), index=True)
    # reserved | picked_up | cancelled
    status: Mapped[str] = mapped_column(String(20), default="reserved")
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    product: Mapped[Product] = relationship()
    store: Mapped[Store] = relationship()
    review: Mapped["Review | None"] = relationship(back_populates="reservation", uselist=False)


class Review(Base):
    __tablename__ = "reviews"

    id: Mapped[int] = mapped_column(primary_key=True)
    reservation_id: Mapped[int] = mapped_column(ForeignKey("reservations.id"), unique=True)
    rating: Mapped[int] = mapped_column(Integer)
    rebuy: Mapped[str] = mapped_column(String(20))
    tags: Mapped[list[str]] = mapped_column(ARRAY(String), default=list)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    reservation: Mapped[Reservation] = relationship(back_populates="review")


class Rating(Base):
    """취향 기능 별점 (0.5 ~ 5.0, 0.5 단위). 픽업 후 평가를 남기면 여기에도 반영돼요."""

    __tablename__ = "ratings"
    __table_args__ = (UniqueConstraint("user_id", "product_id"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    product_id: Mapped[int] = mapped_column(ForeignKey("products.id"), index=True)
    score: Mapped[float] = mapped_column(Float)
    updated_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

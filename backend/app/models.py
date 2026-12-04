from datetime import date, datetime

from sqlalchemy import JSON, Boolean, Date, DateTime, Float, ForeignKey, Integer, String, Text, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .db import Base


class Drink(Base):
    __tablename__ = "drinks"
    id: Mapped[int] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String(80), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(80))
    category: Mapped[str] = mapped_column(String(20), index=True)  # wine | whisky | liqueur
    subtype: Mapped[str] = mapped_column(String(40))
    abv: Mapped[float] = mapped_column(Float)
    volume_ml: Mapped[int] = mapped_column(Integer)
    price: Mapped[int] = mapped_column(Integer)
    image: Mapped[str | None] = mapped_column(String(200), nullable=True)
    badge: Mapped[str | None] = mapped_column(String(40), nullable=True)
    note: Mapped[str | None] = mapped_column(String(80), nullable=True)
    why: Mapped[str] = mapped_column(Text, default="")
    tags: Mapped[list] = mapped_column(JSON, default=list)
    taste: Mapped[dict] = mapped_column(JSON, default=dict)
    serve: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    pickup_count: Mapped[int] = mapped_column(Integer, default=0)


class Store(Base):
    __tablename__ = "stores"
    id: Mapped[int] = mapped_column(primary_key=True)
    key: Mapped[str] = mapped_column(String(40), unique=True)
    name: Mapped[str] = mapped_column(String(80))
    address: Mapped[str] = mapped_column(String(120))
    hours: Mapped[str] = mapped_column(String(40))
    walk: Mapped[str] = mapped_column(String(40))
    distance_m: Mapped[int] = mapped_column(Integer)
    map_x: Mapped[float] = mapped_column(Float)
    map_y: Mapped[float] = mapped_column(Float)


class Stock(Base):
    __tablename__ = "stock"
    id: Mapped[int] = mapped_column(primary_key=True)
    store_id: Mapped[int] = mapped_column(ForeignKey("stores.id"))
    drink_id: Mapped[int] = mapped_column(ForeignKey("drinks.id"))
    price: Mapped[int] = mapped_column(Integer)
    qty: Mapped[int] = mapped_column(Integer)
    store: Mapped[Store] = relationship()
    drink: Mapped[Drink] = relationship()


class Cocktail(Base):
    __tablename__ = "cocktails"
    id: Mapped[int] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String(80), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(80))
    base_drink_id: Mapped[int] = mapped_column(ForeignKey("drinks.id"))
    difficulty: Mapped[str] = mapped_column(String(20))
    minutes: Mapped[int] = mapped_column(Integer)
    abv_label: Mapped[str] = mapped_column(String(20))
    description: Mapped[str] = mapped_column(Text)
    ingredients: Mapped[list] = mapped_column(JSON)  # [{"name","amount","drink_slug"}]
    steps: Mapped[list] = mapped_column(JSON)
    tip: Mapped[str] = mapped_column(Text, default="")
    base_drink: Mapped[Drink] = relationship()


class Theme(Base):
    __tablename__ = "themes"
    id: Mapped[int] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String(80), unique=True)
    title: Mapped[str] = mapped_column(String(120))
    subtitle: Mapped[str] = mapped_column(String(120))
    description: Mapped[str] = mapped_column(Text)
    drink_slugs: Mapped[list] = mapped_column(JSON)


class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(primary_key=True)
    key: Mapped[str] = mapped_column(String(40), unique=True)
    nickname: Mapped[str] = mapped_column(String(40))
    avatar: Mapped[str] = mapped_column(String(4))
    bio: Mapped[str] = mapped_column(String(120), default="")
    is_me: Mapped[bool] = mapped_column(Boolean, default=False)
    birth_date: Mapped[date | None] = mapped_column(Date, nullable=True)


class Rating(Base):
    __tablename__ = "ratings"
    __table_args__ = (UniqueConstraint("user_id", "drink_id"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    drink_id: Mapped[int] = mapped_column(ForeignKey("drinks.id"), index=True)
    score: Mapped[float] = mapped_column(Float)
    rebuy: Mapped[str | None] = mapped_column(String(20), nullable=True)
    tags: Mapped[list] = mapped_column(JSON, default=list)
    comment: Mapped[str | None] = mapped_column(String(200), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    user: Mapped[User] = relationship()
    drink: Mapped[Drink] = relationship()


class Reservation(Base):
    __tablename__ = "reservations"
    id: Mapped[int] = mapped_column(primary_key=True)
    code: Mapped[str] = mapped_column(String(10))
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    drink_id: Mapped[int] = mapped_column(ForeignKey("drinks.id"))
    store_id: Mapped[int] = mapped_column(ForeignKey("stores.id"))
    qty: Mapped[int] = mapped_column(Integer, default=1)
    unit_price: Mapped[int] = mapped_column(Integer)
    pickup_date: Mapped[date] = mapped_column(Date)
    status: Mapped[str] = mapped_column(String(20), default="reserved")  # reserved | picked_up | cancelled
    rated: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    drink: Mapped[Drink] = relationship()
    store: Mapped[Store] = relationship()

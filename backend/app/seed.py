"""Fill an empty database with the prototype data from seed_data.py."""
from datetime import date, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from . import seed_data as S
from .models import Cocktail, Drink, Rating, Reservation, Stock, Store, Theme, User


def seed(db: Session) -> bool:
    if db.scalar(select(Drink.id).limit(1)):
        return False

    drinks = {}
    for d in S.DRINKS:
        row = Drink(**{k: v for k, v in d.items()}, pickup_count=S.PICKUP_COUNTS.get(d["slug"], 0))
        db.add(row)
        drinks[d["slug"]] = row
    stores = {}
    for s in S.STORES:
        row = Store(**s)
        db.add(row)
        stores[s["key"]] = row
    db.flush()

    for key, slug, price, qty in S.STOCK:
        db.add(Stock(store_id=stores[key].id, drink_id=drinks[slug].id, price=price, qty=qty))

    for c in S.COCKTAILS:
        db.add(Cocktail(
            slug=c["slug"], name=c["name"], base_drink_id=drinks[c["base"]].id, difficulty=c["difficulty"],
            minutes=c["minutes"], abv_label=c["abv_label"], description=c["description"], steps=c["steps"], tip=c["tip"],
            ingredients=[{"name": n, "amount": a, "drink_slug": ds} for n, a, ds in c["ingredients"]],
        ))

    for t in S.THEMES:
        db.add(Theme(slug=t["slug"], title=t["title"], subtitle=t["subtitle"], description=t["description"], drink_slugs=t["drinks"]))

    users = {}
    for u in S.USERS:
        row = User(**u)
        db.add(row)
        users[u["key"]] = row
    db.flush()

    for ukey, slug, score, comment in S.RATINGS:
        db.add(Rating(user_id=users[ukey].id, drink_id=drinks[slug].id, score=score, comment=comment))

    me = users["me"]
    today = date.today()
    db.add_all([
        Reservation(code="482913", user_id=me.id, drink_id=drinks["moscato-dasti"].id, store_id=stores["gs25"].id,
                    qty=1, unit_price=19000, pickup_date=today, status="reserved"),
        Reservation(code="305177", user_id=me.id, drink_id=drinks["asti-spumante"].id, store_id=stores["winenmore"].id,
                    qty=1, unit_price=16500, pickup_date=today - timedelta(days=5), status="picked_up"),
        Reservation(code="118402", user_id=me.id, drink_id=drinks["malibu"].id, store_id=stores["cu"].id,
                    qty=1, unit_price=26500, pickup_date=today - timedelta(days=11), status="cancelled"),
    ])
    db.commit()
    return True

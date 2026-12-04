"""Pure recommendation and taste-matching logic (no database, no third-party imports).

Kept separate so it can be unit-tested without FastAPI or PostgreSQL.
"""
from __future__ import annotations

from collections import Counter
from datetime import date

# ---------------------------------------------------------------- age check

LEGAL_AGE = 19


def is_legal_drinking_age(birth: date, today: date | None = None) -> bool:
    """Korean 청소년보호법 uses '연 나이': you may buy alcohol from Jan 1 of the year you turn 19."""
    today = today or date.today()
    return today.year - birth.year >= LEGAL_AGE


# ---------------------------------------------------------------- recommend

BUDGETS = {
    "~1만": (0, 10000),
    "1~2만": (10000, 20000),
    "2~3만": (20000, 30000),
    "3~5만": (30000, 50000),
    "5만 이상": (50000, 10**9),
}

ROLES = ["실패 없는 선택", "분위기 살리는 한 병", "새롭게 도전"]


def within_budget(price: int, budget: str | None) -> bool:
    """Exact bracket match (gets a score bonus)."""
    if not budget or budget not in BUDGETS:
        return True
    lo, hi = BUDGETS[budget]
    return lo <= price <= hi


def affordable(price: int, budget: str | None) -> bool:
    """Hard filter: not over the bracket, and not far below it (a 2~3만 budget still shows a 19,000원 bottle)."""
    if not budget or budget not in BUDGETS:
        return True
    lo, hi = BUDGETS[budget]
    return lo * 0.6 <= price <= hi


def score_drink(drink: dict, req: dict) -> tuple[float, list[str]]:
    """Return (score, matched chips). drink needs 'tags' and 'price'; req holds the chip selection."""
    tags = set(drink.get("tags") or [])
    matched: list[str] = []
    score = 0.0
    weights = (("occasion", 3.0), ("who", 2.0))
    for key, w in weights:
        v = req.get(key)
        if v and v in tags:
            score += w
            matched.append(v)
    for key, w in (("foods", 2.0), ("tastes", 3.0)):
        for v in req.get(key) or []:
            if v == "안주 없이":
                continue
            if v in tags:
                score += w
                matched.append(v)
    if req.get("budget") and affordable(drink["price"], req["budget"]):
        score += 1.5
        matched.append(req["budget"])
    score += (drink.get("rating_avg") or 0) * 0.2
    return score, matched


def recommend(drinks: list[dict], req: dict, offset: int = 0, size: int = 3) -> tuple[int, list[dict]]:
    """Rank drinks for a chip selection. Returns (number of matching drinks, page of results)."""
    ranked = []
    for d in drinks:
        if not affordable(d["price"], req.get("budget")):
            continue
        s, matched = score_drink(d, req)
        # must match at least one of the non-budget chips
        if not [m for m in matched if m != req.get("budget")]:
            continue
        ranked.append((s, d, matched))
    ranked.sort(key=lambda x: (-x[0], x[1]["price"]))
    page = ranked[offset * size:(offset + 1) * size]
    out = []
    for i, (s, d, matched) in enumerate(page):
        out.append({**d, "score": round(s, 2), "matched": matched, "role": ROLES[i] if offset == 0 and i < len(ROLES) else "추천"})
    return len(ranked), out


# ---------------------------------------------------------------- taste matching

MAX_DIFF = 4.5  # ratings go 0.5 ~ 5.0


def similarity(mine: dict[str, float], theirs: dict[str, float]) -> dict:
    """Compare two users' ratings ({drink_slug: score}).

    similarity = 1 - mean(|my score - their score|) / 4.5, over drinks both rated.
    """
    common = sorted(set(mine) & set(theirs))
    if not common:
        return {"common": 0, "percent": 0, "similar": [], "conflicting": [], "both_liked": []}
    diffs = {s: abs(mine[s] - theirs[s]) for s in common}
    pct = round(100 * (1 - (sum(diffs.values()) / len(common)) / MAX_DIFF))
    similar = [s for s in common if diffs[s] <= 1.0]
    conflicting = sorted([s for s in common if diffs[s] >= 2.0], key=lambda s: -diffs[s])
    both_liked = sorted([s for s in common if mine[s] >= 4.0 and theirs[s] >= 4.0], key=lambda s: -(mine[s] + theirs[s]))
    return {"common": len(common), "percent": max(0, pct), "similar": similar, "conflicting": conflicting, "both_liked": both_liked}


def mean(values) -> float:
    values = list(values)
    return sum(values) / len(values) if values else 0.0


def predict(my_mean: float, their_score: float, their_mean: float) -> float:
    """Predict my score for a drink only they rated: shift their score by our average difference."""
    p = my_mean + (their_score - their_mean)
    return round(min(5.0, max(0.5, p)), 1)


def conflict_label(a: float, b: float) -> str:
    return "정반대" if abs(a - b) >= 3 else "갈림"


TASTE_TAGS = ["달달한", "상큼한", "깔끔한", "묵직한", "톡 쏘는", "순한", "스모키"]


def taste_summary(rated: list[tuple[float, list[str]]]) -> dict:
    """rated = [(score, tags), ...] -> liked/disliked taste tags and a one-line sentence."""
    liked = Counter()
    disliked = Counter()
    for score, tags in rated:
        for t in tags:
            if t not in TASTE_TAGS:
                continue
            if score >= 4.0:
                liked[t] += 1
            elif score <= 2.5:
                disliked[t] += 1
    top_liked = [t for t, _ in liked.most_common(2)]
    top_disliked = [t for t, _ in disliked.most_common(3) if t not in top_liked][:1]
    if top_liked and top_disliked:
        sentence = f"{' · '.join(top_liked)} 술을 좋아하고, {top_disliked[0]} 술은 별로예요"
    elif top_liked:
        sentence = f"{' · '.join(top_liked)} 술을 좋아해요"
    else:
        sentence = "아직 평가가 적어요. 마셔본 술을 평가해 주세요"
    return {"liked": top_liked, "disliked": top_disliked, "sentence": sentence}


def distribution(scores: list[float]) -> list[dict]:
    """Count ratings per star (1~5, half stars rounded down)."""
    buckets = Counter(int(s) if s >= 1 else 1 for s in scores)
    total = max(1, max(buckets.values()) if buckets else 1)
    return [{"star": s, "count": buckets.get(s, 0), "ratio": round(buckets.get(s, 0) / total, 2)} for s in (5, 4, 3, 2, 1)]

"""Tests for the pure recommend / taste-matching logic. Run: pytest backend/tests"""
from datetime import date

from app import logic
from app import seed_data as S


def ratings(user):
    return {slug: score for u, slug, score, _ in S.RATINGS if u == user}


def test_age_uses_year_based_rule():
    today = date(2026, 12, 4)
    assert logic.is_legal_drinking_age(date(2007, 12, 31), today)  # turns 19 this year
    assert not logic.is_legal_drinking_age(date(2008, 1, 1), today)


def test_similarity_matches_wireframe_numbers():
    me = ratings("me")
    assert logic.similarity(me, ratings("bear"))["percent"] == 87
    assert logic.similarity(me, ratings("highball"))["percent"] == 81
    assert logic.similarity(me, ratings("sweet"))["percent"] == 76


def test_conflicts_and_both_liked():
    sim = logic.similarity(ratings("me"), ratings("bear"))
    assert sim["conflicting"] == ["cabernet-sauvignon", "jim-beam-white"]
    assert "moscato-dasti" in sim["both_liked"] and "kahlua" in sim["both_liked"]


def test_recommend_default_selection_starts_with_moscato():
    rows = [{"slug": d["slug"], "tags": d["tags"], "price": d["price"], "rating_avg": 0} for d in S.DRINKS]
    count, page = logic.recommend(rows, dict(S.DEFAULT_SELECTION))
    assert count >= 3
    assert page[0]["slug"] == "moscato-dasti"
    assert all(logic.affordable(p["price"], "2~3만") and p["price"] <= 30000 for p in page)
    assert [p["role"] for p in page] == logic.ROLES


def test_taste_summary_sentence():
    rows = [(score, next(d["tags"] for d in S.DRINKS if d["slug"] == slug)) for slug, score in ratings("me").items()]
    s = logic.taste_summary(rows)
    assert "달달한" in s["liked"]
    assert s["sentence"].endswith("별로예요") or s["sentence"].endswith("좋아해요")

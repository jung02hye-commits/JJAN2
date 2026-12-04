"use client";

// 04 술 상세 / 13 리큐르 상세 · 만들 수 있는 칵테일 / 16 위스키 상세
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { StarDisplay, StarInput } from "@/components/Stars";
import { Avatar, Icon, NavBar, Photo, Warning } from "@/components/ui";
import { api, deviceId, ProductDetail, ProductRatings, rate, scoreText, won } from "@/lib/api";

function StoreRows({ p }: { p: ProductDetail }) {
  return (
    <div className="group">
      {p.stores.map((s) => (
        <Link key={s.store.id} href={s.stock > 0 ? `/reserve?items=${p.id}:1&store=${s.store.id}` : "#"} aria-disabled={s.stock === 0} className="row" style={{ opacity: s.stock > 0 ? 1 : 0.5 }}>
          <span className="row-main">
            <span className="headline">{s.store.name}</span>
            <span className="footnote muted">도보 {s.store.walk_min}분 · {s.store.distance_m}m</span>
          </span>
          <span style={{ textAlign: "right" }}>
            <span className="subhead" style={{ display: "block", fontWeight: 600 }}>{won(s.price)}</span>
            <span className={`footnote ${s.stock > 0 ? "accent" : "muted"}`}>{s.stock_label}</span>
          </span>
        </Link>
      ))}
    </div>
  );
}

function Detail() {
  const { id } = useParams<{ id: string }>();
  const slot = useSearchParams().get("slot");
  const router = useRouter();
  const [p, setP] = useState<ProductDetail | null>(null);
  const [tip, setTip] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [ratings, setRatings] = useState<ProductRatings | null>(null);

  const loadRatings = () => api<ProductRatings>(`/products/${id}/ratings?device_id=${deviceId()}`).then(setRatings).catch(() => {});
  useEffect(() => {
    api<ProductDetail>(`/products/${id}`).then(setP).catch((e) => setError(e.message));
    loadRatings();
  }, [id]);

  async function setMyScore(v: number | null) {
    setRatings((r) => (r ? { ...r, my_score: v } : r));
    try { await rate(Number(id), v); loadRatings(); } catch (e) { setError((e as Error).message); }
  }

  if (!p) return <main className="screen"><NavBar title="술 상세" />{error ? <p className="error">{error}</p> : <p className="footnote muted">불러오는 중…</p>}</main>;

  const badge = slot || p.badge;
  const isLiqueur = p.category === "리큐르";
  const line = [p.category, p.subcategory, p.abv ? `${p.abv}%` : "", p.volume_label || (p.volume_ml ? `${p.volume_ml}ml` : ""), isLiqueur || p.category === "위스키" ? won(p.min_price) : ""].filter(Boolean).join(" · ");

  return (
    <main className="screen" style={{ paddingBottom: 140 }}>
      <NavBar title="술 상세" />
      <Photo color={p.color} src={p.image} label={p.name} height={300} />

      <div className="stack" style={{ gap: 6, marginTop: 16 }}>
        {badge && <span className="badge" style={{ alignSelf: "flex-start" }}>{badge}</span>}
        <h1 className="title1">{p.name}</h1>
        <p className="subhead muted">{line}</p>
      </div>

      <section className="card" style={{ marginTop: 16 }}>
        <h2 className="headline">{isLiqueur || p.category === "위스키" ? "이런 술이에요" : "왜 이 술이에요?"}</h2>
        <p className="body" style={{ marginTop: 8 }}>{p.description}</p>
      </section>

      <section className="card" style={{ marginTop: 12 }}>
        <div className="hstack" style={{ alignItems: "flex-start" }}>
          <div className="row-main">
            <h2 className="headline">{ratings?.my_score != null ? "내 평가" : "마셔 봤다면 평가해 주세요"}</h2>
            <p className="footnote muted">{ratings?.avg != null ? `평균 ★ ${scoreText(ratings.avg)} · ${ratings.count}명 평가` : "아직 평가가 없어요"}</p>
          </div>
          {ratings?.my_score != null && <span className="title2" style={{ color: "#B78A00" }}>{scoreText(ratings.my_score)}</span>}
        </div>
        <div style={{ marginTop: 10 }}><StarInput value={ratings?.my_score ?? null} onChange={setMyScore} size={36} label="내 별점" /></div>
        {ratings && ratings.taste_mates.length > 0 && (
          <div style={{ marginTop: 14, borderTop: "1px solid var(--separator)", paddingTop: 12 }}>
            <p className="footnote muted" style={{ marginBottom: 8 }}>나와 취향 비슷한 사람들의 평가</p>
            {ratings.taste_mates.map((t) => (
              <Link key={t.user_id} href={`/users/${t.user_id}`} className="hstack" style={{ padding: "6px 0" }}>
                <Avatar id={t.user_id} name={t.nickname} size={32} />
                <span className="subhead spacer">{t.nickname} <span className="match footnote">{t.match}%</span></span>
                <StarDisplay value={t.score} size={14} />
                <span className="subhead" style={{ fontWeight: 600, width: 28, textAlign: "right" }}>{scoreText(t.score)}</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {p.taste_metrics.length > 0 && (
        <section className="card" style={{ marginTop: 12 }}>
          <h2 className="headline" style={{ marginBottom: 6 }}>맛 지표</h2>
          {p.taste_metrics.map((t) => (
            <div key={t.label}>
              <div className="meter">
                {t.tooltip ? (
                  <button className="link-btn" style={{ padding: 0, textAlign: "left", color: "var(--label)", textDecoration: "underline dotted" }} onClick={() => setTip(tip === t.label ? null : t.label)} aria-expanded={tip === t.label}>{t.label}</button>
                ) : <span className="subhead">{t.label}</span>}
                <span className="meter-bar" role="img" aria-label={`${t.label} 5단계 중 ${t.value}`}>
                  {[1, 2, 3, 4, 5].map((n) => <span key={n} className={n <= t.value ? "on" : ""} />)}
                </span>
                <span className="footnote muted" style={{ minWidth: 92, textAlign: "right" }}>{t.text}</span>
              </div>
              {tip === t.label && <p className="footnote" style={{ background: "var(--fill-3)", borderRadius: 10, padding: "8px 12px" }}>{t.label}: {t.tooltip}</p>}
            </div>
          ))}
        </section>
      )}

      {p.serving.length > 0 && (
        <section style={{ marginTop: 12 }}>
          <h2 className="title3" style={{ margin: "16px 4px 10px" }}>이렇게 마셔요</h2>
          <div className="grid" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
            {p.serving.map((s) => (
              <div key={s.label} className="card" style={{ padding: 14 }}>
                <p className="footnote muted">{s.label}</p>
                <p className="subhead" style={{ fontWeight: 600, marginTop: 4 }}>{s.value}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {p.cocktails.length > 0 && (
        <section>
          <div className="section-head" style={{ flexDirection: "column", alignItems: "flex-start", gap: 2 }}>
            <h2 className="title3">{p.category === "위스키" ? "이렇게 마셔요" : "이 술로 만들 수 있는 칵테일"}</h2>
            <span className="footnote muted">{p.category === "위스키" ? "추천 순서대로 보여줘요" : "눌러서 레시피를 확인해요"}</span>
          </div>
          <div className="group">
            {p.cocktails.map((c) => (
              <Link key={c.id} href={`/cocktails/${c.id}`} className="row">
                <span className="row-main"><span className="headline">{c.name}</span><span className="footnote muted">{c.summary} · {c.difficulty} · {c.minutes}분</span></span>
                <Icon name="chevron" size={18} />
              </Link>
            ))}
          </div>
        </section>
      )}

      {p.pairings.length > 0 && (
        <section>
          <div className="section-head" style={{ flexDirection: "column", alignItems: "flex-start", gap: 2 }}>
            <h2 className="title3">같이 사면 좋은 재료</h2>
            <span className="footnote muted">픽업할 때 함께 담을 수 있어요</span>
          </div>
          <div className="hscroll">
            {p.pairings.map((x) => (
              <div key={x.name} className="card" style={{ width: 140, padding: 14 }}>
                <p className="headline">{x.name}</p>
                <p className="footnote muted" style={{ marginTop: 4 }}>{x.where}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {p.similar.length > 0 && (
        <section>
          <h2 className="title3" style={{ margin: "28px 4px 10px" }}>비슷한 술</h2>
          <div className="hscroll">
            {p.similar.map((s) => (
              <Link key={s.id} href={`/products/${s.id}`} style={{ width: 120 }} className="pcard">
                <Photo color={s.color} src={s.image} label={s.name} height={140} />
                <span className="subhead ellipsis" style={{ fontWeight: 600 }}>{s.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <h2 className="title3" style={{ margin: "28px 4px 10px" }}>근처에서 살 수 있는 곳</h2>
      <StoreRows p={p} />
      <Warning />

      <div className="bottom-bar">
        <div>
          <button className="btn btn-primary btn-block" disabled={!p.available} onClick={() => router.push(`/reserve?items=${p.id}:1`)}>
            {p.available ? "이 술로 예약하기" : "근처 매장 재고가 없어요"}
          </button>
        </div>
      </div>
    </main>
  );
}

export default function Page() {
  return <Suspense><Detail /></Suspense>;
}

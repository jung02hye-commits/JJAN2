"use client";
// 04 술 상세 (와인) · 13 리큐르 상세 · 16 위스키 상세
import Link from "next/link";
import { Bottle, BottomBar, Legal, Loading, NavBar, ProductCard, Section, TasteBars, UserRow } from "@/components/ui";
import { star, useApi, won } from "@/lib/api";

export default function DrinkDetail({ params }: { params: { slug: string } }) {
  const { data: d, error } = useApi(`/drinks/${params.slug}`);
  if (!d) return (<><NavBar title="술 상세" /><Loading error={error} /></>);
  const cocktailTitle = d.category === "whisky" ? "이렇게 마셔요" : "이 술로 만들 수 있는 칵테일";

  return (
    <>
      <NavBar title="술 상세" />
      <main className="page with-bottom" style={{ gap: 24 }}>
        <Bottle src={d.image} style={{ height: 240, width: "100%" }} />
        <div className="stack-sm">
          {d.badge && <span className="pill" style={{ alignSelf: "flex-start" }}>{d.badge}</span>}
          <h1 className="h-lg" style={{ fontSize: 24 }}>{d.name}</h1>
          <span className="small">
            {d.meta} · {d.volume_ml}ml · {won(d.price)}
          </span>
          <span className="small">
            평균 {star(d.rating_avg)} ({d.rating_count}명){d.my_rating != null && ` · 내 평가 ${star(d.my_rating)}`}
          </span>
        </div>
        <div className="box" style={{ gap: 4 }}>
          <b style={{ fontSize: 13 }}>{d.category === "wine" ? "왜 이 술이에요?" : "이런 술이에요"}</b>
          <span style={{ fontSize: 14 }}>{d.why}</span>
        </div>
        <Section title="맛 지표">
          <TasteBars taste={d.taste} />
        </Section>
        {d.serve && (
          <Section title="이렇게 마셔요">
            <div className="tiles">
              {Object.entries<string>(d.serve).map(([k, v]) => (
                <div key={k} className="tile"><span className="label">{k}</span><span className="value">{v}</span></div>
              ))}
            </div>
          </Section>
        )}
        {d.cocktails.length > 0 && (
          <Section title={cocktailTitle} sub="눌러서 레시피를 확인해요">
            {d.cocktails.map((c: any) => (
              <Link key={c.slug} href={`/cocktails/${c.slug}`} className="card" style={{ flexDirection: "row", alignItems: "center", gap: 12, padding: 12 }}>
                <Bottle src={null} size={56} label="" />
                <div className="grow stack-sm" style={{ gap: 2 }}>
                  <b style={{ fontSize: 15 }}>{c.name}</b>
                  <span className="tiny" style={{ color: "#666" }}>{c.meta}</span>
                </div>
                <span className="tiny" style={{ fontSize: 20 }}>›</span>
              </Link>
            ))}
          </Section>
        )}
        {d.pair_ingredients.length > 0 && (
          <Section title="같이 사면 좋은 재료" sub="픽업할 때 함께 담을 수 있어요">
            <div className="tiles2">
              {d.pair_ingredients.map((i: any) => (
                <div key={i.name} className="itile"><b style={{ fontSize: 14 }}>{i.name}</b><span className="tiny" style={{ color: "#666" }}>{i.where}</span></div>
              ))}
            </div>
          </Section>
        )}
        {d.similar_raters.length > 0 && (
          <Section title="나와 비슷한 사람들의 평가" sub={`취향 유사도 60% 이상 ${d.similar_raters_count}명 · 평균 ${star(d.similar_raters_avg)}`}>
            {d.similar_raters.map((u: any) => (
              <UserRow key={u.id} u={u} sub={`이 술에 ${star(u.score)}${u.comment ? ` · "${u.comment}"` : ""}`} />
            ))}
          </Section>
        )}
        {d.similar.length > 0 && (
          <Section title="비슷한 술">
            <div className="hscroll" style={{ gridAutoColumns: 104 }}>
              {d.similar.map((s: any) => (
                <ProductCard key={s.slug} d={s} note="" />
              ))}
            </div>
          </Section>
        )}
        <Section title="근처에서 살 수 있는 곳">
          {d.stores.length === 0 && <span className="small">지금 근처 매장에 재고가 없어요.</span>}
          {d.stores.map((s: any) => (
            <Link key={s.id} href={`/reserve/${d.slug}?store=${s.id}`} className="store">
              <div className="stack-sm" style={{ gap: 2 }}><b style={{ fontSize: 15 }}>{s.name}</b><span className="tiny">{s.walk}</span></div>
              <div className="right"><b>{won(s.price)}</b><span className="pill">{s.stock_label}</span></div>
            </Link>
          ))}
        </Section>
        <Legal />
      </main>
      <BottomBar>
        {d.stores.length ? <Link href={`/reserve/${d.slug}`} className="btn">이 술로 예약하기</Link> : <button className="btn" disabled>근처 재고 없음</button>}
      </BottomBar>
    </>
  );
}

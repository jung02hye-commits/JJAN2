"use client";
// 14 칵테일 레시피
import Link from "next/link";
import { Bottle, BottomBar, Legal, Loading, NavBar, Section } from "@/components/ui";
import { useApi } from "@/lib/api";

export default function CocktailPage({ params }: { params: { slug: string } }) {
  const { data: c, error } = useApi(`/cocktails/${params.slug}`);
  if (!c) return (<><NavBar title="칵테일 레시피" /><Loading error={error} /></>);
  return (
    <>
      <NavBar title="칵테일 레시피" />
      <main className="page with-bottom" style={{ gap: 24 }}>
        <Bottle src={c.base.image} style={{ height: 200, width: "100%" }} label="칵테일 사진" />
        <div className="stack-sm">
          <div className="row" style={{ gap: 6 }}>
            <span className="pill dark">{c.difficulty}</span><span className="pill">{c.minutes}분</span><span className="pill">{c.abv_label}</span>
          </div>
          <h1 className="h-lg" style={{ fontSize: 24 }}>{c.name}</h1>
          <span className="sub" style={{ fontSize: 14 }}>{c.description}</span>
        </div>
        <section>
          <h2 className="h-md">재료 (1잔)</h2>
          {c.ingredients.map((i: any) => (
            <div key={i.name} className="ing">
              <span style={{ fontWeight: 500 }}>{i.name}</span>
              <span className="grow small">{i.amount}</span>
              {i.drink_slug ? <Link href={`/drinks/${i.drink_slug}`} className="pill">{i.tag} ›</Link> : <span className="pill">{i.tag}</span>}
            </div>
          ))}
        </section>
        <Section title="만드는 법">
          {c.steps.map((s: string, n: number) => (
            <div key={n} className="step"><span className="num">{n + 1}</span><span>{s}</span></div>
          ))}
        </Section>
        {c.tip && <div className="notice">팁 · {c.tip}</div>}
        {c.others.length > 0 && (
          <Section title={`${c.base.name}로 만드는 다른 칵테일`}>
            {c.others.map((o: any) => (
              <Link key={o.slug} href={`/cocktails/${o.slug}`} className="card" style={{ flexDirection: "row", alignItems: "center", padding: 12 }}>
                <Bottle src={null} size={56} label="" />
                <div className="grow stack-sm" style={{ gap: 2 }}><b style={{ fontSize: 15 }}>{o.name}</b><span className="tiny" style={{ color: "#666" }}>{o.meta}</span></div>
                <span className="tiny" style={{ fontSize: 20 }}>›</span>
              </Link>
            ))}
          </Section>
        )}
        <Legal />
      </main>
      <BottomBar>
        <span className="hint">{c.bundle_label}</span>
        <Link href={`/reserve/${c.base.slug}`} className="btn">{c.base.name} 예약하고 재료 챙기기</Link>
      </BottomBar>
    </>
  );
}

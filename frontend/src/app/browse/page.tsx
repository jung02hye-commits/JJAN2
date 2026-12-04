"use client";
// 09 홈 · 둘러보기 (메인 추천)
import Link from "next/link";
import { useState } from "react";
import { Bottle, HomeHeader, Legal, Loading, ProductCard, ProductRow, Section, TabBar } from "@/components/ui";
import { useApi } from "@/lib/api";

export default function Browse() {
  const { data, error } = useApi("/browse");
  const [themeIdx, setThemeIdx] = useState(0);
  const theme = data?.themes?.[themeIdx];
  return (
    <>
      <HomeHeader tab="browse" />
      {!data ? (
        <Loading error={error} />
      ) : (
        <main className="page with-tab" style={{ paddingTop: 16 }}>
          <Link href="/search" className="search">
            <span aria-hidden>⌕</span> 술 이름, 주종, 매장 검색
          </Link>
          {theme && (
            <Link href={`/themes/${theme.slug}`} className="box" style={{ minHeight: 156, justifyContent: "flex-end", gap: 4 }}>
              <span className="tiny" style={{ color: "#666" }}>
                이번 주 테마 · {themeIdx + 1}/{data.themes.length}
              </span>
              <b style={{ fontSize: 20 }}>{theme.title}</b>
              <span className="small">{theme.subtitle}</span>
            </Link>
          )}
          {data.themes.length > 1 && (
            <div className="row" style={{ marginTop: -18, gap: 6 }}>
              {data.themes.map((t: any, i: number) => (
                <button key={t.slug} aria-label={`테마 ${i + 1}`} onClick={() => setThemeIdx(i)}
                  style={{ width: 8, height: 8, borderRadius: 4, border: 0, padding: 0, background: i === themeIdx ? "#222" : "#ddd" }} />
              ))}
            </div>
          )}
          <div className="row" style={{ gap: 32 }}>
            {data.categories.map((c: any) => (
              <Link key={c.key} href={`/category/${c.key}`} className="stack-sm" style={{ alignItems: "center" }}>
                <Bottle src={c.image} size={56} style={{ borderRadius: 999 }} />
                <span style={{ fontSize: 13, fontWeight: 500 }}>{c.label}</span>
              </Link>
            ))}
          </div>
          <Section title="지금 많이 픽업하는 술" more={{ href: "/category/wine", label: "더보기" }}>
            {data.ranking.map((d: any) => (
              <ProductRow key={d.slug} d={d} rank={d.rank} />
            ))}
          </Section>
          <Section title="오늘 바로 픽업 · 근처 특가" more={{ href: "/map", label: "전체보기" }}>
            <div className="hscroll">
              {data.deals.map((d: any) => (
                <ProductCard key={d.slug} d={d} priceOverride={d.deal_price} />
              ))}
            </div>
          </Section>
          <Legal />
        </main>
      )}
      <TabBar active="home" />
    </>
  );
}

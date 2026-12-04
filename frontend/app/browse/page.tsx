"use client";

// 09 홈 · 둘러보기 (메인 추천)
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { HomeHeader, Icon, ProductGridCard, ProductRow, TabBar, Warning } from "@/components/ui";
import { api, ProductCard, Theme } from "@/lib/api";

type Home = { themes: Theme[]; popular: ProductCard[]; deals: ProductCard[] };

const CATEGORIES = [
  { name: "와인", color: "#B02FC2", img: "/img/bottles/wine_red.png" },
  { name: "위스키", color: "#C55300", img: "/img/bottles/jimbeam.png" },
  { name: "리큐르", color: "#956D51", img: "/img/bottles/kahlua.png" },
];

export default function Browse() {
  const router = useRouter();
  const [home, setHome] = useState<Home | null>(null);
  const [slide, setSlide] = useState(0);
  const [q, setQ] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api<Home>("/home").then(setHome).catch((e) => setError(e.message));
  }, []);
  useEffect(() => {
    if (!home?.themes.length) return;
    const t = setInterval(() => setSlide((s) => (s + 1) % home.themes.length), 4000);
    return () => clearInterval(t);
  }, [home]);

  const theme = home?.themes[slide];

  return (
    <main className="screen">
      <HomeHeader active="browse" />

      <form className="search" style={{ marginTop: 16 }} role="search" onSubmit={(e) => { e.preventDefault(); if (q.trim()) router.push(`/category/전체?q=${encodeURIComponent(q.trim())}`); }}>
        <Icon name="search" size={18} />
        <input type="search" placeholder="술 이름, 주종, 매장 검색" value={q} onChange={(e) => setQ(e.target.value)} aria-label="술 이름, 주종, 매장 검색" />
      </form>

      {error && <p className="error">{error}</p>}
      {theme && (
        <Link href={`/themes/${theme.id}`} className="card" style={{ display: "block", marginTop: 16, minHeight: 150, background: theme.color, color: "#fff" }}>
          <p className="footnote" style={{ opacity: 0.9 }}>이번 주 테마 · {slide + 1}/{home!.themes.length}</p>
          <p className="title2" style={{ marginTop: 6 }}>{theme.title}</p>
          <p className="subhead" style={{ marginTop: 4, opacity: 0.95 }}>{theme.subtitle}</p>
        </Link>
      )}

      <div className="grid" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))", marginTop: 16 }}>
        {CATEGORIES.map((c) => (
          <Link key={c.name} href={`/category/${c.name}`} className="card" style={{ padding: 14, textAlign: "center" }}>
            <span aria-hidden="true" style={{ display: "flex", justifyContent: "center", width: 56, height: 56, borderRadius: 28, background: `${c.color}24`, margin: "0 auto 8px", overflow: "hidden" }}><img src={c.img} alt="" style={{ height: 52, marginTop: 4 }} /></span>
            <span className="headline">{c.name}</span>
          </Link>
        ))}
      </div>

      <div className="section-head"><h2 className="title3">지금 많이 픽업하는 술</h2><Link href="/category/전체">더보기</Link></div>
      <div className="group">{home?.popular.map((p, i) => <ProductRow key={p.id} p={p} rank={i + 1} />)}</div>

      <div className="section-head"><h2 className="title3">오늘 바로 픽업 · 근처 특가</h2><Link href="/category/전체?available=1">전체보기</Link></div>
      <div className="hscroll">
        {home?.deals.map((p) => <div key={p.id} style={{ width: 150 }}><ProductGridCard p={p} /></div>)}
      </div>

      <Warning />
      <TabBar />
    </main>
  );
}

"use client";
// 검색 (둘러보기 검색창)
import Link from "next/link";
import { useEffect, useState } from "react";
import { NavBar, ProductCard, TabBar } from "@/components/ui";
import { api } from "@/lib/api";

export default function Search() {
  const [q, setQ] = useState("");
  const [data, setData] = useState<any>(null);
  useEffect(() => {
    const t = setTimeout(() => api(`/search?q=${encodeURIComponent(q)}`).then(setData).catch(() => setData(null)), 200);
    return () => clearTimeout(t);
  }, [q]);
  return (
    <>
      <NavBar title="검색" />
      <main className="page with-tab" style={{ gap: 16 }}>
        <label className="search">
          <span aria-hidden>⌕</span>
          <input autoFocus placeholder="술 이름, 주종, 칵테일 검색" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        {data?.cocktails?.length > 0 && (
          <div className="chips">
            {data.cocktails.map((c: any) => <Link key={c.slug} href={`/cocktails/${c.slug}`} className="chip">{c.name} 레시피</Link>)}
          </div>
        )}
        {data && <span className="small">{q ? `'${q}' 검색 결과 ${data.items.length}개` : `전체 ${data.items.length}개`}</span>}
        <div className="grid2">{data?.items.map((d: any) => <ProductCard key={d.slug} d={d} />)}</div>
      </main>
      <TabBar active="home" />
    </>
  );
}

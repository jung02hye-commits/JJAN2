"use client";

// 10 카테고리 · 상품 목록 / 12 리큐르 (칵테일로 고르기) / 15 위스키 (마시는 방법으로 고르기)
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Chip, NavBar, ProductGridCard, TabBar, Warning } from "@/components/ui";
import { api, ProductCard } from "@/lib/api";

type Meta = { subcategories: string[]; methods?: string[]; cocktails?: { id: number; name: string }[] };

const SORTS = [
  { v: "recommended", l: "추천순" },
  { v: "price_asc", l: "낮은 가격순" },
  { v: "price_desc", l: "높은 가격순" },
];
const BUDGETS = ["~1만", "1~2만", "2~3만", "3~5만", "5만 이상"];
const METHOD_TITLE: Record<string, string> = { 하이볼: "하이볼로 마시기 좋은", 온더락: "온더락으로 마시기 좋은", 니트: "니트로 마시기 좋은", 선물용: "선물하기 좋은" };

function CategoryList() {
  const name = decodeURIComponent(useParams<{ name: string }>().name);
  const sp = useSearchParams();
  const q = sp.get("q") ?? "";
  const all = name === "전체";

  const [meta, setMeta] = useState<Meta | null>(null);
  const [sub, setSub] = useState<string | null>(null);
  const [method, setMethod] = useState<string | null>(name === "위스키" ? "하이볼" : null);
  const [available, setAvailable] = useState(sp.get("available") === "1");
  const [sort, setSort] = useState("recommended");
  const [budget, setBudget] = useState("");
  const [items, setItems] = useState<ProductCard[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!all) api<Meta>(`/categories/${encodeURIComponent(name)}`).then(setMeta).catch(() => {});
  }, [name, all]);

  useEffect(() => {
    const p = new URLSearchParams({ sort });
    if (!all) p.set("category", name);
    if (q) p.set("q", q);
    if (sub) p.set("sub", sub);
    if (method) p.set("method", method);
    if (budget) p.set("budget", budget);
    if (available) p.set("available", "true");
    api<ProductCard[]>(`/products?${p}`).then((r) => { setItems(r); setError(""); }).catch((e) => setError(e.message));
  }, [name, all, q, sub, method, budget, available, sort]);

  const title = q ? `“${q}” 검색 결과` : name;
  const countLabel = method
    ? `${METHOD_TITLE[method] ?? ""} ${name} ${items?.length ?? 0}개`
    : `${available ? "지금 픽업 가능한" : ""} ${all ? "술" : name} ${items?.length ?? 0}개`;

  return (
    <main className="screen">
      <NavBar title={title} />

      {name === "리큐르" && meta?.cocktails && (
        <section className="card" style={{ marginTop: 8 }}>
          <h2 className="title3">만들고 싶은 칵테일로 찾기</h2>
          <p className="footnote muted" style={{ margin: "4px 0 12px" }}>고르면 필요한 리큐르와 재료를 한 번에 보여줘요</p>
          <div className="chips">
            {meta.cocktails.map((c) => (
              <Link key={c.id} href={`/cocktails/${c.id}`} className="chip" style={{ display: "inline-flex", alignItems: "center" }}>{c.name}</Link>
            ))}
          </div>
        </section>
      )}

      {name === "위스키" && meta?.methods && (
        <section className="card" style={{ marginTop: 8 }}>
          <h2 className="title3">어떻게 마실 거예요?</h2>
          <p className="footnote muted" style={{ margin: "4px 0 12px" }}>마시는 방법에 맞는 위스키만 보여줘요</p>
          <div className="chips">
            {meta.methods.map((m) => <Chip key={m} label={m} on={method === m} onClick={() => setMethod(method === m ? null : m)} />)}
          </div>
        </section>
      )}

      {name !== "리큐르" && name !== "위스키" && meta && meta.subcategories.length > 0 && (
        <div className="chips scroll" style={{ marginTop: 8 }}>
          <Chip label="전체" on={sub === null} onClick={() => setSub(null)} />
          {meta.subcategories.map((s) => <Chip key={s} label={s} on={sub === s} onClick={() => setSub(s)} />)}
        </div>
      )}

      <div className="chips scroll" style={{ marginTop: 12 }}>
        <label className="chip outline" style={{ display: "inline-flex", alignItems: "center" }}>
          <select aria-label="가격대" value={budget} onChange={(e) => setBudget(e.target.value)} style={{ border: 0, background: "transparent", fontSize: 15 }}>
            <option value="">가격대 ▾</option>
            {BUDGETS.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </label>
        <Chip outline label="픽업 가능만" on={available} onClick={() => setAvailable(!available)} />
        <label className="chip outline" style={{ display: "inline-flex", alignItems: "center" }}>
          <select aria-label="정렬" value={sort} onChange={(e) => setSort(e.target.value)} style={{ border: 0, background: "transparent", fontSize: 15 }}>
            {SORTS.map((s) => <option key={s.v} value={s.v}>{s.l} ▾</option>)}
          </select>
        </label>
      </div>

      <p className="headline" style={{ margin: "20px 4px 12px" }}>{countLabel.trim()}</p>
      {error && <p className="error">{error}</p>}
      {items && items.length === 0 && <p className="body muted empty">조건에 맞는 술이 없어요.</p>}
      <div className="grid">
        {items?.map((p) => (
          <ProductGridCard key={p.id} p={p} foot={name === "리큐르" && p.cocktail_count ? `칵테일 ${p.cocktail_count}종 만들 수 있어요` : name === "위스키" ? p.summary : undefined} />
        ))}
      </div>
      <Warning />
      <TabBar />
    </main>
  );
}

export default function Page() {
  return <Suspense><CategoryList /></Suspense>;
}

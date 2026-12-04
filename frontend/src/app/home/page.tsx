"use client";
// 02 홈 · 맞춤 추천 (상황 고르기)
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BottomBar, HomeHeader, Loading, TabBar } from "@/components/ui";
import { post, useApi } from "@/lib/api";

type Sel = { who?: string; occasion?: string; foods: string[]; budget?: string; tastes: string[] };
const MULTI = new Set(["foods", "tastes"]);

function selToQuery(sel: Sel) {
  const q = new URLSearchParams();
  if (sel.who) q.set("who", sel.who);
  if (sel.occasion) q.set("occasion", sel.occasion);
  if (sel.budget) q.set("budget", sel.budget);
  sel.foods.forEach((f) => q.append("foods", f));
  sel.tastes.forEach((t) => q.append("tastes", t));
  return q.toString();
}

export default function Home() {
  const router = useRouter();
  const { data, error } = useApi("/options");
  const [sel, setSel] = useState<Sel | null>(null);
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    if (!data || sel) return;
    const q = new URLSearchParams(window.location.search);
    if (q.toString()) {
      setSel({ who: q.get("who") || undefined, occasion: q.get("occasion") || undefined, budget: q.get("budget") || undefined, foods: q.getAll("foods"), tastes: q.getAll("tastes") });
    } else {
      setSel({ ...data.defaults });
    }
  }, [data, sel]);

  useEffect(() => {
    if (!sel) return;
    const t = setTimeout(() => post("/recommend", sel).then((r) => setCount(r.count)).catch(() => setCount(null)), 250);
    return () => clearTimeout(t);
  }, [sel]);

  const toggle = (key: string, value: string, limit: number) => {
    setSel((s) => {
      if (!s) return s;
      if (MULTI.has(key)) {
        const cur: string[] = (s as any)[key];
        if (cur.includes(value)) return { ...s, [key]: cur.filter((v) => v !== value) };
        const next = [...cur, value];
        return { ...s, [key]: next.length > limit ? next.slice(next.length - limit) : next };
      }
      return { ...s, [key]: (s as any)[key] === value ? undefined : value };
    });
  };
  const isOn = (key: string, v: string) => (MULTI.has(key) ? ((sel as any)?.[key] || []).includes(v) : (sel as any)?.[key] === v);

  return (
    <>
      <HomeHeader tab="reco" />
      {!data || !sel ? (
        <Loading error={error} />
      ) : (
        <main className="page with-tab with-bottom" style={{ paddingTop: 16 }}>
          <div className="stack-sm">
            <h1 className="h-xl">어떤 자리에 가져가요?</h1>
            <p className="sub">원하는 것만 골라도 돼요. 건너뛰어도 괜찮아요.</p>
          </div>
          {Object.entries<any>(data.options).map(([key, o]) => (
            <section key={key} className="stack">
              <div className="row" style={{ gap: 8 }}>
                <h2 className="h-md">{o.label}</h2>
                <span className="tiny">{o.limit === 1 ? "1개" : `최대 ${o.limit}개`}</span>
              </div>
              <div className="chips">
                {o.items.map((v: string) => (
                  <button key={v} className={`chip ${isOn(key, v) ? "on" : ""}`} onClick={() => toggle(key, v, o.limit)}>{v}</button>
                ))}
              </div>
            </section>
          ))}
          <Link href="/themes/year-end-sparkling" className="box" style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <div className="ph" style={{ width: 56, height: 56 }}><img src="/images/bottles/wine_sparkling.png" alt="" /></div>
            <div className="stack-sm" style={{ gap: 2 }}>
              <span className="tiny" style={{ color: "#666" }}>이번 주 테마</span>
              <b>연말 홈파티 스파클링 모음</b>
            </div>
          </Link>
          <BottomBar aboveTab>
            <span className="hint">{count == null ? "조건을 고르는 중..." : `조건에 맞는 술 ${count}개`}</span>
            <button className="btn" disabled={count === 0} onClick={() => router.push(`/recommend?${selToQuery(sel)}`)}>3병 추천 받기</button>
          </BottomBar>
        </main>
      )}
      <TabBar active="home" />
    </>
  );
}

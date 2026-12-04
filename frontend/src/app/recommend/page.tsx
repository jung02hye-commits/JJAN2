"use client";
// 03 추천 결과 3병
import Link from "next/link";
import { useEffect, useState } from "react";
import { Bottle, Legal, Loading, NavBar, TabBar } from "@/components/ui";
import { post, won } from "@/lib/api";

export default function Recommend() {
  const [query, setQuery] = useState<string | null>(null);
  const [offset, setOffset] = useState(0);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => setQuery(window.location.search.replace(/^\?/, "")), []);

  useEffect(() => {
    if (query === null) return;
    const q = new URLSearchParams(query);
    const body = { who: q.get("who"), occasion: q.get("occasion"), budget: q.get("budget"), foods: q.getAll("foods"), tastes: q.getAll("tastes"), offset };
    setData(null);
    post("/recommend", body).then(setData).catch((e) => setError(e.message));
  }, [query, offset]);

  return (
    <>
      <NavBar title="추천 결과" />
      {!data ? (
        <Loading error={error} />
      ) : (
        <main className="page with-tab" style={{ gap: 16 }}>
          <h1 className="h-lg">{data.items.length ? `이 ${data.items.length}병이면 실패 없어요` : "조건에 맞는 술이 없어요"}</h1>
          <div className="stack-sm">
            <div className="chips">
              {data.chips.map((c: string) => (
                <span key={c} className="pill">{c}</span>
              ))}
            </div>
            <Link href={`/home?${query}`} className="muted-link">조건 바꾸기</Link>
          </div>
          <div className="carousel">
            {data.items.map((d: any) => (
              <Link key={d.slug} href={`/drinks/${d.slug}`} className="reco">
                <span className="pill" style={{ alignSelf: "flex-start" }}>{d.role}</span>
                <Bottle src={d.image} />
                <b style={{ fontSize: 18 }}>{d.name}</b>
                <div className="reason">{d.why}</div>
                <span className="small">{d.meta} · {won(d.price)}</span>
                <div className="between" style={{ alignItems: "center" }}>
                  <span style={{ fontWeight: 500, fontSize: 14 }}>상세 보기 →</span>
                  <span className="tiny">{d.note}</span>
                </div>
              </Link>
            ))}
          </div>
          {data.pages > 1 && (
            <button className="muted-link" style={{ alignSelf: "flex-start", fontSize: 15, color: "#222" }} onClick={() => setOffset((o) => (o + 1) % data.pages)}>
              다른 3병 보기 → <span className="tiny">({offset + 1}/{data.pages})</span>
            </button>
          )}
          <Legal />
        </main>
      )}
      <TabBar active="home" />
    </>
  );
}

"use client";

// 03 추천 결과 3병
import Link from "next/link";
import { useEffect, useState } from "react";
import { NavBar, Photo, TabBar, Warning } from "@/components/ui";
import { api, meta, ProductCard, won } from "@/lib/api";
import { loadAnswers, summary, toBody } from "@/lib/reco";

type Pick = { slot: string; reason: string; product: ProductCard };

export default function Recommend() {
  const [picks, setPicks] = useState<Pick[] | null>(null);
  const [seen, setSeen] = useState<number[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [error, setError] = useState("");

  async function load(exclude: number[]) {
    setError("");
    try {
      const r = await api<{ picks: Pick[] }>("/recommend", { method: "POST", body: JSON.stringify(toBody(loadAnswers(), exclude)) });
      setPicks(r.picks);
      setSeen([...exclude, ...r.picks.map((p) => p.product.id)]);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  useEffect(() => {
    setTags(summary(loadAnswers()));
    load([]);
  }, []);

  return (
    <main className="screen">
      <NavBar title="추천 결과" />
      <h1 className="title1" style={{ marginTop: 8 }}>이 3병이면 실패 없어요</h1>
      <div className="hstack" style={{ flexWrap: "wrap", marginTop: 12 }}>
        {tags.length ? tags.map((t) => <span key={t} className="badge gray">{t}</span>) : <span className="footnote muted">조건 없이 인기순으로 골랐어요</span>}
        <Link href="/home" className="link-btn">조건 바꾸기</Link>
      </div>

      {error && <p className="error">{error}</p>}
      <div className="hscroll" style={{ marginTop: 20 }} aria-label="추천 술 (가로로 넘겨 보세요)">
        {picks?.map((pk) => (
          <Link key={pk.product.id} href={`/products/${pk.product.id}?slot=${encodeURIComponent(pk.slot)}`} className="card reco">
            <Photo color={pk.product.color} src={pk.product.image} label={pk.product.name} height={220}><span className="badge light">{pk.slot}</span></Photo>
            <span className="title3">{pk.product.name}</span>
            <span className="subhead">{pk.reason}</span>
            <span className="footnote muted">{[pk.product.category, pk.product.abv ? `${pk.product.abv}%` : "", won(pk.product.min_price)].filter(Boolean).join(" · ")}</span>
          </Link>
        ))}
      </div>
      {picks && picks.length === 0 && <p className="body muted empty">조건에 맞는 술이 없어요. 조건을 줄여 보세요.</p>}

      <button className="btn btn-tinted btn-block" style={{ marginTop: 20 }} onClick={() => load(seen)}>다른 3병 보기 →</button>
      <Warning />
      <TabBar />
    </main>
  );
}

"use client";

// 평가하기 — 마셔 본 술에 별점을 남겨 취향 일치도를 계산 (왓챠피디아 '평가하기' 레퍼런스)
import Link from "next/link";
import { useEffect, useState } from "react";
import { StarInput } from "@/components/Stars";
import { Chip, NavBar, TabBar, Thumb } from "@/components/ui";
import { api, deviceId, meta, rate, RatedProduct } from "@/lib/api";

const FILTERS = ["전체", "와인", "위스키", "리큐르", "칵테일", "과실주"];

export default function RatePage() {
  const [items, setItems] = useState<RatedProduct[] | null>(null);
  const [filter, setFilter] = useState("전체");
  const [count, setCount] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    api<RatedProduct[]>(`/rate/items?device_id=${deviceId()}`)
      .then((r) => { setItems(r); setCount(r.filter((x) => x.my_score != null).length); })
      .catch((e) => setError(e.message));
  }, []);

  async function set(id: number, score: number | null) {
    setItems((prev) => prev?.map((x) => (x.product.id === id ? { ...x, my_score: score } : x)) ?? null);
    try {
      const me = await rate(id, score);
      setCount(me.rating_count);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const shown = items?.filter((x) => filter === "전체" || x.product.category === filter) ?? [];

  return (
    <main className="screen">
      <NavBar title="평가하기" />
      <div className="card" style={{ marginTop: 4 }}>
        <p className="title3">마셔 본 술에 별점을 남겨 주세요</p>
        <p className="subhead muted" style={{ marginTop: 4 }}>
          {count >= 5 ? `${count}개 평가했어요. 취향이 비슷한 사람을 찾았어요!` : `5개 이상 평가하면 나와 취향이 비슷한 사람을 찾아 드려요 · 지금 ${count}개`}
        </p>
        {count >= 5 && <Link href="/my" className="link-btn" style={{ paddingLeft: 0 }}>취향 비슷한 사람 보기 →</Link>}
      </div>

      <div className="chips scroll" style={{ marginTop: 16 }}>
        {FILTERS.map((f) => <Chip key={f} label={f} on={filter === f} onClick={() => setFilter(f)} />)}
      </div>
      {error && <p className="error">{error}</p>}

      <div className="group" style={{ marginTop: 16 }}>
        {shown.map((x) => (
          <div key={x.product.id} className="row" style={{ alignItems: "flex-start" }}>
            <Link href={`/products/${x.product.id}`}><Thumb p={x.product} size={64} /></Link>
            <div className="row-main" style={{ gap: 6 }}>
              <Link href={`/products/${x.product.id}`} className="headline ellipsis">{x.product.name}</Link>
              <span className="footnote muted">{meta(x.product)}</span>
              <StarInput value={x.my_score} onChange={(v) => set(x.product.id, v)} size={28} label={`${x.product.name} 별점`} />
            </div>
          </div>
        ))}
      </div>
      <TabBar />
    </main>
  );
}

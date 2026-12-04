"use client";
// 10 와인 / 12 리큐르 / 15 위스키 목록
import Link from "next/link";
import { useState } from "react";
import { Loading, NavBar, ProductCard, TabBar } from "@/components/ui";
import { useApi } from "@/lib/api";

const SORTS = [
  { key: "recommend", label: "추천순" },
  { key: "price_asc", label: "낮은 가격순" },
  { key: "price_desc", label: "높은 가격순" },
  { key: "rating", label: "별점순" },
];

export default function Category({ params }: { params: { cat: string } }) {
  const [chip, setChip] = useState("전체");
  const [sort, setSort] = useState(0);
  const [pickupOnly, setPickupOnly] = useState(false);
  const path = `/categories/${params.cat}?chip=${encodeURIComponent(chip)}&sort=${SORTS[sort].key}&pickup_only=${pickupOnly}`;
  const { data, error } = useApi(path);

  return (
    <>
      <NavBar title={data?.label ?? ""} />
      {!data ? (
        <Loading error={error} />
      ) : (
        <main className="page with-tab" style={{ gap: 16 }}>
          {params.cat === "liqueur" && (
            <div className="box">
              <div className="stack-sm" style={{ gap: 2 }}>
                <b style={{ fontSize: 17 }}>만들고 싶은 칵테일로 찾기</b>
                <span className="small">고르면 필요한 리큐르와 재료를 한 번에 보여줘요</span>
              </div>
              <div className="chips scroll">
                {data.cocktails.map((c: any) => (
                  <Link key={c.slug} href={`/cocktails/${c.slug}`} className="chip white">{c.name}</Link>
                ))}
              </div>
            </div>
          )}
          {params.cat === "whisky" ? (
            <div className="box">
              <div className="stack-sm" style={{ gap: 2 }}>
                <b style={{ fontSize: 17 }}>어떻게 마실 거예요?</b>
                <span className="small">마시는 방법에 맞는 위스키만 보여줘요</span>
              </div>
              <div className="chips">
                {data.chips.map((c: string) => (
                  <button key={c} className={`chip ${chip === c ? "on" : "white"}`} onClick={() => setChip(c)}>{c}</button>
                ))}
              </div>
            </div>
          ) : (
            <div className="chips scroll">
              {data.chips.map((c: string) => (
                <button key={c} className={`chip ${chip === c ? "on" : ""}`} onClick={() => setChip(c)}>{c}</button>
              ))}
            </div>
          )}
          <div className="row" style={{ gap: 8 }}>
            <button className="outline-pill" onClick={() => setSort((s) => (s + 1) % SORTS.length)}>{SORTS[sort].label} ▾</button>
            <button className={`outline-pill ${pickupOnly ? "on" : ""}`} onClick={() => setPickupOnly((v) => !v)}>픽업 가능만</button>
          </div>
          <span className="small" style={{ fontWeight: 500 }}>{data.heading}</span>
          <div className="grid2">
            {data.items.map((d: any) => (
              <ProductCard key={d.slug} d={d} />
            ))}
          </div>
        </main>
      )}
      <TabBar active="home" />
    </>
  );
}

"use client";

import { useMemo, useState } from "react";
import p from "@/app/pages.module.css";
import { Chip, Chips, LoadState, ProductCard } from "@/components/ui";
import { useApi } from "@/lib/hooks";
import type { ProductBrief } from "@/lib/types";

type Result = { items: ProductBrief[]; count: number; subtypes: string[] };

const PRICES = ["~1만", "1~2만", "2~3만", "3~5만", "5만 이상"];
const SORTS = [
  { v: "recommended", label: "추천순" },
  { v: "price_asc", label: "낮은 가격순" },
  { v: "price_desc", label: "높은 가격순" },
];

/** 10 카테고리 · 상품 목록 (also reused by 검색) */
export default function ProductList({
  category,
  q,
  initialPickupOnly = true,
  enabled = true,
}: {
  category?: string;
  q?: string;
  initialPickupOnly?: boolean;
  enabled?: boolean;
}) {
  const [subtype, setSubtype] = useState<string | null>(null);
  const [price, setPrice] = useState("");
  const [pickupOnly, setPickupOnly] = useState(initialPickupOnly);
  const [sort, setSort] = useState("recommended");

  const path = useMemo(() => {
    const s = new URLSearchParams({ sort, pickup_only: String(pickupOnly) });
    if (category) s.set("category", category);
    if (subtype) s.set("subtype", subtype);
    if (price) s.set("price", price);
    if (q) s.set("q", q);
    return `/products?${s}`;
  }, [category, subtype, price, pickupOnly, sort, q]);

  const { data, error, reload } = useApi<Result>(enabled ? path : null);
  const { data: all } = useApi<Result>(enabled && category ? `/products?category=${encodeURIComponent(category)}` : null);
  const subtypes = all?.subtypes ?? [];
  const label = category ?? "술";

  return (
    <>
      {category && subtypes.length > 0 && (
        <Chips scroll>
          <Chip label="전체" selected={!subtype} onClick={() => setSubtype(null)} />
          {subtypes.map((st) => (
            <Chip key={st} label={st} selected={subtype === st} onClick={() => setSubtype(st)} />
          ))}
        </Chips>
      )}

      <div className={p.filters}>
        <label className={`${p.filterPill} ${price ? p.filterPillOn : ""}`}>
          {price || "가격대"} ▾
          <select value={price} onChange={(e) => setPrice(e.target.value)} aria-label="가격대">
            <option value="">전체</option>
            {PRICES.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className={`${p.filterPill} ${pickupOnly ? p.filterPillOn : ""}`}
          aria-pressed={pickupOnly}
          onClick={() => setPickupOnly(!pickupOnly)}
        >
          픽업 가능만
        </button>
        <label className={p.filterPill}>
          {SORTS.find((x) => x.v === sort)?.label} ▾
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="정렬">
            {SORTS.map((x) => (
              <option key={x.v} value={x.v}>
                {x.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {!data ? (
        <LoadState error={error} onRetry={reload} />
      ) : (
        <>
          <p className={p.meta13} style={{ fontWeight: 500 }}>
            {pickupOnly ? `지금 픽업 가능한 ${label} ${data.count}개` : `${label} ${data.count}개`}
          </p>
          {data.items.length === 0 ? (
            <p className={p.empty}>조건에 맞는 술이 없어요.</p>
          ) : (
            <div className={p.grid}>
              {data.items.map((prod) => (
                <ProductCard key={prod.id} p={prod} fluid />
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}

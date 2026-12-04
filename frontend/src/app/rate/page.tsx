"use client";

import Link from "next/link";
import { useState } from "react";
import { Chip, Chips, Content, Footer, LoadState, NavBar, ProductImage, StarInput, TabBar, Toast } from "@/components/ui";
import { api } from "@/lib/api";
import { useApi, useRequireUser, useToast } from "@/lib/hooks";
import type { RatedProduct, UserSummary } from "@/lib/types";
import p from "../pages.module.css";

type Items = { categories: string[]; rated_count: number; items: RatedProduct[] };

/** 평가하기 — 마셔 본 술에 별점을 남겨 취향 일치도를 계산해요 (왓챠피디아 '평가하기' 레퍼런스) */
export default function RatePage() {
  const ready = useRequireUser();
  const [category, setCategory] = useState<string | null>(null);
  const path = `/ratings/items${category ? `?category=${encodeURIComponent(category)}` : ""}`;
  const { data, error, reload, setData } = useApi<Items>(ready ? path : null);
  const [count, setCount] = useState<number | null>(null);
  const [toast, setToast] = useToast();
  const rated = count ?? data?.rated_count ?? 0;

  async function rate(id: number, score: number | null) {
    if (data) setData({ ...data, items: data.items.map((it) => (it.id === id ? { ...it, my_score: score } : it)) });
    try {
      const me = await api<UserSummary>("/ratings", { method: "PUT", json: { product_id: id, score } });
      setCount(me.rating_count);
    } catch (e) {
      setToast(e instanceof Error ? e.message : "저장하지 못했어요.");
      reload();
    }
  }

  return (
    <>
      <NavBar title="평가하기" backHref="/my" />
      <Content gap={16}>
        <div className={p.titleBlock}>
          <h1 className={p.h22}>마셔 본 술에 별점을 남겨 주세요</h1>
          <p className={p.sub15}>
            {rated >= 5 ? `${rated}개 평가했어요. 취향이 비슷한 사람을 찾았어요!` : `5개 이상 평가하면 나와 취향이 비슷한 사람을 찾아 드려요 · 지금 ${rated}개`}
          </p>
          {rated >= 5 && (
            <Link href="/my" className={p.underline}>
              취향 비슷한 사람 보기
            </Link>
          )}
        </div>

        <Chips scroll>
          <Chip label="전체" selected={!category} onClick={() => setCategory(null)} />
          {data?.categories.map((c) => (
            <Chip key={c} label={c} selected={category === c} onClick={() => setCategory(c)} />
          ))}
        </Chips>

        {!data ? (
          <LoadState error={error} onRetry={reload} />
        ) : (
          <div className={p.rateList}>
            {data.items.map((it) => (
              <div key={it.id} className={p.rateItem}>
                <Link href={`/products/${it.id}`}>
                  <ProductImage src={it.image} alt={it.name} width={64} height={64} label="" />
                </Link>
                <div className={p.rateItemBody}>
                  <Link href={`/products/${it.id}`} className={p.name16}>
                    {it.name}
                  </Link>
                  <span className={p.meta13}>
                    {it.category} · {it.subtype} · {it.abv}%
                  </span>
                  <StarInput value={it.my_score} onChange={(v) => rate(it.id, v)} size={26} label={`${it.name} 별점`} />
                </div>
              </div>
            ))}
          </div>
        )}
      </Content>
      <Footer>
        <TabBar active="my" />
      </Footer>
      <Toast message={toast} />
    </>
  );
}

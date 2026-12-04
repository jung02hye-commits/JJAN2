"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import {
  Badge,
  BottomBar,
  Button,
  Content,
  Footer,
  LoadState,
  Avatar,
  NavBar,
  ProductImage,
  SectionTitle,
  StarDisplay,
  StarInput,
  StoreRow,
  Toast,
  Warning,
  scoreText,
} from "@/components/ui";
import { api } from "@/lib/api";
import { useApi, useToast } from "@/lib/hooks";
import type { ProductDetail, ProductRatings } from "@/lib/types";
import p from "../../pages.module.css";

function DetailScreen() {
  const { id } = useParams<{ id: string }>();
  const role = useSearchParams().get("role");
  const router = useRouter();
  const { data, error, reload } = useApi<ProductDetail>(`/products/${id}`);
  const [tip, setTip] = useState<string | null>("body");
  const { data: ratings, setData: setRatings, reload: reloadRatings } = useApi<ProductRatings>(`/products/${id}/ratings`);
  const [toast, setToast] = useToast();

  async function rate(v: number | null) {
    if (ratings) setRatings({ ...ratings, my_score: v });
    try {
      await api("/ratings", { method: "PUT", json: { product_id: Number(id), score: v } });
      setToast(v == null ? "평가를 지웠어요." : `${v.toFixed(1)}점으로 평가했어요.`);
      reloadRatings();
    } catch (e) {
      setToast(e instanceof Error ? e.message : "저장하지 못했어요.");
    }
  }

  if (!data) {
    return (
      <>
        <NavBar title="술 상세" />
        <LoadState error={error} onRetry={reload} />
      </>
    );
  }

  const inStock = data.stores.some((s) => s.stock > 0);
  const tipText = data.taste.find((t) => t.key === tip)?.tip;

  return (
    <>
      <NavBar title="술 상세" />
      <Content gap={24}>
        <ProductImage src={data.image} alt={data.name} height={220} />

        <div className={p.titleGroup}>
          {role && <Badge dark>{role}</Badge>}
          <h1 className={p.h22}>{data.name}</h1>
          <p className={p.meta13}>
            {data.category} · {data.subtype} · {data.abv}% · {data.volume}
          </p>
        </div>

        <div className={p.whyBox}>
          <p className={p.whyLabel}>왜 이 술이에요?</p>
          <p className={p.body15}>{data.reason}</p>
        </div>

        <section className={p.rateBox}>
          <div className={p.rateHead}>
            <span className={p.col2}>
              <span className={p.label15}>{ratings?.my_score != null ? "내 평가" : "마셔 봤다면 별점을 남겨 주세요"}</span>
              <span className={p.meta13}>
                {ratings?.avg != null ? `평균 ★${scoreText(ratings.avg)} · ${ratings.count}명 평가` : "아직 평가가 없어요"}
              </span>
            </span>
            {ratings?.my_score != null && <span className={p.rateMine}>{scoreText(ratings.my_score)}</span>}
          </div>
          <StarInput value={ratings?.my_score ?? null} onChange={rate} label="내 별점" />
          {ratings && ratings.taste_mates.length > 0 && (
            <div className={p.mates}>
              <span className={p.meta13}>나와 취향 비슷한 사람들의 평가</span>
              {ratings.taste_mates.map((m) => (
                <Link key={m.user_id} href={`/people/${m.user_id}`} className={p.mateRow}>
                  <Avatar name={m.nickname} size={28} />
                  <span className={p.mateName}>
                    {m.nickname} <b>{m.match}%</b>
                  </span>
                  <StarDisplay value={m.score} size={13} />
                  <span className={p.mateScore}>{scoreText(m.score)}</span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className={p.section}>
          <SectionTitle>맛 지표</SectionTitle>
          {data.taste.map((t) => (
            <div key={t.key} className={p.tasteRow}>
              {t.tip ? (
                <button
                  type="button"
                  className={`${p.tasteLabel} ${p.tasteTipBtn}`}
                  onClick={() => setTip(tip === t.key ? null : t.key)}
                  aria-expanded={tip === t.key}
                >
                  {t.label}
                </button>
              ) : (
                <span className={p.tasteLabel}>{t.label}</span>
              )}
              <span className={p.bars} role="img" aria-label={`${t.label} 5점 중 ${t.value}점`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <span key={n} className={`${p.bar} ${n <= t.value ? p.barOn : ""}`} />
                ))}
              </span>
              <span className={p.tasteText}>{t.text}</span>
            </div>
          ))}
          {tipText && <p className={p.tooltip}>{tipText}</p>}
        </section>

        <section className={p.section}>
          <SectionTitle>이렇게 마셔요</SectionTitle>
          <div className={p.serveGrid}>
            {[
              ["온도", data.serving.temp],
              ["잔", data.serving.glass],
              ["음식", data.serving.food],
            ].map(([k, v]) => (
              <div key={k} className={p.serveCell}>
                <span className={p.serveLabel}>{k}</span>
                <span className={p.serveValue}>{v}</span>
              </div>
            ))}
          </div>
        </section>

        <section className={p.section}>
          <SectionTitle>비슷한 술</SectionTitle>
          <div className={p.similarGrid}>
            {data.similar.map((s) => (
              <Link key={s.id} href={`/products/${s.id}`} className={p.similarItem}>
                <ProductImage src={s.image} alt="" height={90} label="" />
                {s.name}
              </Link>
            ))}
          </div>
        </section>

        <section className={p.sectionTight}>
          <SectionTitle>근처에서 살 수 있는 곳</SectionTitle>
          {data.stores.length === 0 && <p className={p.meta13}>근처 매장에 재고가 없어요.</p>}
          {data.stores.map((s) => (
            <StoreRow
              key={s.store_id}
              offer={s}
              disableSoldOut
              onClick={() => router.push(`/products/${data.id}/reserve?store=${s.store_id}`)}
            />
          ))}
        </section>

        <Warning />
      </Content>
      <Footer>
        <BottomBar>
          <Button disabled={!inStock} onClick={() => router.push(`/products/${data.id}/reserve`)}>
            {inStock ? "이 술로 예약하기" : "근처 재고 없음"}
          </Button>
        </BottomBar>
      </Footer>
      <Toast message={toast} />
    </>
  );
}

export default function Page() {
  return (
    <Suspense>
      <DetailScreen />
    </Suspense>
  );
}

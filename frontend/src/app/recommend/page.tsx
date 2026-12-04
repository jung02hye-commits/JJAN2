"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Badge, Content, Footer, LoadState, NavBar, RecoCard, TabBar, Warning } from "@/components/ui";
import { api } from "@/lib/api";
import { useLikes, useRequireUser } from "@/lib/hooks";
import { fromQuery, ORDER, toPayload, toQuery } from "@/lib/selection";
import type { RecoItem } from "@/lib/types";
import p from "../pages.module.css";

type Reco = { items: RecoItem[]; has_more: boolean };

function RecommendScreen() {
  const ready = useRequireUser();
  const params = useSearchParams();
  const sel = fromQuery(new URLSearchParams(params.toString()));
  const query = toQuery(sel);
  const tags = ORDER.flatMap((k) => sel[k] ?? []);

  const [reco, setReco] = useState<Reco | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [seen, setSeen] = useState<number[]>([]);
  const [active, setActive] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const { likes, toggle } = useLikes();

  async function load(exclude: number[]) {
    setError(null);
    try {
      const r = await api<Reco>("/recommendations", { method: "POST", json: { ...toPayload(sel), exclude } });
      if (r.items.length === 0 && exclude.length) {
        // 한 바퀴 다 봤으면 처음부터 다시
        return load([]);
      }
      setReco(r);
      setSeen(exclude);
      setActive(0);
      trackRef.current?.scrollTo({ left: 0, behavior: "smooth" });
    } catch (e) {
      setError(e instanceof Error ? e.message : "문제가 생겼어요.");
    }
  }

  useEffect(() => {
    if (ready) load([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, query]);

  function onScroll() {
    const el = trackRef.current;
    if (!el) return;
    const card = 280 + 12;
    setActive(Math.min((reco?.items.length ?? 1) - 1, Math.round(el.scrollLeft / card)));
  }

  return (
    <>
      <NavBar title="추천 결과" backHref={`/?${query}`} />
      {!reco ? (
        <LoadState error={error} onRetry={() => load(seen)} />
      ) : (
        <Content gap={16}>
          <h1 className={p.h22}>{reco.items.length ? `이 ${reco.items.length}병이면 실패 없어요` : "맞는 술을 찾지 못했어요"}</h1>
          <div className={p.filterTags}>
            {tags.map((t) => (
              <Badge key={t}>{t}</Badge>
            ))}
            <Link href={`/?${query}`} className={p.underline} style={{ flexBasis: "100%" }}>
              조건 바꾸기
            </Link>
          </div>

          <div ref={trackRef} className={`hscroll ${p.carousel}`} onScroll={onScroll}>
            {reco.items.map((item) => (
              <RecoCard key={item.id} item={item} liked={likes.includes(item.id)} onLike={() => toggle(item.id)} />
            ))}
          </div>

          <div className={p.dots} aria-hidden>
            {reco.items.map((it, i) => (
              <span key={it.id} className={`${p.dot} ${i === active ? p.dotOn : ""}`} />
            ))}
          </div>

          {reco.has_more && (
            <button type="button" className={p.linkStrong} onClick={() => load([...seen, ...reco.items.map((i) => i.id)])}>
              다른 3병 보기 →
            </button>
          )}
          <Warning />
        </Content>
      )}
      <Footer>
        <TabBar active="home" />
      </Footer>
    </>
  );
}

export default function Page() {
  return (
    <Suspense>
      <RecommendScreen />
    </Suspense>
  );
}

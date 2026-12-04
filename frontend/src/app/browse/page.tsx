"use client";

import Image from "next/image";
import Link from "next/link";
import { Content, Footer, HomeHeader, LoadState, ProductCard, ProductRow, SectionHead, TabBar, Warning } from "@/components/ui";
import { useApi, useRequireUser } from "@/lib/hooks";
import type { ProductBrief } from "@/lib/types";
import p from "../pages.module.css";

type Home = {
  themes: { id: number; title: string; subtitle: string; index: number; total: number }[];
  categories: string[];
  popular: ProductBrief[];
  deals: ProductBrief[];
};

const CATEGORY_IMAGES: Record<string, string> = {
  와인: "/images/bottles/wine_red.png",
  위스키: "/images/bottles/jimbeam.png",
  리큐르: "/images/bottles/kahlua.png",
};

/** 09 홈 · 둘러보기 */
export default function BrowsePage() {
  const ready = useRequireUser();
  const { data, error, reload } = useApi<Home>(ready ? "/home" : null);

  return (
    <>
      <HomeHeader active="browse" />
      {!data ? (
        <LoadState error={error} onRetry={reload} />
      ) : (
        <Content style={{ paddingTop: 16, paddingBottom: 24, gap: 28 }}>
          <Link href="/search" className={p.searchBar}>
            <Image src="/icons/search.svg" alt="" width={18} height={18} />
            술 이름, 주종, 매장 검색
          </Link>

          <div className={`hscroll ${p.bannerTrack}`}>
            {data.themes.map((t) => (
              <Link key={t.id} href={`/themes/${t.id}`} className={p.banner}>
                <span className={p.bannerLabel}>
                  이번 주 테마 · {t.index}/{t.total}
                </span>
                <span className={p.bannerTitle}>{t.title}</span>
                <span className={p.bannerSub}>{t.subtitle}</span>
              </Link>
            ))}
          </div>

          <nav className={p.categories}>
            {data.categories.map((c) => (
              <Link key={c} href={`/category/${encodeURIComponent(c)}`} className={p.category}>
                <span className={p.categoryIcon} aria-hidden>
                  {CATEGORY_IMAGES[c] && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={CATEGORY_IMAGES[c]} alt="" />
                  )}
                </span>
                {c}
              </Link>
            ))}
          </nav>

          <section className={p.rows}>
            <SectionHead title="지금 많이 픽업하는 술" more="더보기" href="/search" />
            {data.popular.map((prod, i) => (
              <ProductRow
                key={prod.id}
                p={prod}
                rank={i + 1}
                meta={[prod.category, prod.subtype, prod.main_taste].filter(Boolean).join(" · ")}
              />
            ))}
          </section>

          <section className={p.rows}>
            <SectionHead title="오늘 바로 픽업 · 근처 특가" more="전체보기" href="/search?pickup=1" />
            <div className={`hscroll ${p.cards}`}>
              {data.deals.map((prod) => (
                <ProductCard key={prod.id} p={prod} />
              ))}
            </div>
          </section>

          <Warning />
        </Content>
      )}
      <Footer>
        <TabBar active="home" />
      </Footer>
    </>
  );
}

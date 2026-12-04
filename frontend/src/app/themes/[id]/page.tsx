"use client";

import { useParams } from "next/navigation";
import { Content, Footer, LoadState, NavBar, Placeholder, ProductRow, TabBar, Warning } from "@/components/ui";
import { useApi, useRequireUser } from "@/lib/hooks";
import type { ProductBrief } from "@/lib/types";
import p from "../../pages.module.css";

type Theme = { id: number; title: string; subtitle: string; description: string; items: ProductBrief[] };

/** 11 테마 큐레이션 */
export default function ThemePage() {
  const ready = useRequireUser();
  const { id } = useParams<{ id: string }>();
  const { data, error, reload } = useApi<Theme>(ready ? `/themes/${id}` : null);
  return (
    <>
      <NavBar title="테마 큐레이션" />
      {!data ? (
        <LoadState error={error} onRetry={reload} />
      ) : (
        <Content style={{ paddingTop: 16, paddingBottom: 24, gap: 20 }}>
          {data.items.some((it) => it.image) ? (
            <div className={p.themeHero} aria-hidden>
              {data.items
                .filter((it) => it.image)
                .slice(0, 5)
                .map((it) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={it.id} src={it.image} alt="" />
                ))}
            </div>
          ) : (
            <Placeholder label="테마 이미지" height={160} radius={16} />
          )}
          <div className={p.titleBlock}>
            <h1 className={p.h22}>{data.title}</h1>
            <p className={p.sub15}>{data.description}</p>
          </div>
          <div className={p.rows}>
            {data.items.map((prod) => (
              <ProductRow key={prod.id} p={prod} />
            ))}
          </div>
          <Warning />
        </Content>
      )}
      <Footer>
        <TabBar active="home" />
      </Footer>
    </>
  );
}

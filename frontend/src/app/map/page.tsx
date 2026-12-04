"use client";

import StoreMap from "@/components/StoreMap";
import { Content, Footer, LoadState, TabBar } from "@/components/ui";
import { distance } from "@/lib/api";
import { useApi, useRequireUser } from "@/lib/hooks";
import p from "../pages.module.css";

type Stores = { items: { id: number; name: string; address: string; hours: string; distance_m: number; walk_min: number; lat: number; lng: number }[] };

/** 지도 탭 — 와이어프레임에 화면이 없어 근처 픽업 매장 목록으로 구성 */
export default function MapPage() {
  const ready = useRequireUser();
  const { data, error, reload } = useApi<Stores>(ready ? "/stores" : null);
  return (
    <>
      <h1 className={p.pageTitle}>지도</h1>
      {!data ? (
        <LoadState error={error} onRetry={reload} />
      ) : (
        <Content gap={12} style={{ paddingTop: 12 }}>
          <StoreMap pins={data.items} height={280} />
          <h2 className={p.groupLabel}>근처 픽업 매장 · 거리순</h2>
          {data.items.map((s) => (
            <div key={s.id} className={p.resCard}>
              <span className={p.name16}>{s.name}</span>
              <span className={p.meta13}>
                도보 {s.walk_min}분 · {distance(s.distance_m)} · {s.address} · {s.hours}
              </span>
            </div>
          ))}
        </Content>
      )}
      <Footer>
        <TabBar active="map" />
      </Footer>
    </>
  );
}

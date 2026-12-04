"use client";
// 지도 탭: 근처 픽업 매장 (프로토타입용 간이 지도)
import { useEffect, useState } from "react";
import { Loading, TabBar } from "@/components/ui";
import { useApi } from "@/lib/api";

export default function MapPage() {
  const { data, error } = useApi("/stores");
  const [sel, setSel] = useState<number | null>(null);
  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get("store");
    if (s) setSel(Number(s));
  }, []);
  return (
    <>
      <div className="header"><span className="h-lg">지도</span></div>
      {!data ? (
        <Loading error={error} />
      ) : (
        <main className="page with-tab" style={{ gap: 16 }}>
          <div className="map" style={{ height: 260 }} aria-label="매장 지도 (프로토타입)">
            <span className="me" />
            {data.stores.map((s: any) => (
              <button key={s.id} className={`pin ${sel === s.id ? "" : "off"}`} style={{ left: `${s.map_x * 100}%`, top: `${s.map_y * 100}%` }} onClick={() => setSel(s.id)}>
                {s.name.split(" ")[0]}
              </button>
            ))}
          </div>
          <span className="tiny">실제 지도 연동 전 프로토타입이에요. 핀 위치는 예시예요.</span>
          {data.stores.map((s: any) => (
            <button key={s.id} className={`store ${sel === s.id ? "on" : ""}`} onClick={() => setSel(s.id)}>
              <div className="stack-sm" style={{ gap: 2 }}>
                <b style={{ fontSize: 15 }}>{s.name}</b>
                <span className="tiny">{s.walk} · {s.hours}</span>
                <span className="tiny">{s.address}</span>
              </div>
              <div className="right"><span className="pill">픽업 가능 {s.item_count}종</span></div>
            </button>
          ))}
        </main>
      )}
      <TabBar active="map" />
    </>
  );
}

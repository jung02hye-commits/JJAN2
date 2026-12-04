"use client";

// 지도 탭 — 와이어프레임에는 탭만 있고 화면이 없어 매장 목록 + 지도 자리로 구성
import { useEffect, useState } from "react";
import { TabBar } from "@/components/ui";
import { api, Store } from "@/lib/api";

export default function MapPage() {
  const [stores, setStores] = useState<Store[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Store[]>("/stores").then(setStores).catch((e) => setError(e.message));
  }, []);

  return (
    <main className="screen">
      <h1 className="large-title" style={{ margin: "12px 0 16px" }}>지도</h1>
      <div className="placeholder" style={{ height: 240 }}>지도 · 매장 핀 (지도 SDK 연동 예정)</div>
      <h2 className="title3" style={{ margin: "24px 4px 10px" }}>근처 픽업 매장</h2>
      {error && <p className="error">{error}</p>}
      <div className="group">
        {stores?.map((s) => (
          <a key={s.id} className="row" href={`https://map.kakao.com/?q=${encodeURIComponent(s.name)}`} target="_blank" rel="noreferrer">
            <span className="row-main">
              <span className="headline">{s.name}</span>
              <span className="footnote muted">{s.kind} · 도보 {s.walk_min}분 · {s.distance_m}m</span>
              <span className="footnote muted">{s.address} · {s.open_hours}</span>
            </span>
            <span className="footnote accent">길찾기</span>
          </a>
        ))}
      </div>
      <TabBar />
    </main>
  );
}

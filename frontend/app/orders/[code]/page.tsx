"use client";

// 06 예약 확정 · 픽업 코드
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { NavBar } from "@/components/ui";
import { api, dayLabel, deviceId, formatCode, Order, STATUS_LABEL, won } from "@/lib/api";

function QrPlaceholder({ code }: { code: string }) {
  // 실제 QR은 qrcode 라이브러리 연동 시 교체. 지금은 코드로 만든 장식용 패턴.
  const cells = Array.from({ length: 81 }, (_, i) => (parseInt(code[i % 6], 10) * (i + 7)) % 3 === 0);
  return (
    <div role="img" aria-label="QR 코드 자리" style={{ width: 132, height: 132, padding: 8, background: "#fff", borderRadius: 14, display: "grid", gridTemplateColumns: "repeat(9, 1fr)", gap: 2 }}>
      {cells.map((on, i) => <span key={i} style={{ background: on ? "#000" : "transparent", borderRadius: 2 }} />)}
    </div>
  );
}

function OrderDone() {
  const { code } = useParams<{ code: string }>();
  const isNew = useSearchParams().get("new") === "1";
  const [o, setO] = useState<Order | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Order>(`/orders/${code}?device_id=${deviceId()}`).then(setO).catch((e) => setError(e.message));
  }, [code]);

  if (!o) return <main className="screen"><NavBar title="예약 완료" />{error ? <p className="error">{error}</p> : <p className="footnote muted">불러오는 중…</p>}</main>;

  const day = dayLabel(o.pickup_date);
  const active = o.status === "reserved";
  const mapUrl = `https://map.kakao.com/?q=${encodeURIComponent(o.store.name)}`;

  return (
    <main className="screen" style={{ paddingBottom: 140 }}>
      <NavBar title={isNew ? "예약 완료" : "픽업 코드"} back={!isNew} />
      <div style={{ textAlign: "center", marginTop: 8 }}>
        <h1 className="title1">{active ? (isNew ? "예약됐어요!" : "픽업 코드") : STATUS_LABEL[o.status]}</h1>
        {active && <p className="body muted" style={{ marginTop: 6 }}>{day.startsWith("오늘") ? "오늘 밤 9시까지 받아 가세요" : `${day} 밤 9시까지 받아 가세요`}</p>}
      </div>

      <section className="card" style={{ marginTop: 20, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 12, opacity: active ? 1 : 0.5 }}>
        <p className="footnote muted">픽업 코드</p>
        <p className="code" aria-label={`픽업 코드 ${o.code.split("").join(" ")}`}>{formatCode(o.code)}</p>
        <QrPlaceholder code={o.code} />
        <p className="footnote muted">마감 {day.split(" ")[0]} 21:00 · 지나면 자동 취소</p>
      </section>

      <div className="group" style={{ marginTop: 16 }}>
        {[
          ["매장", o.store.name],
          ["주소", o.store.address],
          ["영업시간", o.store.open_hours],
          ["상품", o.items.map((i) => `${i.product.name} ${i.quantity}${i.product.category === "재료" ? "개" : "병"}`).join(", ")],
          ["결제", `${won(o.total)} · 매장에서 결제`],
        ].map(([k, v]) => (
          <div key={k} className="row">
            <span className="subhead muted" style={{ width: 72, flex: "none" }}>{k}</span>
            <span className="body">{v}</span>
          </div>
        ))}
      </div>
      <p className="footnote muted" style={{ margin: "12px 4px" }}>매장에서 픽업 코드와 신분증을 보여주고 결제해요.</p>

      <div className="bottom-bar">
        <div style={{ flexDirection: "row" }}>
          <a className="btn btn-secondary" style={{ flex: 1 }} href={mapUrl} target="_blank" rel="noreferrer">길찾기</a>
          <Link className="btn btn-primary" style={{ flex: 1 }} href="/orders">예약 내역 보기</Link>
        </div>
      </div>
    </main>
  );
}

export default function Page() {
  return <Suspense><OrderDone /></Suspense>;
}

"use client";
// 06 예약 확정 · 픽업 코드
import Link from "next/link";
import { useEffect, useState } from "react";
import { BottomBar, Loading, NavBar } from "@/components/ui";
import { post, useApi, won } from "@/lib/api";

// Decorative QR-like pattern derived from the code (not a real QR code).
function FakeQr({ code }: { code: string }) {
  const digits = code.replace(/\D/g, "");
  const cells = Array.from({ length: 49 }, (_, i) => {
    const r = Math.floor(i / 7), c = i % 7;
    const corner = (r < 2 && c < 2) || (r < 2 && c > 4) || (r > 4 && c < 2);
    return corner || (Number(digits[(i * 3) % digits.length]) + i) % 3 === 0;
  });
  return <div className="qr" aria-hidden>{cells.map((on, i) => <i key={i} className={on ? "" : "o"} />)}</div>;
}

export default function ReservationDetail({ params }: { params: { id: string } }) {
  const { data: r, error, setData } = useApi(`/reservations/${params.id}`);
  const [isNew, setIsNew] = useState(false);
  useEffect(() => setIsNew(new URLSearchParams(window.location.search).has("new")), []);
  if (!r) return (<><NavBar title="예약 상세" /><Loading error={error} /></>);

  const act = async (what: "cancel" | "pickup") => {
    if (what === "cancel" && !confirm("예약을 취소할까요?")) return;
    setData(await post(`/reservations/${r.id}/${what}`));
  };

  return (
    <>
      <NavBar title={isNew ? "예약 완료" : "예약 상세"} />
      <main className="page with-bottom" style={{ gap: 16 }}>
        <div className="stack-sm">
          <h1 className="h-lg">{r.status === "reserved" ? "예약됐어요!" : r.status_label}</h1>
          {r.status === "reserved" && <span className="sub">{r.deadline} 받아 가세요</span>}
        </div>
        {r.status === "reserved" && (
          <div className="card" style={{ alignItems: "center", gap: 10, padding: 18 }}>
            <span className="tiny">픽업 코드</span>
            <span className="code">{r.code}</span>
            <FakeQr code={r.code} />
            <span className="pill">마감 {r.deadline.replace("까지", "")} · 지나면 자동 취소</span>
          </div>
        )}
        <div className="card" style={{ gap: 8 }}>
          {[
            ["상품", `${r.drink.name} ${r.qty}병`],
            ["매장", r.store.name],
            ["주소", r.store.address],
            ["영업시간", r.store.hours],
            ["픽업일", r.pickup_label],
            ["결제", `${won(r.total)} · 매장에서 결제`],
          ].map(([k, v]) => (
            <div key={k} className="between" style={{ alignItems: "center" }}><span className="small">{k}</span><span style={{ fontSize: 14, textAlign: "right" }}>{v}</span></div>
          ))}
        </div>
        <p className="small">매장에서 픽업 코드와 신분증을 보여주고 결제해요.</p>
        {r.status === "reserved" && (
          <div className="row" style={{ gap: 8 }}>
            <button className="outline-pill" onClick={() => act("cancel")}>예약 취소</button>
            <button className="outline-pill" onClick={() => act("pickup")}>픽업 완료로 표시 (데모)</button>
          </div>
        )}
        {r.can_rate && <Link href={`/rate?drink=${r.drink.slug}&reservation=${r.id}`} className="btn">평가 남기기</Link>}
      </main>
      <BottomBar>
        <div className="btn-row">
          <Link href={`/map?store=${r.store.id}`} className="btn secondary">길찾기</Link>
          <Link href="/reservations" className="btn">예약 내역 보기</Link>
        </div>
      </BottomBar>
    </>
  );
}

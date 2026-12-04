"use client";
// 07 예약 내역
import Link from "next/link";
import { Bottle, Loading, TabBar } from "@/components/ui";
import { useApi } from "@/lib/api";

function ReservationCard({ r }: { r: any }) {
  return (
    <div className="card">
      <div className="between" style={{ alignItems: "center" }}>
        <span className={`pill ${r.status === "reserved" ? "dark" : ""}`}>{r.status_label}</span>
        <span className="small">{r.status === "reserved" ? r.deadline : r.pickup_label}</span>
      </div>
      <Link href={`/reservations/${r.id}`} className="row">
        <Bottle src={r.drink.image} size={52} label="" />
        <div className="stack-sm" style={{ gap: 2 }}><b style={{ fontSize: 15 }}>{r.drink.name} {r.qty}병</b><span className="tiny">{r.store.name}</span></div>
      </Link>
      <div className="row" style={{ gap: 8 }}>
        {r.status === "reserved" && <Link href={`/reservations/${r.id}`} className="outline-pill">픽업 코드 보기</Link>}
        {r.status === "reserved" && <Link href={`/map?store=${r.store.id}`} className="outline-pill">길찾기</Link>}
        {r.can_rate && <Link href={`/rate?drink=${r.drink.slug}&reservation=${r.id}`} className="outline-pill on">평가하기</Link>}
        {r.rated && <span className="tiny">평가 완료</span>}
      </div>
    </div>
  );
}

export default function Reservations() {
  const { data, error } = useApi("/reservations");
  return (
    <>
      <div className="header"><span className="h-lg">예약</span></div>
      {!data ? (
        <Loading error={error} />
      ) : (
        <main className="page with-tab" style={{ gap: 12 }}>
          <span className="small" style={{ fontWeight: 500 }}>진행 중</span>
          {data.active.length === 0 && <p className="small">진행 중인 예약이 없어요. <Link href="/home" style={{ textDecoration: "underline" }}>술 고르러 가기</Link></p>}
          {data.active.map((r: any) => <ReservationCard key={r.id} r={r} />)}
          <span className="small" style={{ fontWeight: 500, marginTop: 12 }}>지난 예약</span>
          {data.past.map((r: any) => <ReservationCard key={r.id} r={r} />)}
        </main>
      )}
      <TabBar active="reservations" />
    </>
  );
}

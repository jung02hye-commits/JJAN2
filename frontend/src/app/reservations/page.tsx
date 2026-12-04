"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge, Content, Footer, LoadState, ProductImage, TabBar, Toast } from "@/components/ui";
import { api } from "@/lib/api";
import { useApi, useRequireUser, useToast } from "@/lib/hooks";
import { directionsUrl, STATUS_LABEL } from "@/lib/reservation";
import type { Reservation } from "@/lib/types";
import p from "../pages.module.css";

type List = { active: Reservation[]; past: Reservation[] };

function ResCard({ r, children }: { r: Reservation; children?: React.ReactNode }) {
  const when = r.status === "reserved" ? `${r.pickup_date_label} · ~${r.deadline}` : r.pickup_date_label.split(" ").pop();
  return (
    <article className={`${p.resCard} ${r.status === "cancelled" ? p.resCardMuted : ""}`}>
      <div className={p.resTop}>
        <Badge dark={r.status === "reserved"}>{STATUS_LABEL[r.status]}</Badge>
        <span className={p.meta13}>{when}</span>
      </div>
      <Link href={`/reservations/${r.id}`} className={p.resItem}>
        <ProductImage src={r.product.image} alt={r.product.name} width={52} height={52} label="" />
        <span className={p.col2}>
          <span className={p.name16}>
            {r.product.name} {r.quantity}병
          </span>
          <span className={p.meta13}>{r.store.name}</span>
        </span>
      </Link>
      {children && <div className={p.resActions}>{children}</div>}
    </article>
  );
}

export default function ReservationsPage() {
  const ready = useRequireUser();
  const { data, error, reload } = useApi<List>(ready ? "/reservations" : null);
  const [toast, setToast] = useToast();
  const [busy, setBusy] = useState<number | null>(null);

  async function cancel(r: Reservation) {
    if (!confirm(`${r.product.name} 예약을 취소할까요?`)) return;
    setBusy(r.id);
    try {
      await api(`/reservations/${r.id}/cancel`, { method: "POST" });
      setToast("예약을 취소했어요.");
      reload();
    } catch (e) {
      setToast(e instanceof Error ? e.message : "취소하지 못했어요.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <h1 className={p.pageTitle}>예약</h1>
      {!data ? (
        <LoadState error={error} onRetry={reload} />
      ) : (
        <Content gap={12} style={{ paddingTop: 12 }}>
          <h2 className={p.groupLabel}>진행 중</h2>
          {data.active.length === 0 && <p className={p.empty}>진행 중인 예약이 없어요.</p>}
          {data.active.map((r) => (
            <ResCard key={r.id} r={r}>
              <Link href={`/reservations/${r.id}`} className={p.smallBtn}>
                픽업 코드 보기
              </Link>
              <a href={directionsUrl(r)} target="_blank" rel="noopener noreferrer" className={p.smallBtn}>
                길찾기
              </a>
              <button type="button" className={p.smallBtn} disabled={busy === r.id} onClick={() => cancel(r)}>
                예약 취소
              </button>
            </ResCard>
          ))}

          <h2 className={p.groupLabel}>지난 예약</h2>
          {data.past.length === 0 && <p className={p.empty}>지난 예약이 없어요.</p>}
          {data.past.map((r) => (
            <ResCard key={r.id} r={r}>
              {r.status === "picked_up" && (
                <Link href={`/reservations/${r.id}/review`} className={p.smallBtn}>
                  {r.review ? `내 평가 ★${r.review.rating}` : "평가하기"}
                </Link>
              )}
            </ResCard>
          ))}
        </Content>
      )}
      <Footer>
        <TabBar active="reservations" />
      </Footer>
      <Toast message={toast} />
    </>
  );
}

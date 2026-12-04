"use client";

import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Badge, BottomBar, BottomBarRow, Button, Content, Footer, LoadState, NavBar, Placeholder } from "@/components/ui";
import { won } from "@/lib/api";
import { useApi, useRequireUser } from "@/lib/hooks";
import { deadlineText, directionsUrl, formatCode, STATUS_LABEL } from "@/lib/reservation";
import type { Reservation } from "@/lib/types";
import p from "../../pages.module.css";

function ConfirmScreen() {
  const ready = useRequireUser();
  const { id } = useParams<{ id: string }>();
  const isNew = useSearchParams().get("new") === "1";
  const router = useRouter();
  const { data: r, error, reload } = useApi<Reservation>(ready ? `/reservations/${id}` : null);
  const title = isNew ? "예약 완료" : "예약 상세";

  if (!r) {
    return (
      <>
        <NavBar title={title} backHref="/reservations" />
        <LoadState error={error} onRetry={reload} />
      </>
    );
  }

  const active = r.status === "reserved";

  return (
    <>
      <NavBar title={title} backHref={isNew ? `/products/${r.product.id}` : "/reservations"} />
      <Content gap={16}>
        <div className={p.titleBlock} style={{ gap: 4 }}>
          <h1 className={p.h22}>{active ? (isNew ? "예약됐어요!" : "픽업을 기다리고 있어요") : STATUS_LABEL[r.status]}</h1>
          <p className={p.lead}>
            {active ? deadlineText(r) : `${r.product.name} ${r.quantity}병`}
          </p>
        </div>

        {active ? (
          <div className={p.codeCard}>
            <span className={p.codeLabel}>픽업 코드</span>
            <span className={p.code}>{formatCode(r.code)}</span>
            <Placeholder label="QR" width={112} height={112} />
            <Badge dark>
              마감 {r.pickup_date_label.split(" ")[0]} {r.deadline} · 지나면 자동 취소
            </Badge>
          </div>
        ) : (
          <p className={p.cancelledBanner}>
            {r.status === "cancelled" ? "취소된 예약이에요. 재고는 매장으로 돌아갔어요." : "픽업을 완료한 예약이에요."}
          </p>
        )}

        <div className={p.infoBox}>
          {[
            ["상품", `${r.product.name} ${r.quantity}병`],
            ["매장", r.store.name],
            ["주소", r.store.address],
            ["영업시간", r.store.hours],
            ["픽업 날짜", r.pickup_date_label],
            ["결제", `${won(r.total_price)} · 매장에서 결제`],
          ].map(([k, v]) => (
            <div key={k} className={p.infoRow}>
              <span className={p.infoKey}>{k}</span>
              <span className={p.infoVal}>{v}</span>
            </div>
          ))}
        </div>

        <p className={p.meta13}>매장에서 픽업 코드와 신분증을 보여주고 결제해요.</p>
      </Content>
      <Footer>
        <BottomBar>
          <BottomBarRow>
            <Button variant="secondary" onClick={() => window.open(directionsUrl(r), "_blank", "noopener")}>
              길찾기
            </Button>
            <Button onClick={() => router.push("/reservations")}>예약 내역 보기</Button>
          </BottomBarRow>
        </BottomBar>
      </Footer>
    </>
  );
}

export default function Page() {
  return (
    <Suspense>
      <ConfirmScreen />
    </Suspense>
  );
}

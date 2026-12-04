"use client";

import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import StoreMap from "@/components/StoreMap";
import {
  BottomBar,
  Button,
  Chip,
  Chips,
  Content,
  Footer,
  LoadState,
  NavBar,
  ProductImage,
  StoreRow,
  Toast,
} from "@/components/ui";
import { api } from "@/lib/api";
import { pickupDays } from "@/lib/dates";
import { useApi, useRequireUser, useToast } from "@/lib/hooks";
import type { ProductDetail, Reservation } from "@/lib/types";
import p from "../../../pages.module.css";

function ReserveScreen() {
  const ready = useRequireUser();
  const { id } = useParams<{ id: string }>();
  const preselect = Number(useSearchParams().get("store")) || null;
  const router = useRouter();
  const { data, error, reload } = useApi<ProductDetail>(ready ? `/products/${id}` : null);

  const [view, setView] = useState<"map" | "list">("map");
  const [storeId, setStoreId] = useState<number | null>(null);
  const [qty, setQty] = useState(1);
  const days = useMemo(pickupDays, []);
  const [day, setDay] = useState(days[0].iso);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useToast();

  const stores = data?.stores ?? [];
  const selected = stores.find((s) => s.store_id === storeId);
  const maxQty = Math.min(selected?.stock ?? 1, 10);

  useEffect(() => {
    if (!data || storeId) return;
    const pre = data.stores.find((s) => s.store_id === preselect && s.stock > 0);
    const first = pre ?? data.stores.find((s) => s.stock > 0);
    if (first) setStoreId(first.store_id);
  }, [data, preselect, storeId]);

  useEffect(() => setQty((q) => Math.min(q, Math.max(1, maxQty))), [maxQty]);

  async function submit() {
    if (!selected) return;
    setBusy(true);
    try {
      const r = await api<Reservation>("/reservations", {
        method: "POST",
        json: { product_id: Number(id), store_id: selected.store_id, quantity: qty, pickup_date: day },
      });
      router.replace(`/reservations/${r.id}?new=1`);
    } catch (e) {
      setToast(e instanceof Error ? e.message : "예약하지 못했어요.");
      reload();
    } finally {
      setBusy(false);
    }
  }

  if (!data) {
    return (
      <>
        <NavBar title="픽업 예약" />
        <LoadState error={error} onRetry={reload} />
      </>
    );
  }

  return (
    <>
      <NavBar title="픽업 예약" />
      <Content gap={20}>
        <div className={p.productSummary}>
          <ProductImage src={data.image} alt={data.name} width={48} height={48} label="" />
          <span className={p.col2}>
            <span className={p.name16}>{data.name}</span>
            <span className={p.meta13}>
              {data.category} · {data.abv}% · {data.volume}
            </span>
          </span>
        </div>

        <div className={p.segment} role="tablist">
          {(["map", "list"] as const).map((v) => (
            <button
              key={v}
              type="button"
              role="tab"
              aria-selected={view === v}
              className={`${p.segItem} ${view === v ? p.segItemOn : ""}`}
              onClick={() => setView(v)}
            >
              {v === "map" ? "지도" : "목록"}
            </button>
          ))}
        </div>

        {view === "map" && (
          <StoreMap
            pins={stores.map((s) => ({ id: s.store_id, name: s.name, lat: s.lat, lng: s.lng, disabled: s.stock <= 0 }))}
            selectedId={storeId}
            onSelect={setStoreId}
          />
        )}

        <section className={p.sectionTight}>
          <h2 className={p.listTitle}>근처 매장 · 거리순</h2>
          {stores.map((s) => (
            <StoreRow
              key={s.store_id}
              offer={s}
              selected={s.store_id === storeId}
              disableSoldOut
              onClick={() => setStoreId(s.store_id)}
            />
          ))}
        </section>

        <div className={p.qtyRow}>
          <span className={p.name16}>수량</span>
          <div className={p.stepper}>
            <button type="button" className={p.stepBtn} disabled={qty <= 1} onClick={() => setQty(qty - 1)} aria-label="수량 줄이기">
              -
            </button>
            <span className={p.qtyVal} aria-live="polite">
              {qty}
            </span>
            <button type="button" className={p.stepBtn} disabled={qty >= maxQty} onClick={() => setQty(qty + 1)} aria-label="수량 늘리기">
              +
            </button>
          </div>
        </div>

        <div className={p.dateBlock}>
          <span className={p.name16}>픽업 날짜</span>
          <Chips>
            {days.map((d) => (
              <Chip key={d.iso} label={d.label} selected={day === d.iso} onClick={() => setDay(d.iso)} />
            ))}
          </Chips>
        </div>

        <p className={p.meta13}>앱에서는 예약만 해요. 결제와 신분증 확인은 매장에서 해요.</p>
      </Content>
      <Footer>
        <BottomBar>
          <Button disabled={!selected || busy} onClick={submit}>
            {busy ? "예약 중…" : "예약 확정하기"}
          </Button>
        </BottomBar>
      </Footer>
      <Toast message={toast} />
    </>
  );
}

export default function Page() {
  return (
    <Suspense>
      <ReserveScreen />
    </Suspense>
  );
}

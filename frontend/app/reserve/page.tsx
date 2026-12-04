"use client";

// 05 매장 선택 · 픽업 예약
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { NavBar, Photo } from "@/components/ui";
import { api, deviceId, getBirth, Item, kstDate, meta, Order, ProductDetail, StoreOption, won } from "@/lib/api";

function parseItems(raw: string | null): Item[] {
  return (raw ?? "")
    .split(",")
    .map((s) => s.split(":").map(Number))
    .filter(([id, q]) => id > 0 && q > 0)
    .map(([product_id, quantity]) => ({ product_id, quantity }));
}

function Reserve() {
  const sp = useSearchParams();
  const router = useRouter();
  const initial = useMemo(() => parseItems(sp.get("items")), [sp]);
  const [items, setItems] = useState<Item[]>(initial);
  const [products, setProducts] = useState<Record<number, ProductDetail>>({});
  const [options, setOptions] = useState<StoreOption[] | null>(null);
  const [storeId, setStoreId] = useState<number | null>(Number(sp.get("store")) || null);
  const [view, setView] = useState<"list" | "map">("list");
  const [day, setDay] = useState(kstDate(0).iso);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const kstHour = new Date(Date.now() + 9 * 3600 * 1000).getUTCHours();
  const days = [0, 1, 2].map((i) => ({ ...kstDate(i), name: ["오늘", "내일", "모레"][i], disabled: i === 0 && kstHour >= 21 }));
  useEffect(() => { if (kstHour >= 21) setDay(kstDate(1).iso); }, [kstHour]);

  useEffect(() => {
    initial.forEach((it) => api<ProductDetail>(`/products/${it.product_id}`).then((p) => setProducts((prev) => ({ ...prev, [p.id]: p }))).catch(() => {}));
  }, [initial]);

  useEffect(() => {
    if (!items.length) return;
    api<StoreOption[]>("/reserve/options", { method: "POST", body: JSON.stringify(items) })
      .then((opts) => {
        setOptions(opts);
        setStoreId((cur) => (cur && opts.some((o) => o.store.id === cur && o.available) ? cur : opts.find((o) => o.available)?.store.id ?? null));
      })
      .catch((e) => setError(e.message));
  }, [items]);

  const selected = options?.find((o) => o.store.id === storeId);
  const main = products[items[0]?.product_id];
  const single = items.length === 1;

  function setQty(q: number) {
    setItems((prev) => prev.map((it, i) => (i === 0 ? { ...it, quantity: Math.max(1, Math.min(12, q)) } : it)));
  }

  async function confirm() {
    const birth = getBirth();
    if (!birth) return router.replace("/onboarding");
    if (!selected) return;
    setBusy(true);
    setError("");
    try {
      const o = await api<Order>("/orders", {
        method: "POST",
        body: JSON.stringify({ device_id: deviceId(), birthdate: birth, store_id: selected.store.id, pickup_date: day, items }),
      });
      router.replace(`/orders/${o.code}?new=1`);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  if (!items.length) return <main className="screen"><NavBar title="픽업 예약" /><p className="error">예약할 술이 없어요.</p></main>;

  return (
    <main className="screen" style={{ paddingBottom: 150 }}>
      <NavBar title="픽업 예약" />

      <div className="card hstack" style={{ gap: 12, padding: 14 }}>
        <div style={{ width: 56 }}><Photo color={main?.color ?? "#8E8E93"} src={main?.image} label={main?.name} height={64} /></div>
        <div className="row-main">
          <span className="headline">{main?.name ?? "…"}{items.length > 1 ? ` 외 ${items.length - 1}개` : ""}</span>
          <span className="footnote muted">{main ? [meta(main), main.volume_label || (main.volume_ml ? `${main.volume_ml}ml` : "")].filter(Boolean).join(" · ") : ""}</span>
          {!single && <span className="footnote muted">{items.slice(1).map((i) => products[i.product_id]?.name).filter(Boolean).join(", ")}</span>}
        </div>
      </div>

      <div className="seg" style={{ marginTop: 16 }} role="tablist">
        <a role="tab" href="#" aria-current={view === "map" ? "page" : undefined} onClick={(e) => { e.preventDefault(); setView("map"); }}>지도</a>
        <a role="tab" href="#" aria-current={view === "list" ? "page" : undefined} onClick={(e) => { e.preventDefault(); setView("list"); }}>목록</a>
      </div>
      {view === "map" && <div className="placeholder" style={{ height: 180, marginTop: 12 }}>지도 · 매장 핀 (지도 SDK 연동 예정)</div>}

      <h2 className="title3" style={{ margin: "24px 4px 10px" }}>근처 매장 · 거리순</h2>
      <div className="group" role="radiogroup" aria-label="픽업 매장">
        {options?.map((o) => (
          <label key={o.store.id} className="row store-opt" data-disabled={!o.available}>
            <input type="radio" name="store" disabled={!o.available} checked={storeId === o.store.id} onChange={() => setStoreId(o.store.id)} />
            <span className="row-main">
              <span className="headline">{o.store.name}</span>
              <span className="footnote muted">도보 {o.store.walk_min}분 · {o.store.distance_m}m · {o.store.open_hours}</span>
            </span>
            <span style={{ textAlign: "right" }}>
              <span className="subhead" style={{ display: "block", fontWeight: 600 }}>{won(o.total)}</span>
              <span className={`footnote ${o.available ? "accent" : "muted"}`}>{o.available ? o.stock_label : "재고 없음"}</span>
            </span>
          </label>
        ))}
      </div>

      {single && (
        <div className="card hstack" style={{ marginTop: 16, padding: "10px 16px" }}>
          <span className="headline spacer">수량</span>
          <div className="stepper">
            <button aria-label="수량 줄이기" disabled={items[0].quantity <= 1} onClick={() => setQty(items[0].quantity - 1)}>−</button>
            <output aria-live="polite">{items[0].quantity}</output>
            <button aria-label="수량 늘리기" onClick={() => setQty(items[0].quantity + 1)}>+</button>
          </div>
        </div>
      )}

      <h2 className="title3" style={{ margin: "24px 4px 10px" }}>픽업 날짜</h2>
      <div className="chips">
        {days.map((d) => (
          <button key={d.iso} type="button" className="chip" aria-pressed={day === d.iso} disabled={d.disabled} onClick={() => setDay(d.iso)} style={d.disabled ? { opacity: 0.4 } : undefined}>
            {d.name} {d.label}
          </button>
        ))}
      </div>
      <p className="footnote muted" style={{ margin: "16px 4px" }}>앱에서는 예약만 해요. 결제와 신분증 확인은 매장에서 해요. 픽업 마감은 21:00이에요.</p>
      {error && <p className="error" role="alert">{error}</p>}

      <div className="bottom-bar">
        <div>
          <button className="btn btn-primary btn-block" disabled={!selected?.available || busy} onClick={confirm}>
            {busy ? "예약 중…" : selected ? `${won(selected.total)} · 예약 확정하기` : "예약 가능한 매장이 없어요"}
          </button>
        </div>
      </div>
    </main>
  );
}

export default function Page() {
  return <Suspense><Reserve /></Suspense>;
}

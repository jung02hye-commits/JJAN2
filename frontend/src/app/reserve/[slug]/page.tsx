"use client";
// 05 매장 선택 · 픽업 예약
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Bottle, BottomBar, Loading, NavBar } from "@/components/ui";
import { post, todayPlus, useApi, won } from "@/lib/api";

export default function Reserve({ params }: { params: { slug: string } }) {
  const router = useRouter();
  const { data: d } = useApi(`/drinks/${params.slug}`);
  const { data: s, error } = useApi(`/stores?drink=${params.slug}`);
  const [view, setView] = useState<"map" | "list">("list");
  const [storeId, setStoreId] = useState<number | null>(null);
  const [qty, setQty] = useState(1);
  const [day, setDay] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!s || storeId) return;
    const q = new URLSearchParams(window.location.search).get("store");
    const first = s.stores.find((x: any) => x.qty > 0);
    setStoreId(q ? Number(q) : first?.id ?? null);
  }, [s, storeId]);

  if (!d || !s) return (<><NavBar title="픽업 예약" /><Loading error={error} /></>);
  const stores = s.stores.filter((x: any) => x.qty > 0);
  const chosen = stores.find((x: any) => x.id === storeId);
  const days = [0, 1, 2].map(todayPlus);

  const submit = async () => {
    if (!chosen) return;
    setBusy(true);
    setErr(null);
    try {
      const r = await post("/reservations", { drink_slug: d.slug, store_id: chosen.id, qty, pickup_date: days[day].iso });
      router.replace(`/reservations/${r.id}?new=1`);
    } catch (e: any) {
      setErr(e.message);
      setBusy(false);
    }
  };

  return (
    <>
      <NavBar title="픽업 예약" />
      <main className="page with-bottom" style={{ gap: 20 }}>
        <div className="box" style={{ flexDirection: "row", alignItems: "center", gap: 12, padding: 12 }}>
          <Bottle src={d.image} size={48} label="" />
          <div className="stack-sm" style={{ gap: 2 }}><b style={{ fontSize: 15 }}>{d.name}</b><span className="tiny" style={{ color: "#666" }}>{d.meta} · {d.volume_ml}ml</span></div>
        </div>
        <div className="seg">
          <button className={view === "map" ? "on" : ""} onClick={() => setView("map")}>지도</button>
          <button className={view === "list" ? "on" : ""} onClick={() => setView("list")}>목록</button>
        </div>
        {view === "map" && (
          <div className="map" aria-label="매장 지도 (프로토타입)">
            <span className="me" />
            {s.stores.map((x: any) => (
              <button key={x.id} className={`pin ${x.id === storeId ? "" : "off"}`} style={{ left: `${x.map_x * 100}%`, top: `${x.map_y * 100}%` }}
                disabled={!x.qty} onClick={() => setStoreId(x.id)}>
                {x.name.split(" ")[0]}
              </button>
            ))}
          </div>
        )}
        <section className="stack">
          <span className="small" style={{ fontWeight: 500 }}>근처 매장 · 거리순</span>
          {stores.map((x: any) => (
            <button key={x.id} className={`store ${x.id === storeId ? "on" : ""}`} onClick={() => setStoreId(x.id)}>
              <div className="stack-sm" style={{ gap: 2 }}><b style={{ fontSize: 15 }}>{x.name}</b><span className="tiny">{x.walk} · {x.hours}</span></div>
              <div className="right"><b>{won(x.price)}</b><span className="pill">{x.stock_label}</span></div>
            </button>
          ))}
        </section>
        <div className="between" style={{ alignItems: "center" }}>
          <b>수량</b>
          <div className="stepper">
            <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="수량 줄이기">−</button>
            <span>{qty}</span>
            <button onClick={() => setQty((q) => Math.min(chosen?.qty ?? 1, q + 1))} aria-label="수량 늘리기">+</button>
          </div>
        </div>
        <section className="stack">
          <b>픽업 날짜</b>
          <div className="chips">
            {days.map((x, i) => (
              <button key={x.iso} className={`chip ${day === i ? "on" : ""}`} onClick={() => setDay(i)}>{x.label}</button>
            ))}
          </div>
        </section>
        <p className="small">앱에서는 예약만 해요. 결제와 신분증 확인은 매장에서 해요.</p>
        {err && <p className="error">{err}</p>}
      </main>
      <BottomBar>
        <span className="hint">{chosen ? `${chosen.name} · 매장 결제 ${won(chosen.price * qty)}` : "매장을 골라 주세요"}</span>
        <button className="btn" disabled={!chosen || busy} onClick={submit}>예약 확정하기</button>
      </BottomBar>
    </>
  );
}

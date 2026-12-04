"use client";

// 07 예약 내역 + 08 픽업 후 평가 (시트)
import Link from "next/link";
import { useEffect, useState } from "react";
import { Chip, TabBar } from "@/components/ui";
import { api, dayLabel, deviceId, Order, STATUS_LABEL } from "@/lib/api";

const REBUY = ["또 살래요", "그냥 그래요", "별로예요"];
const TASTE_TAGS = ["달았어요", "상큼했어요", "순했어요", "톡 쐈어요"];

const itemsText = (o: Order) => {
  const [first, ...rest] = o.items;
  if (!first) return "";
  const unit = first.product.category === "재료" ? "개" : first.product.category === "칵테일" ? "" : "병";
  return `${first.product.name} ${unit ? first.quantity + unit : ""}`.trim() + (rest.length ? ` 외 ${rest.length}개` : "");
};

function ReviewSheet({ order, onClose, onDone }: { order: Order; onClose: () => void; onDone: (o: Order) => void }) {
  const [rating, setRating] = useState(0);
  const [rebuy, setRebuy] = useState<string | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [error, setError] = useState("");
  const name = order.items[0]?.product.name;

  async function submit() {
    try {
      onDone(await api<Order>(`/orders/${order.code}/review?device_id=${deviceId()}`, { method: "POST", body: JSON.stringify({ rating, rebuy, taste_tags: tags }) }));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <div className="sheet-dim" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label="픽업 후 평가" onClick={(e) => e.stopPropagation()}>
        <div className="grabber" />
        <div className="hstack">
          <div className="row-main"><p className="footnote muted">{dayLabel(order.pickup_date)}에 산 {name}</p><h2 className="title2">어땠어요?</h2></div>
          <button className="icon-btn" aria-label="닫기" onClick={onClose}>✕</button>
        </div>
        <div className="stars" role="group" aria-label="별점">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} aria-label={`${n}점`} aria-pressed={n <= rating} onClick={() => setRating(n)}>★</button>
          ))}
        </div>
        <div>
          <p className="headline" style={{ marginBottom: 10 }}>또 살 거예요?</p>
          <div className="chips">{REBUY.map((r) => <Chip key={r} label={r} on={rebuy === r} onClick={() => setRebuy(rebuy === r ? null : r)} />)}</div>
        </div>
        <div>
          <p className="headline" style={{ marginBottom: 10 }}>맛 태그 <span className="footnote muted">(선택)</span></p>
          <div className="chips">{TASTE_TAGS.map((t) => <Chip key={t} label={t} on={tags.includes(t)} onClick={() => setTags(tags.includes(t) ? tags.filter((x) => x !== t) : [...tags, t])} />)}</div>
        </div>
        {error && <p className="error">{error}</p>}
        <button className="btn btn-primary btn-block" disabled={!rating} onClick={submit}>평가 남기기</button>
        <button className="link-btn" style={{ alignSelf: "center" }} onClick={onClose}>다음에 할게요</button>
      </div>
    </div>
  );
}

export default function Orders() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState("");
  const [reviewing, setReviewing] = useState<Order | null>(null);
  const [confirmCancel, setConfirmCancel] = useState<string | null>(null);

  const load = () => api<Order[]>(`/orders?device_id=${deviceId()}`).then(setOrders).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const replace = (o: Order) => setOrders((prev) => prev?.map((x) => (x.code === o.code ? o : x)) ?? null);

  async function act(code: string, action: "cancel" | "pickup") {
    try {
      const o = await api<Order>(`/orders/${code}/${action}?device_id=${deviceId()}`, { method: "POST" });
      replace(o);
      setConfirmCancel(null);
      if (action === "pickup") setReviewing(o); // 픽업 다음 날 푸시 → 평가 시트 (테스트에선 바로 열기)
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const active = orders?.filter((o) => o.status === "reserved") ?? [];
  const past = orders?.filter((o) => o.status !== "reserved") ?? [];

  return (
    <main className="screen">
      <h1 className="large-title" style={{ margin: "12px 0 8px" }}>예약</h1>
      {error && <p className="error">{error}</p>}

      <h2 className="title3" style={{ margin: "20px 4px 10px" }}>진행 중</h2>
      {orders && active.length === 0 && <div className="card"><p className="body muted">진행 중인 예약이 없어요.</p><Link href="/home" className="link-btn" style={{ paddingLeft: 0 }}>술 고르러 가기 →</Link></div>}
      <div className="stack">
        {active.map((o) => (
          <section key={o.code} className="card stack" style={{ gap: 10 }}>
            <div className="hstack"><span className="badge">{STATUS_LABEL[o.status]}</span><span className="footnote muted">{dayLabel(o.pickup_date)} · ~21:00</span></div>
            <div><p className="headline">{itemsText(o)}</p><p className="subhead muted">{o.store.name}</p></div>
            <div className="hstack" style={{ flexWrap: "wrap" }}>
              <Link href={`/orders/${o.code}`} className="btn btn-primary btn-sm">픽업 코드 보기</Link>
              <a href={`https://map.kakao.com/?q=${encodeURIComponent(o.store.name)}`} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">길찾기</a>
              <button className="btn btn-destructive btn-sm" onClick={() => setConfirmCancel(o.code)}>예약 취소</button>
            </div>
            {confirmCancel === o.code && (
              <div className="hstack" role="alert" style={{ background: "var(--fill-3)", borderRadius: 14, padding: "10px 12px" }}>
                <span className="subhead spacer">예약을 취소할까요?</span>
                <button className="btn btn-secondary btn-sm" onClick={() => setConfirmCancel(null)}>유지</button>
                <button className="btn btn-sm" style={{ background: "var(--red)", color: "#fff" }} onClick={() => act(o.code, "cancel")}>취소하기</button>
              </div>
            )}
            <button className="link-btn" style={{ alignSelf: "flex-start", paddingLeft: 0, fontSize: 13 }} onClick={() => act(o.code, "pickup")}>[테스트] 픽업 완료 처리</button>
          </section>
        ))}
      </div>

      <h2 className="title3" style={{ margin: "28px 4px 10px" }}>지난 예약</h2>
      {orders && past.length === 0 && <p className="footnote muted" style={{ margin: "0 4px" }}>지난 예약이 없어요.</p>}
      <div className="stack">
        {past.map((o) => (
          <section key={o.code} className="card hstack" style={{ alignItems: "flex-start" }}>
            <div className="row-main" style={{ gap: 6 }}>
              <div className="hstack"><span className={`badge ${o.status === "picked_up" ? "green" : "gray"}`}>{STATUS_LABEL[o.status]}</span><span className="footnote muted">{dayLabel(o.pickup_date)}</span></div>
              <p className="headline">{itemsText(o)}</p>
              <p className="subhead muted">{o.store.name}</p>
            </div>
            {o.status === "picked_up" && (o.rating ? <span className="subhead" aria-label={`별점 ${o.rating}점`} style={{ color: "#B78A00" }}>{"★".repeat(o.rating)}</span> : <button className="btn btn-tinted btn-sm" onClick={() => setReviewing(o)}>평가하기</button>)}
          </section>
        ))}
      </div>

      {reviewing && <ReviewSheet order={reviewing} onClose={() => setReviewing(null)} onDone={(o) => { replace(o); setReviewing(null); }} />}
      <TabBar />
    </main>
  );
}

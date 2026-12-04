"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, Chip, Chips, LoadState, Placeholder, ProductImage, Toast } from "@/components/ui";
import { api } from "@/lib/api";
import { useApi, useRequireUser, useToast } from "@/lib/hooks";
import type { Reservation } from "@/lib/types";
import p from "../../../pages.module.css";

const REBUY = ["또 살래요", "그냥 그래요", "별로예요"];
const TAGS = ["달았어요", "상큼했어요", "순했어요", "톡 쐈어요", "묵직했어요", "깔끔했어요"];

/** 08 픽업 후 평가: 푸시 알림을 누르면 열리는 바텀 시트 */
export default function ReviewPage() {
  const ready = useRequireUser();
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: r, error, reload } = useApi<Reservation>(ready ? `/reservations/${id}` : null);

  const [rating, setRating] = useState(0);
  const [rebuy, setRebuy] = useState<string | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useToast();

  useEffect(() => {
    if (r?.review) {
      setRating(r.review.rating);
      setRebuy(r.review.rebuy);
      setTags(r.review.tags);
    }
  }, [r]);

  async function submit() {
    setBusy(true);
    try {
      await api(`/reservations/${id}/review`, { method: "POST", json: { rating, rebuy, tags } });
      router.replace("/reservations");
    } catch (e) {
      setToast(e instanceof Error ? e.message : "저장하지 못했어요.");
      setBusy(false);
    }
  }

  const toggleTag = (t: string) => setTags((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]));

  return (
    <div className={p.dimScreen}>
      <div className={p.dim} onClick={() => router.back()}>
        {r && (
          <>
            <div className={p.push}>
              <Placeholder width={36} height={36} />
              <span className={p.col2}>
                <span className={p.pushApp}>Jan · 오전 10:00</span>
                <span className={p.pushMsg}>{r.product.name}, 어땠어요?</span>
              </span>
            </div>
            <p className={p.dimNote}>픽업 다음 날 푸시 알림 → 누르면 아래 평가 시트가 열려요</p>
          </>
        )}
      </div>

      <section className={p.sheet} role="dialog" aria-modal="true" aria-label="술 평가">
        <span className={p.grabber} aria-hidden />
        {!r ? (
          <LoadState error={error} onRetry={reload} />
        ) : (
          <>
            <div className={p.sheetHead}>
              <ProductImage src={r.product.image} alt={r.product.name} width={48} height={48} label="" />
              <span className={p.col2}>
                <span className={p.sheetTitle}>{r.pickup_date_label.split(" ")[0] === "어제" ? "어제 산 " : ""}{r.product.name}</span>
                <span className={p.sub15}>어땠어요?</span>
              </span>
            </div>

            <div className={p.stars} role="radiogroup" aria-label="별점">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={rating === n}
                  aria-label={`${n}점`}
                  className={p.star}
                  onClick={() => setRating(n)}
                >
                  {n <= rating ? "★" : "☆"}
                </button>
              ))}
            </div>

            <p className={p.label15}>또 살 거예요?</p>
            <Chips>
              {REBUY.map((o) => (
                <Chip key={o} label={o} selected={rebuy === o} onClick={() => setRebuy(o)} />
              ))}
            </Chips>

            <p className={p.label15}>맛 태그 (선택)</p>
            <Chips>
              {TAGS.map((t) => (
                <Chip key={t} label={t} selected={tags.includes(t)} onClick={() => toggleTag(t)} />
              ))}
            </Chips>

            <Button disabled={!rating || !rebuy || busy} onClick={submit}>
              {busy ? "저장 중…" : "평가 남기기"}
            </Button>
            <button type="button" className={p.skip} onClick={() => router.push("/reservations")}>
              다음에 할게요
            </button>
          </>
        )}
      </section>
      <Toast message={toast} />
    </div>
  );
}

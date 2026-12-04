import type { Reservation } from "./types";

export const STATUS_LABEL: Record<Reservation["status"], string> = {
  reserved: "예약됨",
  picked_up: "픽업 완료",
  cancelled: "취소됨",
};

export function directionsUrl(r: Pick<Reservation, "store">) {
  const { name, lat, lng } = r.store;
  return `https://map.kakao.com/link/to/${encodeURIComponent(name)},${lat},${lng}`;
}

export function deadlineText(r: Reservation) {
  const [h, m] = r.deadline.split(":").map(Number);
  const hour = h > 12 ? h - 12 : h;
  const ampm = h >= 18 ? "밤" : h >= 12 ? "오후" : "오전";
  const when = r.is_today ? "오늘" : r.pickup_date_label.split(" ")[0];
  return `${when} ${ampm} ${hour}시${m ? ` ${m}분` : ""}까지 받아 가세요`;
}

export const formatCode = (code: string) => `${code.slice(0, 3)} ${code.slice(3)}`;

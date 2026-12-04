/** Pickup date chips: 오늘 / 내일 / 모레 in Korea time. */
export function pickupDays(): { iso: string; label: string }[] {
  const fmt = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" });
  const [y, m, d] = fmt.format(new Date()).split("-").map(Number);
  return ["오늘", "내일", "모레"].map((name, i) => {
    const dt = new Date(Date.UTC(y, m - 1, d + i));
    const iso = dt.toISOString().slice(0, 10);
    return { iso, label: `${name} ${dt.getUTCMonth() + 1}/${String(dt.getUTCDate()).padStart(2, "0")}` };
  });
}

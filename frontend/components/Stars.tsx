"use client";

// 왓챠피디아식 별점: 0.5 단위, 같은 점수를 다시 누르면 취소
const fill = (value: number, i: number) => Math.max(0, Math.min(1, value - i)) * 100;

export function StarDisplay({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span className="stars-view" style={{ fontSize: size }} role="img" aria-label={`별점 ${value.toFixed(1)}`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} style={{ backgroundImage: `linear-gradient(90deg, #FFB800 ${fill(value, i)}%, var(--fill-1) ${fill(value, i)}%)` }}>★</span>
      ))}
    </span>
  );
}

export function StarInput({ value, onChange, size = 36, label = "별점" }: { value: number | null; onChange: (v: number | null) => void; size?: number; label?: string }) {
  const v = value ?? 0;
  return (
    <div className="stars-input" role="group" aria-label={label} style={{ fontSize: size, width: size * 5 }}>
      <StarDisplay value={v} size={size} />
      <span className="stars-hit">
        {Array.from({ length: 10 }, (_, k) => (k + 1) / 2).map((n) => (
          <button key={n} type="button" aria-label={`${n.toFixed(1)}점`} aria-pressed={v === n} onClick={() => onChange(v === n ? null : n)} />
        ))}
      </span>
    </div>
  );
}

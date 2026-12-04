"use client";

import p from "@/app/pages.module.css";

type Pin = { id: number; name: string; lat: number; lng: number; disabled?: boolean };

/**
 * Lightweight store map: positions pins by lat/lng inside the placeholder box.
 * The wireframe marks this slot as "지도 (MapKit) · 매장 핀" — swap in a real map SDK here.
 */
export default function StoreMap({
  pins,
  selectedId,
  onSelect,
  height = 180,
}: {
  pins: Pin[];
  selectedId?: number | null;
  onSelect?: (id: number) => void;
  height?: number;
}) {
  const lats = pins.map((x) => x.lat);
  const lngs = pins.map((x) => x.lng);
  const [minLat, maxLat] = [Math.min(...lats), Math.max(...lats)];
  const [minLng, maxLng] = [Math.min(...lngs), Math.max(...lngs)];
  const pos = (v: number, lo: number, hi: number) => (hi === lo ? 50 : 15 + ((v - lo) / (hi - lo)) * 70);

  return (
    <div className={p.map} style={{ height }} role="group" aria-label="매장 지도">
      {pins.map((pin) => (
        <button
          key={pin.id}
          type="button"
          className={`${p.pin} ${pin.id === selectedId ? p.pinOn : ""} ${pin.disabled ? p.pinOff : ""}`}
          style={{ left: `${pos(pin.lng, minLng, maxLng)}%`, top: `${100 - pos(pin.lat, minLat, maxLat) + 10}%` }}
          onClick={() => !pin.disabled && onSelect?.(pin.id)}
        >
          {pin.name}
        </button>
      ))}
      <span className={p.mapHint}>지도 SDK 연동 자리 · 매장 핀</span>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from "react";
import { distance, won } from "@/lib/api";
import type { ProductBrief, RecoItem, StoreOffer } from "@/lib/types";
import s from "./ui.module.css";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

/* Button · Style=Primary/Secondary */
export function Button({
  variant = "primary",
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" }) {
  return <button className={cx(s.button, s[variant], className)} {...rest} />;
}

/* Chip · State=Default/Selected */
export function Chip({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected?: boolean;
  onClick?: () => void;
}) {
  return (
    <button type="button" aria-pressed={!!selected} className={cx(s.chip, selected && s.chipSelected)} onClick={onClick}>
      {label}
    </button>
  );
}

export function Chips({ children, scroll }: { children: ReactNode; scroll?: boolean }) {
  return <div className={cx(s.chips, scroll && "hscroll")} style={scroll ? { flexWrap: "nowrap" } : undefined}>{children}</div>;
}

export function Badge({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return <span className={cx(s.badge, dark && s.badgeDark)}>{children}</span>;
}

/* NavBar */
export function NavBar({ title, backHref }: { title: string; backHref?: string }) {
  const router = useRouter();
  const back = () => {
    if (backHref) router.push(backHref);
    else if (window.history.length > 1) router.back();
    else router.push("/");
  };
  return (
    <header className={s.navBar}>
      <button type="button" className={s.navBack} onClick={back} aria-label="뒤로">
        ←
      </button>
      <h1 className={s.navTitle}>{title}</h1>
    </header>
  );
}

/* Home header + HomeTabs */
export function HomeHeader({ active }: { active: "situation" | "browse" }) {
  return (
    <>
      <div className={s.homeHeader}>
        <span className={s.logo}>Jan</span>
        <button type="button" className={s.aiPill} onClick={() => alert("AI에게 물어보기는 P1에서 열려요.")}>
          AI에게 물어보기 (P1)
        </button>
      </div>
      <nav className={s.homeTabs}>
        <Link href="/" className={cx(s.homeTab, active === "situation" && s.homeTabActive)}>
          상황으로 고르기
        </Link>
        <Link href="/browse" className={cx(s.homeTab, active === "browse" && s.homeTabActive)}>
          둘러보기
        </Link>
      </nav>
    </>
  );
}

/* TabBar · Active=홈/지도/예약/마이 */
const TABS = [
  { key: "home", label: "홈", href: "/" },
  { key: "map", label: "지도", href: "/map" },
  { key: "reservations", label: "예약", href: "/reservations" },
  { key: "my", label: "마이", href: "/my" },
] as const;

export function TabBar({ active }: { active: (typeof TABS)[number]["key"] }) {
  return (
    <nav className={s.tabBar}>
      {TABS.map((t) => (
        <Link key={t.key} href={t.href} className={cx(s.tabItem, active === t.key && s.tabItemActive)}>
          <span className={s.tabIcon} aria-hidden />
          {t.label}
        </Link>
      ))}
    </nav>
  );
}

/** Sticky bottom area that holds a BottomBar and/or TabBar. */
export function Footer({ children }: { children: ReactNode }) {
  return <div className={s.footer}>{children}</div>;
}

export function BottomBar({ children, note }: { children: ReactNode; note?: ReactNode }) {
  return (
    <div className={s.bottomBar}>
      {note && <p className={s.bottomNote}>{note}</p>}
      {children}
    </div>
  );
}

export function BottomBarRow({ children }: { children: ReactNode }) {
  return <div className={s.bottomBarRow}>{children}</div>;
}

export function Content({ children, gap = 16, style }: { children: ReactNode; gap?: number; style?: CSSProperties }) {
  return (
    <main className={s.content} style={{ gap, ...style }}>
      {children}
    </main>
  );
}

export function Placeholder({
  label,
  width,
  height,
  radius,
}: {
  label?: string;
  width?: number | string;
  height?: number | string;
  radius?: number | string;
}) {
  return (
    <div className={s.placeholder} style={{ width, height, borderRadius: radius }}>
      {label}
    </div>
  );
}

/* 술 사진 — 사진이 없으면 회색 자리(Placeholder) 그대로 */
export function ProductImage({
  src,
  alt = "",
  width,
  height,
  radius,
  label = "술 사진",
}: {
  src?: string;
  alt?: string;
  width?: number | string;
  height?: number | string;
  radius?: number | string;
  label?: string;
}) {
  if (!src) return <Placeholder label={label} width={width} height={height} radius={radius} />;
  return (
    <div className={s.photo} style={{ width, height, borderRadius: radius }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} loading="lazy" />
    </div>
  );
}

/* 별점 (0.5 단위) — 보기용 */
export function StarDisplay({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span className={s.starsView} style={{ fontSize: size }} role="img" aria-label={`별점 ${value.toFixed(1)}`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const f = Math.max(0, Math.min(1, value - i)) * 100;
        return (
          <span key={i} style={{ backgroundImage: `linear-gradient(90deg, var(--c-ink) ${f}%, var(--c-line) ${f}%)` }}>
            ★
          </span>
        );
      })}
    </span>
  );
}

/* 별점 입력 — 별의 왼쪽 절반을 누르면 0.5점, 같은 점수를 다시 누르면 취소 */
export function StarInput({
  value,
  onChange,
  size = 34,
  label = "별점",
}: {
  value: number | null;
  onChange: (v: number | null) => void;
  size?: number;
  label?: string;
}) {
  const v = value ?? 0;
  return (
    <div className={s.starsInput} role="group" aria-label={label}>
      <StarDisplay value={v} size={size} />
      <span className={s.starsHit}>
        {Array.from({ length: 10 }, (_, k) => (k + 1) / 2).map((n) => (
          <button key={n} type="button" aria-label={`${n.toFixed(1)}점`} aria-pressed={v === n} onClick={() => onChange(v === n ? null : n)} />
        ))}
      </span>
    </div>
  );
}

export function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  return (
    <span className={s.avatar} style={{ width: size, height: size, fontSize: size * 0.4 }} aria-hidden>
      {name.slice(0, 1)}
    </span>
  );
}

export const scoreText = (n: number | null | undefined) => (n == null ? "-" : n.toFixed(1));

/* RecoCard */
export function RecoCard({ item, liked, onLike }: { item: RecoItem; liked?: boolean; onLike?: () => void }) {
  return (
    <article className={s.recoCard}>
      <Badge>{item.role}</Badge>
      <ProductImage src={item.image} alt={item.name} height={150} />
      <p className={s.recoName}>{item.name}</p>
      <div className={s.reasonBox}>{item.reason}</div>
      <p className={s.recoMeta}>
        {item.category} · {item.abv}% · {won(item.price)}
      </p>
      <div className={s.recoFooter}>
        <Link href={`/products/${item.id}?role=${encodeURIComponent(item.role)}`}>상세 보기 →</Link>
        <button type="button" className={cx(s.recoLike, liked && s.recoLikeOn)} onClick={onLike} aria-pressed={!!liked}>
          {liked ? "♥ 찜" : "♡ 찜"}
        </button>
      </div>
    </article>
  );
}

/* StoreRow */
export function StoreRow({
  offer,
  selected,
  onClick,
  disableSoldOut,
}: {
  offer: StoreOffer;
  selected?: boolean;
  onClick?: () => void;
  disableSoldOut?: boolean;
}) {
  const soldOut = offer.stock <= 0;
  const disabled = disableSoldOut && soldOut;
  return (
    <button
      type="button"
      className={cx(s.storeRow, selected && s.storeRowSelected, disabled && s.storeRowDisabled)}
      onClick={disabled ? undefined : onClick}
      aria-disabled={disabled}
      aria-pressed={selected}
    >
      <div className={s.storeInfo}>
        <span className={s.storeName}>{offer.name}</span>
        <span className={s.storeDist}>
          도보 {offer.walk_min}분 · {distance(offer.distance_m)}
        </span>
      </div>
      <div className={s.storeRight}>
        <span className={s.storePrice}>{won(offer.price)}</span>
        <span className={s.stockPill}>{offer.stock_label}</span>
      </div>
    </button>
  );
}

/* ProductCard */
export function ProductCard({ p, fluid }: { p: ProductBrief; fluid?: boolean }) {
  return (
    <Link href={`/products/${p.id}`} className={cx(s.productCard, fluid && s.productCardFluid)}>
      <ProductImage src={p.image} alt={p.name} />
      <span className={s.pcMeta}>
        {p.category} · {p.subtype}
      </span>
      <span className={s.pcName}>{p.name}</span>
      <span className={s.pcPrice}>{won(p.price)}</span>
      <span className={s.pcStore}>
        {p.nearest_store ? `${p.nearest_store.name} · ${distance(p.nearest_store.distance_m)}` : "근처 재고 없음"}
      </span>
    </Link>
  );
}

/* ProductRow */
export function ProductRow({ p, rank, meta }: { p: ProductBrief; rank?: number; meta?: string }) {
  return (
    <Link href={`/products/${p.id}`} className={s.productRow}>
      {rank !== undefined && <span className={s.prRank}>{rank}</span>}
      <ProductImage src={p.image} width={56} height={56} label="" />
      <span className={s.prText}>
        <span className={s.prName}>{p.name}</span>
        <span className={s.prMeta}>{meta ?? `${p.category} · ${p.subtype} · ${p.abv}%`}</span>
      </span>
      <span className={s.prPrice}>{won(p.price)}</span>
    </Link>
  );
}

export function SectionHead({ title, more, href }: { title: string; more?: string; href?: string }) {
  return (
    <div className={s.sectionHead}>
      <h2 className={s.sectionTitle}>{title}</h2>
      {more && href && (
        <Link className={s.more} href={href}>
          {more}
        </Link>
      )}
    </div>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className={s.sectionTitle}>{children}</h2>;
}

export function Warning() {
  return <p className="warning">지나친 음주는 건강을 해칩니다. 임신 중 음주는 태아의 건강을 해칠 수 있습니다.</p>;
}

export function LoadState({ error, onRetry }: { error?: string | null; onRetry?: () => void }) {
  return (
    <div className={s.state}>
      {error ? (
        <>
          <p>{error}</p>
          {onRetry && (
            <button type="button" className={s.retry} onClick={onRetry}>
              다시 시도
            </button>
          )}
        </>
      ) : (
        <p>불러오는 중…</p>
      )}
    </div>
  );
}

export function Toast({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className={s.toast} role="status">
      {message}
    </div>
  );
}

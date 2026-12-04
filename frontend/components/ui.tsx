"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { getBirth, meta, ProductCard, won } from "@/lib/api";

const Svg = ({ d, size = 24 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const ICONS = {
  home: "M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z",
  map: "M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14",
  bag: "M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1.5-4 4.5-6 8-6s6.5 2 8 6",
  back: "M15 5l-7 7 7 7",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",
  chevron: "M9 5l7 7-7 7",
  sparkle: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z",
};
export const Icon = ({ name, size }: { name: keyof typeof ICONS; size?: number }) => <Svg d={ICONS[name]} size={size} />;

const TABS = [
  { href: "/home", match: ["/home", "/browse", "/recommend", "/products", "/category", "/themes", "/cocktails", "/reserve"], label: "홈", icon: "home" as const },
  { href: "/map", match: ["/map"], label: "지도", icon: "map" as const },
  { href: "/orders", match: ["/orders"], label: "예약", icon: "bag" as const },
  { href: "/my", match: ["/my", "/rate", "/users"], label: "마이", icon: "user" as const },
];

export function TabBar() {
  const path = usePathname();
  return (
    <nav className="tabbar" aria-label="주요 메뉴">
      {TABS.map((t) => {
        const active = t.match.some((m) => path.startsWith(m));
        return (
          <Link key={t.href} href={t.href} className="tab" aria-current={active ? "page" : undefined}>
            <Icon name={t.icon} />
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function NavBar({ title, back = true }: { title: string; back?: boolean }) {
  const router = useRouter();
  return (
    <header className="navbar">
      {back ? (
        <button className="icon-btn" aria-label="뒤로" onClick={() => (history.length > 1 ? router.back() : router.push("/home"))}>
          <Icon name="back" size={22} />
        </button>
      ) : (
        <span style={{ width: 44 }} />
      )}
      <h1 className="headline">{title}</h1>
    </header>
  );
}

export function HomeHeader({ active }: { active: "reco" | "browse" }) {
  return (
    <>
      <div className="home-head">
        <span className="title1" style={{ letterSpacing: -0.5 }}>Jan</span>
        <button className="ai-pill" disabled title="P1 기능: 준비 중" aria-label="AI에게 물어보기 (준비 중)">
          <Icon name="sparkle" size={16} /> AI에게 물어보기
        </button>
      </div>
      <nav className="seg" aria-label="홈 보기 방식">
        <Link href="/home" aria-current={active === "reco" ? "page" : undefined}>맞춤 추천</Link>
        <Link href="/browse" aria-current={active === "browse" ? "page" : undefined}>둘러보기</Link>
      </nav>
    </>
  );
}

export function Chip({ label, on, onClick, outline }: { label: string; on?: boolean; onClick?: () => void; outline?: boolean }) {
  return (
    <button type="button" className={`chip${outline ? " outline" : ""}`} aria-pressed={!!on} onClick={onClick}>
      {label}
    </button>
  );
}

export function Photo({ color, src, label, height, children }: { color: string; src?: string; label?: string; height?: number; children?: React.ReactNode }) {
  if (src) {
    return (
      <div className="photo has-img" style={{ background: `linear-gradient(160deg, ${color}2E, ${color}14)`, height }}>
        <img src={src} alt={label ?? ""} loading="lazy" />
        {children}
      </div>
    );
  }
  return (
    <div className="photo" style={{ background: `linear-gradient(145deg, ${color}, ${color}CC)`, height }} role="img" aria-label={label ? `${label} 사진 자리` : "사진 자리"}>
      {children}
    </div>
  );
}

export function Thumb({ p, size = 52 }: { p: { color: string; image?: string; category: string; name: string }; size?: number }) {
  return p.image ? (
    <span className="thumb has-img" style={{ width: size, height: size, background: `${p.color}24` }}><img src={p.image} alt="" /></span>
  ) : (
    <span className="thumb" style={{ width: size, height: size, background: p.color }}>{p.category.slice(0, 2)}</span>
  );
}

export function ProductGridCard({ p, foot }: { p: ProductCard; foot?: string }) {
  return (
    <Link href={`/products/${p.id}`} className="pcard">
      <Photo color={p.color} src={p.image} label={p.name}>{!p.available && <span className="badge light">품절</span>}</Photo>
      <span className="footnote muted">{meta(p)}</span>
      <span className="headline ellipsis">{p.name}</span>
      <span className="subhead" style={{ fontWeight: 600 }}>{won(p.min_price)}</span>
      <span className="footnote muted ellipsis">{foot ?? p.nearest_store}</span>
    </Link>
  );
}

export function ProductRow({ p, rank }: { p: ProductCard; rank?: number }) {
  return (
    <Link href={`/products/${p.id}`} className="row">
      {rank !== undefined && <span className="rank-num">{rank}</span>}
      <Thumb p={p} />
      <span className="row-main">
        <span className="headline ellipsis">{p.name}</span>
        <span className="footnote muted ellipsis">{[p.category, p.subcategory, p.summary].filter(Boolean).join(" · ")}</span>
      </span>
      <span className="subhead" style={{ fontWeight: 600 }}>{won(p.min_price)}</span>
    </Link>
  );
}

const AVATAR_COLORS = ["#0088FF", "#34C759", "#FF8D28", "#CB30E0", "#FF2D55", "#00C3D0", "#6155F5", "#AC7F5E"];
export function Avatar({ id, name, size = 44 }: { id: number; name: string; size?: number }) {
  return <span className="avatar" aria-hidden="true" style={{ width: size, height: size, borderRadius: size / 2, background: AVATAR_COLORS[id % AVATAR_COLORS.length], fontSize: size * 0.4 }}>{name.slice(0, 1)}</span>;
}

export function Warning() {
  return <p className="warning">지나친 음주는 건강을 해칩니다. 임신 중 음주는 태아의 건강을 해칠 수 있습니다.</p>;
}

/** 성인 확인 전에는 온보딩으로 보낸다 */
export function AgeGate() {
  const path = usePathname();
  const router = useRouter();
  useEffect(() => {
    if (path === "/" || path.startsWith("/onboarding")) return;
    if (!getBirth()) router.replace("/onboarding");
  }, [path, router]);
  return null;
}

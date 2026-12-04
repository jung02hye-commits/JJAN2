"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { star, won } from "@/lib/api";

/* ---------------- bars ---------------- */

export function NavBar({ title, onBack }: { title: string; onBack?: () => void }) {
  const router = useRouter();
  return (
    <div className="navbar">
      <button className="back" aria-label="뒤로" onClick={() => (onBack ? onBack() : window.history.length > 1 ? router.back() : router.push("/home"))}>
        ←
      </button>
      <h1>{title}</h1>
    </div>
  );
}

const TABS = [
  { key: "home", label: "홈", href: "/home" },
  { key: "map", label: "지도", href: "/map" },
  { key: "reservations", label: "예약", href: "/reservations" },
  { key: "my", label: "마이", href: "/my" },
];

export function TabBar({ active }: { active: "home" | "map" | "reservations" | "my" }) {
  return (
    <nav className="fixed-bottom tabbar">
      {TABS.map((t) => (
        <Link key={t.key} href={t.href} className={t.key === active ? "on" : ""}>
          <span className="dot" />
          {t.label}
        </Link>
      ))}
    </nav>
  );
}

export function HomeHeader({ tab }: { tab: "reco" | "browse" }) {
  return (
    <>
      <div className="header">
        <span className="logo">Jan</span>
        <Link href="/search" className="outline-pill" style={{ borderRadius: 999 }}>
          검색
        </Link>
      </div>
      <div className="hometabs">
        <Link href="/home" className={tab === "reco" ? "on" : ""}>맞춤 추천</Link>
        <Link href="/browse" className={tab === "browse" ? "on" : ""}>둘러보기</Link>
      </div>
    </>
  );
}

export function BottomBar({ children, aboveTab = false }: { children: React.ReactNode; aboveTab?: boolean }) {
  return <div className={`fixed-bottom bottombar ${aboveTab ? "above-tab" : ""}`}>{children}</div>;
}

/* ---------------- content ---------------- */

export function Bottle({ src, size, label = "술 사진", style }: { src?: string | null; size?: number; label?: string; style?: React.CSSProperties }) {
  return (
    <div className="ph" style={{ ...(size ? { width: size, height: size } : {}), ...style }}>
      {src ? <img src={src} alt="" /> : label}
    </div>
  );
}

export function Section({ title, sub, more, children }: { title: string; sub?: string; more?: { href: string; label: string }; children: React.ReactNode }) {
  return (
    <section className="stack">
      <div className="between">
        <div className="stack-sm" style={{ gap: 2 }}>
          <h2 className="h-md">{title}</h2>
          {sub && <span className="small">{sub}</span>}
        </div>
        {more && (
          <Link href={more.href} className="muted-link">
            {more.label}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

export function ProductCard({ d, note, priceOverride }: { d: any; note?: string; priceOverride?: number }) {
  return (
    <Link href={`/drinks/${d.slug}`} className="pcard">
      <Bottle src={d.image} />
      <span className="tiny" style={{ color: "#666" }}>{d.meta}</span>
      <span className="name">{d.name}</span>
      <span className="price">{won(priceOverride ?? d.price)}</span>
      <span className="tiny">{note ?? d.note}</span>
    </Link>
  );
}

export function ProductRow({ d, rank, right, sub, href }: { d: any; rank?: number; right?: React.ReactNode; sub?: string; href?: string }) {
  return (
    <Link href={href ?? `/drinks/${d.slug}`} className="prow">
      {rank != null && <span className="rank">{rank}</span>}
      <Bottle src={d.image} label="" />
      <div className="grow stack-sm" style={{ gap: 2 }}>
        <span style={{ fontSize: 15, fontWeight: 500 }}>{d.name}</span>
        <span className="tiny" style={{ color: "#666" }}>{sub ?? d.meta}</span>
      </div>
      {right ?? <span className="price">{won(d.price)}</span>}
    </Link>
  );
}

export function Avatar({ ch, size = 44 }: { ch: string; size?: number }) {
  return (
    <div className="avatar" style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}>
      {ch}
    </div>
  );
}

export function UserRow({ u, sub }: { u: any; sub?: string }) {
  return (
    <Link href={`/users/${u.id}`} className="urow">
      <Avatar ch={u.avatar} />
      <div className="grow stack-sm" style={{ gap: 2 }}>
        <b style={{ fontSize: 15 }}>{u.nickname}</b>
        <span className="tiny" style={{ color: "#666" }}>{sub ?? `같이 평가한 술 ${u.common}개 · 상반된 평가 ${u.conflicting}개`}</span>
      </div>
      <div style={{ textAlign: "right" }}>
        <div style={{ fontSize: 17, fontWeight: 700 }}>{u.percent}%</div>
        <div className="tiny">취향 유사도</div>
      </div>
    </Link>
  );
}

export function TasteBars({ taste }: { taste: Record<string, number> }) {
  const words: Record<number, string> = { 0: "없어요", 1: "거의 없어요", 2: "가벼운 편", 3: "적당해요", 4: "꽤 있어요", 5: "아주 강해요" };
  return (
    <div className="stack">
      {Object.entries(taste || {}).map(([k, v]) => (
        <div key={k} className="taste-row">
          <span>{k}</span>
          <span className="bars">
            {[1, 2, 3, 4, 5].map((i) => (
              <span key={i} className={i <= v ? "on" : ""} />
            ))}
          </span>
          <span className="small">{words[v] ?? ""}</span>
        </div>
      ))}
    </div>
  );
}

export function Scores({ mine, theirs, who }: { mine?: number | null; theirs?: number | null; who: string }) {
  return (
    <div style={{ textAlign: "right", whiteSpace: "nowrap" }}>
      {mine != null && <div style={{ fontWeight: 700, fontSize: 14 }}>나 {star(mine)}</div>}
      <div className="small">{who} {star(theirs)}</div>
    </div>
  );
}

export function Legal() {
  return <p className="legal">지나친 음주는 건강을 해칩니다. 19세 미만 청소년에게 판매할 수 없어요.</p>;
}

export function Loading({ error }: { error?: string | null }) {
  return <div className="loading">{error ? <span className="error">{error}</span> : "불러오는 중..."}</div>;
}

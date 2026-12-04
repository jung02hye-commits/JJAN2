"use client";
// 00 스플래시: 와인잔이 흔들리다가 림에서 반짝, 이후 온보딩(또는 홈)으로 이동
import { useRouter } from "next/navigation";
import { useEffect } from "react";

const STAR = "M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0 Z";

export default function Splash() {
  const router = useRouter();
  const next = () => router.replace(localStorage.getItem("jan_age_ok") ? "/home" : "/onboarding");
  useEffect(() => {
    const t = setTimeout(next, 2600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <main className="splash" onClick={next} aria-label="Jan 시작 화면">
      <svg width="120" height="200" viewBox="0 0 120 200" fill="none" aria-hidden="true">
        <g className="glass">
          <path d="M31 64 C44 60 74 68 89 62 C88 86 78 100 60 105 C42 100 32 86 31 64 Z" fill="#222" />
          <path d="M33 16 C25 44 24 88 60 106 C96 88 95 44 87 16 Z" stroke="#222" strokeWidth="3" strokeLinejoin="round" />
          <path d="M60 106 L60 170" stroke="#222" strokeWidth="3" strokeLinecap="round" />
          <path d="M38 172 C50 168 70 168 82 172" stroke="#222" strokeWidth="3" strokeLinecap="round" />
          <g transform="translate(78 -2)">
            <path className="sparkle" d={STAR} fill="#222" />
          </g>
          <g transform="translate(98 26) scale(0.4)">
            <path className="sparkle small" d={STAR} fill="#222" />
          </g>
        </g>
      </svg>
      <div className="name">Jan</div>
      <div className="tagline">오늘 자리에 맞는 한 병, 잔</div>
    </main>
  );
}

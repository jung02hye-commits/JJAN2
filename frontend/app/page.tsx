"use client";

// 00 스플래시 → 01 성인 확인 (이미 확인했으면 02 홈)
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { getBirth } from "@/lib/api";

export default function Splash() {
  const router = useRouter();
  useEffect(() => {
    const t = setTimeout(() => router.replace(getBirth() ? "/home" : "/onboarding"), 1600);
    return () => clearTimeout(t);
  }, [router]);
  return (
    <main className="splash">
      <span className="logo">Jan</span>
      <p className="callout">오늘 자리에 맞는 한 병, 잔</p>
    </main>
  );
}

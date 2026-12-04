"use client";
// 01-1 생년월일 확인 완료
import Link from "next/link";
import { BottomBar } from "@/components/ui";

export default function Welcome() {
  return (
    <main className="page with-bottom" style={{ minHeight: "100dvh", justifyContent: "center", alignItems: "center", textAlign: "center", gap: 12 }}>
      <svg width="72" height="72" viewBox="0 0 72 72" aria-hidden="true">
        <circle cx="36" cy="36" r="36" fill="#222" />
        <path d="M23 37 L32 46 L50 27" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <h1 className="h-lg" style={{ marginTop: 8 }}>생년월일 입력이 완료되었어요</h1>
      <p className="sub">이제 오늘 자리에 맞는 술을 골라볼까요?</p>
      <BottomBar>
        <Link href="/home" className="btn">술 고르러 가기</Link>
      </BottomBar>
    </main>
  );
}

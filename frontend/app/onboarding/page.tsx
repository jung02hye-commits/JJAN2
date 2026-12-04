"use client";

// 01 성인 확인 · 온보딩 → 01-1 생년월일 확인 완료
import { useRouter } from "next/navigation";
import { useState } from "react";
import { setBirth } from "@/lib/api";

function parse(input: string): Date | null {
  const d = input.replace(/\D/g, "");
  if (d.length !== 8) return null;
  const y = +d.slice(0, 4), m = +d.slice(4, 6), day = +d.slice(6, 8);
  const date = new Date(Date.UTC(y, m - 1, day));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== day || y < 1900) return null;
  return date;
}

function isAdult(b: Date): boolean {
  const now = new Date(Date.now() + 9 * 3600 * 1000); // KST
  let age = now.getUTCFullYear() - b.getUTCFullYear();
  if (now.getUTCMonth() < b.getUTCMonth() || (now.getUTCMonth() === b.getUTCMonth() && now.getUTCDate() < b.getUTCDate())) age--;
  return age >= 19;
}

function format(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 8);
  return [d.slice(0, 4), d.slice(4, 6), d.slice(6, 8)].filter(Boolean).join(" . ");
}

export default function Onboarding() {
  const router = useRouter();
  const [birth, setB] = useState("");
  const [terms, setTerms] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const date = parse(birth);
  const ready = !!date && terms && privacy;

  function submit() {
    if (!date) return setError("생년월일 8자리를 정확히 입력해 주세요.");
    if (!isAdult(date)) return setError("만 19세 이상만 이용할 수 있어요.");
    setBirth(date.toISOString().slice(0, 10));
    setDone(true);
  }

  if (done) {
    return (
      <main className="screen" style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 12, minHeight: "100vh" }}>
        <span aria-hidden="true" style={{ width: 64, height: 64, borderRadius: 32, background: "var(--green)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32 }}>✓</span>
        <h1 className="title1">생년월일 입력이 완료되었어요</h1>
        <p className="body muted">이제 오늘 자리에 맞는 술을 골라볼까요?</p>
        <div className="bottom-bar"><div><button className="btn btn-primary btn-block" onClick={() => router.replace("/home")}>술 고르러 가기</button></div></div>
      </main>
    );
  }

  return (
    <main className="screen" style={{ paddingTop: 48 }}>
      <div className="stack" style={{ gap: 8 }}>
        <span className="title2 accent">Jan</span>
        <h1 className="title1">반가워요!<br />먼저 생년월일을 알려주세요</h1>
        <p className="subhead muted">만 19세 이상만 이용할 수 있어요.</p>
      </div>

      <label style={{ display: "block", marginTop: 32 }}>
        <span className="footnote muted" style={{ display: "block", margin: "0 4px 8px" }}>생년월일</span>
        <input className="field-input" inputMode="numeric" autoComplete="bday" placeholder="YYYY . MM . DD" value={birth}
          onChange={(e) => { setB(format(e.target.value)); setError(""); }} />
      </label>
      {error && <p className="error" role="alert">{error}</p>}

      <div className="card" style={{ marginTop: 24, padding: "4px 16px" }}>
        <label className="check-row"><input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} /><span className="body">서비스 이용약관 동의 (필수)</span></label>
        <label className="check-row" style={{ borderTop: "1px solid var(--separator)" }}><input type="checkbox" checked={privacy} onChange={(e) => setPrivacy(e.target.checked)} /><span className="body">개인정보 처리방침 동의 (필수)</span></label>
      </div>
      <p className="footnote muted" style={{ margin: "12px 4px" }}>매장에서 술을 받을 때 신분증을 한 번 더 확인해요.</p>

      <div className="bottom-bar"><div><button className="btn btn-primary btn-block" disabled={!ready} onClick={submit}>시작하기</button></div></div>
    </main>
  );
}

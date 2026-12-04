"use client";
// 01 성인 확인 · 온보딩
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BottomBar } from "@/components/ui";
import { post } from "@/lib/api";

function toIso(v: string) {
  const digits = v.replace(/\D/g, "");
  if (digits.length !== 8) return null;
  const iso = `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6, 8)}`;
  return isNaN(Date.parse(iso)) ? null : iso;
}

export default function Onboarding() {
  const router = useRouter();
  const [birth, setBirth] = useState("");
  const [terms, setTerms] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const iso = toIso(birth);

  const onChange = (v: string) => {
    const d = v.replace(/\D/g, "").slice(0, 8);
    setBirth([d.slice(0, 4), d.slice(4, 6), d.slice(6, 8)].filter(Boolean).join(" . "));
  };

  const submit = async () => {
    if (!iso) return;
    setBusy(true);
    setError(null);
    try {
      const r = await post("/age", { birth_date: iso });
      if (!r.ok) return setError(r.message);
      localStorage.setItem("jan_age_ok", "1");
      router.push("/welcome");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="page with-bottom" style={{ paddingTop: 40 }}>
      <div className="ph" style={{ width: 64, height: 64, fontSize: 13 }}>로고</div>
      <h1 className="h-xl">반가워요! 먼저 생년월일을 알려주세요</h1>
      <p className="sub" style={{ marginTop: -16 }}>19세 미만은 이용할 수 없어요.</p>
      <div className="stack">
        <input className="input" inputMode="numeric" placeholder="YYYY . MM . DD" value={birth} onChange={(e) => onChange(e.target.value)} aria-label="생년월일" />
        <label className="check"><input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} />서비스 이용약관 동의 (필수)</label>
        <label className="check"><input type="checkbox" checked={privacy} onChange={(e) => setPrivacy(e.target.checked)} />개인정보 처리방침 동의 (필수)</label>
        <div className="notice">매장에서 술을 받을 때 신분증을 한 번 더 확인해요.</div>
        {error && <p className="error">{error}</p>}
      </div>
      <BottomBar>
        <button className="btn" disabled={!iso || !terms || !privacy || busy} onClick={submit}>시작하기</button>
      </BottomBar>
    </main>
  );
}

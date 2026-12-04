"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { BottomBar, Button, Content, Footer, Placeholder } from "@/components/ui";
import { api } from "@/lib/api";
import { setUserId } from "@/lib/user";
import p from "../pages.module.css";

/** "19990213" → "1999 . 02 . 13" */
function formatBirth(raw: string) {
  const d = raw.replace(/\D/g, "").slice(0, 8);
  const parts = [d.slice(0, 4), d.slice(4, 6), d.slice(6, 8)].filter(Boolean);
  return parts.join(" . ");
}

function parseBirth(value: string): string | null {
  const d = value.replace(/\D/g, "");
  if (d.length !== 8) return null;
  const y = +d.slice(0, 4), m = +d.slice(4, 6), day = +d.slice(6, 8);
  const dt = new Date(Date.UTC(y, m - 1, day));
  if (y < 1900 || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== day) return null;
  return `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`;
}

export default function OnboardingPage() {
  const router = useRouter();
  const [birth, setBirth] = useState("");
  const [terms, setTerms] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const iso = parseBirth(birth);
  const canSubmit = !!iso && terms && privacy && !busy;

  async function submit() {
    if (!iso) return;
    setBusy(true);
    setError(null);
    try {
      const user = await api<{ id: number }>("/users", {
        method: "POST",
        json: { birthdate: iso, agreed_terms: terms, agreed_privacy: privacy },
      });
      setUserId(user.id);
      router.replace("/");
    } catch (e) {
      setError(e instanceof Error ? e.message : "문제가 생겼어요.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Content style={{ paddingTop: 32, gap: 20 }}>
        <Placeholder label="로고" width={64} height={64} />
        <h1 className={p.h1}>
          반가워요!
          <br />
          먼저 생년월일을 알려주세요
        </h1>
        <p className={p.lead}>만 19세 이상만 이용할 수 있어요.</p>
        <input
          className={p.field}
          inputMode="numeric"
          autoComplete="bday"
          placeholder="YYYY . MM . DD"
          aria-label="생년월일"
          value={birth}
          onChange={(e) => setBirth(formatBirth(e.target.value))}
        />
        <label className={p.check}>
          <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
          <span className={p.checkBox}>{terms && "✓"}</span>
          서비스 이용약관 동의 (필수)
        </label>
        <label className={p.check}>
          <input type="checkbox" checked={privacy} onChange={(e) => setPrivacy(e.target.checked)} />
          <span className={p.checkBox}>{privacy && "✓"}</span>
          개인정보 처리방침 동의 (필수)
        </label>
        <p className={p.notice}>매장에서 술을 받을 때 신분증을 한 번 더 확인해요.</p>
        {error && <p className={p.error}>{error}</p>}
      </Content>
      <Footer>
        <BottomBar>
          <Button disabled={!canSubmit} onClick={submit}>
            {busy ? "확인 중…" : "시작하기"}
          </Button>
        </BottomBar>
      </Footer>
    </>
  );
}

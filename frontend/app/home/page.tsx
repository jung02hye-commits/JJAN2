"use client";

// 02 홈 · 맞춤 추천
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Chip, HomeHeader, TabBar } from "@/components/ui";
import { api, Theme } from "@/lib/api";
import { Answers, EMPTY, Key, loadAnswers, QUESTIONS, saveAnswers, toBody } from "@/lib/reco";

export default function Home() {
  const router = useRouter();
  const [a, setA] = useState<Answers>(EMPTY);
  const [count, setCount] = useState<number | null>(null);
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    setA(loadAnswers());
    api<{ themes: Theme[] }>("/home").then((h) => setTheme(h.themes[0] ?? null)).catch(() => {});
  }, []);

  useEffect(() => {
    saveAnswers(a);
    const t = setTimeout(() => {
      api<{ match_count: number }>("/recommend", { method: "POST", body: JSON.stringify(toBody(a)) })
        .then((r) => setCount(r.match_count))
        .catch(() => setCount(null));
    }, 200);
    return () => clearTimeout(t);
  }, [a]);

  function toggle(key: Key, value: string, max: number) {
    setA((prev) => {
      const cur = prev[key];
      if (cur.includes(value)) return { ...prev, [key]: cur.filter((v) => v !== value) };
      return { ...prev, [key]: max === 1 ? [value] : [...cur, value].slice(-max) };
    });
  }

  return (
    <main className="screen" style={{ paddingBottom: 220 }}>
      <HomeHeader active="reco" />

      <div className="stack" style={{ gap: 4, marginTop: 24 }}>
        <h1 className="title2">어떤 자리에 가져가요?</h1>
        <p className="subhead muted">원하는 것만 골라도 돼요. 건너뛰어도 괜찮아요.</p>
      </div>

      <div className="card" style={{ marginTop: 16, padding: "2px 20px" }}>
        {QUESTIONS.map((q) => (
          <fieldset key={q.key} className="q-block" style={{ border: 0, margin: 0, borderBottom: q.key === "tastes" ? 0 : undefined }}>
            <legend className="hstack" style={{ width: "100%", padding: 0, marginBottom: 10 }}>
              <span className="headline">{q.label}</span>
              <span className="footnote muted">{q.max === 1 ? "1개" : `최대 ${q.max}개`}</span>
            </legend>
            <div className="chips">
              {q.options.map((o) => (
                <Chip key={o} label={o} on={a[q.key].includes(o)} onClick={() => toggle(q.key, o, q.max)} />
              ))}
            </div>
          </fieldset>
        ))}
      </div>

      {theme && (
        <Link href={`/themes/${theme.id}`} className="card" style={{ display: "block", marginTop: 16, background: theme.color, color: "#fff" }}>
          <p className="footnote" style={{ opacity: 0.9 }}>이번 주 테마</p>
          <p className="title3" style={{ marginTop: 4 }}>{theme.title}</p>
        </Link>
      )}

      <div className="bottom-bar" style={{ bottom: 96, background: "transparent", border: 0, backdropFilter: "none", WebkitBackdropFilter: "none" }}>
        <div>
          <p className="footnote muted" style={{ textAlign: "center" }} aria-live="polite">{count === null ? " " : `조건에 맞는 술 ${count}개`}</p>
          <button className="btn btn-primary btn-block" onClick={() => router.push("/recommend")} style={{ boxShadow: "var(--glass-shadow)" }}>3병 추천 받기</button>
        </div>
      </div>
      <TabBar />
    </main>
  );
}

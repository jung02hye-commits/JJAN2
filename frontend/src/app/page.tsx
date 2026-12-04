"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { BottomBar, Button, Chip, Chips, Content, Footer, HomeHeader, LoadState, Placeholder, TabBar } from "@/components/ui";
import { api } from "@/lib/api";
import { useApi, useRequireUser } from "@/lib/hooks";
import { fromQuery, toPayload, toQuery, type Selection } from "@/lib/selection";
import type { Question } from "@/lib/types";
import p from "./pages.module.css";

type Options = { questions: Question[] };
type Home = { themes: { id: number; title: string; index: number; total: number }[] };

function SituationScreen() {
  const ready = useRequireUser();
  const router = useRouter();
  const params = useSearchParams();
  const { data, error, reload } = useApi<Options>(ready ? "/options" : null);
  const { data: home } = useApi<Home>(ready ? "/home" : null);
  const [sel, setSel] = useState<Selection>(() => fromQuery(new URLSearchParams(params.toString())));
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    if (!ready) return;
    let alive = true;
    api<{ count: number }>("/recommendations/count", { method: "POST", json: toPayload(sel) })
      .then((r) => alive && setCount(r.count))
      .catch(() => alive && setCount(null));
    return () => {
      alive = false;
    };
  }, [sel, ready]);

  function toggle(q: Question, option: string) {
    setSel((prev) => {
      const cur = prev[q.key] ?? [];
      let next: string[];
      if (cur.includes(option)) next = cur.filter((o) => o !== option);
      else if (q.max === 1) next = [option];
      else next = [...cur, option].slice(-q.max); // drop the oldest when over the limit
      return { ...prev, [q.key]: next };
    });
  }

  const theme = home?.themes[0];

  return (
    <>
      <HomeHeader active="situation" />
      {!data ? (
        <LoadState error={error} onRetry={reload} />
      ) : (
        <Content style={{ paddingTop: 12, gap: 28 }}>
          <div className={p.titleBlock}>
            <h1 className={p.h1}>어떤 자리에 가져가요?</h1>
            <p className={p.sub15}>원하는 것만 골라도 돼요. 건너뛰어도 괜찮아요.</p>
          </div>

          {data.questions.map((q) => (
            <section key={q.key} className={p.question}>
              <div className={p.qHead}>
                <h2 className={p.qTitle}>{q.title}</h2>
                <span className={p.qMax}>{q.max === 1 ? "1개" : `최대 ${q.max}개`}</span>
              </div>
              <Chips>
                {q.options.map((o) => (
                  <Chip key={o} label={o} selected={sel[q.key]?.includes(o)} onClick={() => toggle(q, o)} />
                ))}
              </Chips>
            </section>
          ))}

          {theme && (
            <Link href={`/themes/${theme.id}`} className={p.themeCard}>
              <Placeholder width={56} height={56} />
              <span className={p.col2}>
                <span className={p.themeLabel}>이번 주 테마</span>
                <span className={p.themeTitle}>{theme.title}</span>
              </span>
            </Link>
          )}
        </Content>
      )}
      <Footer>
      <BottomBar note={count === null ? " " : `조건에 맞는 술 ${count}개`}>
        <Button disabled={!data} onClick={() => router.push(`/recommend?${toQuery(sel)}`)}>
          3병 추천 받기
        </Button>
      </BottomBar>
      <TabBar active="home" />
      </Footer>
    </>
  );
}

export default function Page() {
  return (
    <Suspense>
      <SituationScreen />
    </Suspense>
  );
}

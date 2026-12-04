"use client";
// 17 마이 · 내 취향
import Link from "next/link";
import { Avatar, Loading, ProductRow, Section, TabBar, UserRow } from "@/components/ui";
import { star, useApi } from "@/lib/api";

export default function My() {
  const { data: me, error } = useApi("/me");
  return (
    <>
      <div className="header"><span className="h-lg">마이</span></div>
      {!me ? (
        <Loading error={error} />
      ) : (
        <main className="page with-tab">
          <div className="row" style={{ gap: 14 }}>
            <Avatar ch={me.avatar} size={64} />
            <div className="stack-sm" style={{ gap: 2 }}>
              <b style={{ fontSize: 20 }}>{me.nickname}</b>
              <span className="small">평가 {me.rating_count}개 · 픽업 {me.pickup_count}번</span>
            </div>
          </div>
          <div className="box">
            <span className="small" style={{ fontWeight: 700 }}>내 취향</span>
            <b style={{ fontSize: 17 }}>{me.summary.sentence}</b>
            <div className="chips">{me.summary.liked.map((t: string) => <span key={t} className="pill">#{t}</span>)}</div>
            <span className="tiny" style={{ marginTop: 4 }}>별점 분포 · 평균 {star(me.average)}</span>
            {me.distribution.map((b: any) => (
              <div key={b.star} className="row" style={{ gap: 8 }}>
                <span className="tiny" style={{ width: 24 }}>★{b.star}</span>
                <div className="track grow"><div style={{ width: `${Math.max(2, b.ratio * 100)}%` }} /></div>
                <span className="tiny" style={{ width: 16, textAlign: "right" }}>{b.count}</span>
              </div>
            ))}
          </div>
          <Section title="나와 취향이 비슷한 사람" sub="같은 술에 비슷한 별점을 준 사람들이에요">
            {me.similar_users.map((u: any) => <UserRow key={u.id} u={u} />)}
          </Section>
          <Section title="최근 평가한 술">
            {me.ratings.map((d: any) => <ProductRow key={d.slug} d={d} right={<b style={{ fontSize: 14 }}>{star(d.my_score)}</b>} />)}
          </Section>
          <Link href="/rate" className="card" style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <div className="stack-sm" style={{ gap: 2 }}><b>마셔본 술 평가하기</b><span className="tiny">많이 평가할수록 취향 유사도가 정확해져요</span></div>
            <span style={{ fontSize: 22, color: "#aaa" }}>›</span>
          </Link>
        </main>
      )}
      <TabBar active="my" />
    </>
  );
}

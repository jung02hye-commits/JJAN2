"use client";
// 18 취향 프로필 (왓챠피디아형 취향 비교)
import { useState } from "react";
import { Avatar, Legal, Loading, NavBar, ProductCard, ProductRow, Scores, Section, TabBar } from "@/components/ui";
import { star, useApi } from "@/lib/api";

export default function UserTaste({ params }: { params: { id: string } }) {
  const { data: u, error } = useApi(`/users/${params.id}`);
  const [following, setFollowing] = useState(false);
  if (!u) return (<><NavBar title="취향 프로필" /><Loading error={error} /><TabBar active="my" /></>);
  const who = u.nickname.slice(-1);

  return (
    <>
      <NavBar title="취향 프로필" />
      <main className="page with-tab">
        <div className="row" style={{ gap: 14 }}>
          <Avatar ch={u.avatar} size={64} />
          <div className="grow stack-sm" style={{ gap: 2 }}>
            <b style={{ fontSize: 20 }}>{u.nickname}</b>
            <span className="small">평가 {u.rating_count}개{u.bio ? ` · ${u.bio}` : ""}</span>
          </div>
          <button className={`outline-pill ${following ? "" : "on"}`} style={{ borderRadius: 999 }} onClick={() => setFollowing((f) => !f)}>
            {following ? "팔로잉" : "팔로우"}
          </button>
        </div>

        <div className="box" style={{ gap: 12 }}>
          <div className="row" style={{ alignItems: "baseline", gap: 8 }}>
            <span className="big-number">{u.similarity}%</span>
            <span className="small" style={{ fontWeight: 500 }}>나와 취향 유사도</span>
          </div>
          <div className="track"><div style={{ width: `${u.similarity}%` }} /></div>
          <span style={{ fontSize: 13 }}>{u.headline} {u.their_summary.sentence}.</span>
          <div className="stats">
            <div className="stat"><b>{u.similar_count}개</b><span className="tiny">비슷한 평가</span></div>
            <div className="stat"><b>{u.conflicting_count}개</b><span className="tiny">상반된 평가</span></div>
            <div className="stat"><b>{u.loved_unseen_count}개</b><span className="tiny">안 마신 인생술</span></div>
          </div>
        </div>

        {u.loved_unseen.length > 0 && (
          <Section title="내가 아직 안 마셔본 이 사람의 인생 술" sub={`${u.nickname}님이 ★4.0 이상 준 술 · 예상 별점은 내 취향 기준이에요`}>
            <div className="hscroll">
              {u.loved_unseen.map((d: any) => (
                <ProductCard key={d.slug} d={d} note={`${who} ${star(d.their_score)} · 예상 ${star(d.predicted)}`} />
              ))}
            </div>
          </Section>
        )}
        {u.disliked.length > 0 && (
          <Section title="이 사람이 별로였던 술" sub="나도 피하는 게 좋을 수 있어요">
            {u.disliked.map((d: any) => (
              <ProductRow key={d.slug} d={d} right={<Scores mine={d.my_score} theirs={d.their_score} who={who} />} />
            ))}
          </Section>
        )}
        {u.conflicting.length > 0 && (
          <Section title="평가가 상반된 술" sub="둘의 취향이 갈리는 지점이에요">
            {u.conflicting.map((d: any) => (
              <ProductRow key={d.slug} d={d} sub={`${d.meta} · ${d.label}`} right={<Scores mine={d.my_score} theirs={d.their_score} who={who} />} />
            ))}
          </Section>
        )}
        {u.both_liked.length > 0 && (
          <Section title="둘 다 좋아한 술">
            {u.both_liked.map((d: any) => (
              <ProductRow key={d.slug} d={d} right={<Scores mine={d.my_score} theirs={d.their_score} who={who} />} />
            ))}
          </Section>
        )}
        <Legal />
      </main>
      <TabBar active="my" />
    </>
  );
}

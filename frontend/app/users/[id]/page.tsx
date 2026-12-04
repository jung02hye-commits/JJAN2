"use client";

// 유저 페이지 — 취향 일치도 · 둘 다 좋아한 술 · 이 사람이 좋아한(내가 안 마셔본) 술 · 별로였던 술 · 평가가 갈린 술
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { StarDisplay } from "@/components/Stars";
import { Avatar, NavBar, Photo, TabBar, Thumb } from "@/components/ui";
import { api, deviceId, RatedProduct, scoreText, UserPage } from "@/lib/api";

function Shelf({ title, desc, items, show }: { title: string; desc?: string; items: RatedProduct[]; show: "theirs" | "both" }) {
  if (!items.length) return null;
  return (
    <section>
      <div className="section-head" style={{ flexDirection: "column", alignItems: "flex-start", gap: 2 }}>
        <h2 className="title3">{title} <span className="subhead muted">{items.length}</span></h2>
        {desc && <span className="footnote muted">{desc}</span>}
      </div>
      <div className="hscroll">
        {items.map((x) => (
          <Link key={x.product.id} href={`/products/${x.product.id}`} className="pcard" style={{ width: 132 }}>
            <Photo color={x.product.color} src={x.product.image} label={x.product.name} height={150} />
            <span className="subhead ellipsis" style={{ fontWeight: 600 }}>{x.product.name}</span>
            {show === "both" && x.my_score != null ? (
              <span className="caption muted">나 {scoreText(x.my_score)} · 이 사람 {scoreText(x.their_score)}</span>
            ) : (
              <span className="hstack" style={{ gap: 4 }}><StarDisplay value={x.their_score ?? 0} size={13} /><span className="caption muted">{scoreText(x.their_score)}</span></span>
            )}
          </Link>
        ))}
      </div>
    </section>
  );
}

export default function UserProfile() {
  const { id } = useParams<{ id: string }>();
  const [u, setU] = useState<UserPage | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<UserPage>(`/users/${id}?device_id=${deviceId()}`).then(setU).catch((e) => setError(e.message));
  }, [id]);

  if (!u) return <main className="screen"><NavBar title="프로필" />{error ? <p className="error">{error}</p> : <p className="footnote muted">불러오는 중…</p>}</main>;

  const name = u.is_me ? "나" : u.user.nickname;

  return (
    <main className="screen">
      <NavBar title={u.is_me ? "내 평가" : "프로필"} />

      <section className="card" style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
        <Avatar id={u.user.id} name={u.user.nickname} size={72} />
        <h1 className="title2">{u.user.nickname}{u.user.is_sample && <span className="badge gray" style={{ marginLeft: 6, verticalAlign: "middle" }}>샘플</span>}</h1>
        {u.user.bio && <p className="subhead muted">{u.user.bio}</p>}
        <div className="grid" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))", width: "100%", marginTop: 8 }}>
          <div><p className="title3">{u.user.rating_count}</p><p className="caption muted">평가</p></div>
          <div><p className="title3">{scoreText(u.avg_score)}</p><p className="caption muted">평균 별점</p></div>
          <div><p className="title3">{u.favorite_category ?? "-"}</p><p className="caption muted">가장 좋아하는 주종</p></div>
        </div>
      </section>

      {!u.is_me && (
        <section className="card" style={{ marginTop: 12 }}>
          {u.match == null ? (
            <p className="body">함께 평가한 술이 {u.common_count}개라 아직 일치도를 계산할 수 없어요. <Link href="/rate" className="accent">더 평가하기</Link></p>
          ) : (
            <>
              <div className="hstack" style={{ alignItems: "baseline" }}>
                <span className="headline spacer">나와의 취향 일치도</span>
                <span className="match" style={{ fontSize: 34, lineHeight: "41px" }}>{u.match}%</span>
              </div>
              <div style={{ height: 8, borderRadius: 4, background: "var(--fill-1)", marginTop: 10, overflow: "hidden" }} aria-hidden="true">
                <div style={{ width: `${u.match}%`, height: 8, background: "var(--accent)", borderRadius: 4 }} />
              </div>
              <p className="footnote muted" style={{ marginTop: 8 }}>함께 평가한 술 {u.common_count}개의 별점 차이로 계산했어요.</p>
            </>
          )}
        </section>
      )}

      {!u.is_me && (
        <>
          <Shelf title="둘 다 좋아한 술" desc="나도 이 사람도 별 4개 이상" items={u.both_liked} show="both" />
          <Shelf title={`${name}님이 좋아했는데 아직 안 마셔본 술`} desc="취향이 비슷하다면 다음 한 병으로 좋아요" items={u.their_liked_new} show="theirs" />
          <Shelf title={`${name}님에게는 별로였던 술`} desc="별 2개 이하" items={u.their_disliked} show="theirs" />
          {u.conflicts.length > 0 && (
            <section>
              <div className="section-head" style={{ flexDirection: "column", alignItems: "flex-start", gap: 2 }}>
                <h2 className="title3">평가가 갈린 술 <span className="subhead muted">{u.conflicts.length}</span></h2>
                <span className="footnote muted">별점이 2.5개 이상 차이 나요</span>
              </div>
              <div className="group">
                {u.conflicts.map((x) => (
                  <Link key={x.product.id} href={`/products/${x.product.id}`} className="row">
                    <Thumb p={x.product} />
                    <span className="row-main"><span className="headline ellipsis">{x.product.name}</span></span>
                    <span className="vs" style={{ width: 132 }}>
                      <span><span className="caption muted" style={{ display: "block" }}>나</span><span className="headline">{scoreText(x.my_score)}</span></span>
                      <span className="caption muted">vs</span>
                      <span><span className="caption muted ellipsis" style={{ display: "block", maxWidth: 56 }}>{u.user.nickname}</span><span className="headline">{scoreText(x.their_score)}</span></span>
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}
          {u.match != null && !u.both_liked.length && !u.conflicts.length && <p className="footnote muted" style={{ margin: "16px 4px" }}>함께 평가한 술이 더 많아지면 비교 결과가 더 풍성해져요.</p>}
        </>
      )}

      <h2 className="title3" style={{ margin: "28px 4px 10px" }}>{u.is_me ? "내가 평가한 술" : `${name}님이 평가한 술`} <span className="subhead muted">{u.all_rated.length}</span></h2>
      {u.all_rated.length === 0 && <p className="footnote muted" style={{ margin: "0 4px" }}>아직 평가가 없어요.{u.is_me && <> <Link href="/rate" className="accent">평가하러 가기</Link></>}</p>}
      <div className="group">
        {u.all_rated.map((x) => (
          <Link key={x.product.id} href={`/products/${x.product.id}`} className="row">
            <Thumb p={x.product} />
            <span className="row-main"><span className="headline ellipsis">{x.product.name}</span><span className="footnote muted">{x.product.category}</span></span>
            <span className="hstack" style={{ gap: 6 }}><StarDisplay value={x.their_score ?? 0} size={14} /><span className="subhead" style={{ fontWeight: 600, width: 28, textAlign: "right" }}>{scoreText(x.their_score)}</span></span>
          </Link>
        ))}
      </div>
      <TabBar />
    </main>
  );
}

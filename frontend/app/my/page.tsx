"use client";

// 마이 — 내 프로필 · 취향 비슷한 사람 · 내 평가
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Avatar, Icon, TabBar } from "@/components/ui";
import { api, clearBirth, deviceId, getBirth, SimilarOut, UserOut } from "@/lib/api";

export default function My() {
  const router = useRouter();
  const [me, setMe] = useState<UserOut | null>(null);
  const [similar, setSimilar] = useState<SimilarOut | null>(null);
  const [editing, setEditing] = useState(false);
  const [nick, setNick] = useState("");
  const [bio, setBio] = useState("");
  const [birth, setB] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setB(getBirth());
    api<UserOut>(`/me?device_id=${deviceId()}`).then((u) => { setMe(u); setNick(u.nickname); setBio(u.bio); }).catch((e) => setError(e.message));
    api<SimilarOut>(`/taste/similar?device_id=${deviceId()}`).then(setSimilar).catch(() => {});
  }, []);

  async function save() {
    try {
      const u = await api<UserOut>(`/me?device_id=${deviceId()}`, { method: "PATCH", body: JSON.stringify({ nickname: nick, bio }) });
      setMe(u);
      setEditing(false);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <main className="screen">
      <h1 className="large-title" style={{ margin: "12px 0 16px" }}>마이</h1>
      {error && <p className="error">{error}</p>}

      {me && (
        <section className="card">
          {editing ? (
            <div className="stack">
              <label className="stack" style={{ gap: 6 }}><span className="footnote muted">닉네임 (12자)</span><input className="search" style={{ fontSize: 17 }} maxLength={12} value={nick} onChange={(e) => setNick(e.target.value)} /></label>
              <label className="stack" style={{ gap: 6 }}><span className="footnote muted">한 줄 소개 (40자)</span><input className="search" style={{ fontSize: 17 }} maxLength={40} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="예: 달달한 와인 좋아해요" /></label>
              <div className="hstack"><button className="btn btn-secondary btn-sm" onClick={() => setEditing(false)}>취소</button><button className="btn btn-primary btn-sm" disabled={!nick.trim()} onClick={save}>저장</button></div>
            </div>
          ) : (
            <div className="hstack" style={{ gap: 12 }}>
              <Avatar id={me.id} name={me.nickname} size={56} />
              <div className="row-main">
                <span className="title3">{me.nickname}</span>
                <span className="subhead muted">{me.bio || "한 줄 소개를 남겨 보세요"}</span>
              </div>
              <button className="btn btn-tinted btn-sm" onClick={() => setEditing(true)}>수정</button>
            </div>
          )}
          <div className="grid" style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))", marginTop: 16 }}>
            <Link href={`/users/${me.id}`} className="card" style={{ background: "var(--fill-3)", padding: 14 }}>
              <p className="footnote muted">내 평가</p><p className="title2">{me.rating_count}</p>
            </Link>
            <Link href="/rate" className="card" style={{ background: "var(--fill-3)", padding: 14 }}>
              <p className="footnote muted">평가하기</p><p className="headline accent" style={{ marginTop: 6 }}>별점 남기기 →</p>
            </Link>
          </div>
        </section>
      )}

      <div className="section-head"><h2 className="title3">나와 취향이 비슷한 사람</h2></div>
      {similar && similar.need > 0 && (
        <div className="card">
          <p className="body">{similar.need}개만 더 평가하면 취향이 비슷한 사람을 찾아 드려요.</p>
          <Link href="/rate" className="btn btn-primary btn-sm" style={{ marginTop: 12 }}>평가하러 가기</Link>
        </div>
      )}
      {similar && similar.need === 0 && similar.users.length === 0 && <p className="footnote muted" style={{ margin: "0 4px" }}>아직 함께 평가한 술이 3개 이상인 사람이 없어요. 조금 더 평가해 보세요.</p>}
      {similar && similar.need === 0 && similar.users.length > 0 && (
        <div className="group">
          {similar.users.slice(0, 8).map((s) => (
            <Link key={s.user.id} href={`/users/${s.user.id}`} className="row">
              <Avatar id={s.user.id} name={s.user.nickname} />
              <span className="row-main">
                <span className="headline">{s.user.nickname}{s.user.is_sample && <span className="badge gray" style={{ marginLeft: 6, height: 20, fontSize: 11 }}>샘플</span>}</span>
                <span className="footnote muted ellipsis">{s.both_liked.length ? `둘 다 좋아한 술 · ${s.both_liked.join(", ")}` : `함께 평가한 술 ${s.common_count}개`}</span>
              </span>
              <span style={{ textAlign: "right" }}>
                <span className="match title3" style={{ display: "block" }}>{s.match}%</span>
                <span className="caption muted">취향 일치</span>
              </span>
            </Link>
          ))}
        </div>
      )}

      <div className="section-head"><h2 className="title3">설정</h2></div>
      <div className="group">
        <div className="row"><span className="row-main"><span className="body">성인 확인</span><span className="footnote muted">{birth ? `생년월일 ${birth.replaceAll("-", ". ")}` : "확인 전"}</span></span><span className={`badge ${birth ? "green" : "gray"}`}>{birth ? "완료" : "필요"}</span></div>
        <button className="row" style={{ width: "100%", border: 0, background: "transparent", textAlign: "left" }} onClick={() => { clearBirth(); router.replace("/onboarding"); }}>
          <span className="row-main"><span className="body" style={{ color: "var(--red-text)" }}>성인 확인 다시 하기 (테스트용)</span></span><Icon name="chevron" size={18} />
        </button>
      </div>
      <TabBar />
    </main>
  );
}

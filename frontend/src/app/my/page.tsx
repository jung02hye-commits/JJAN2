"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Avatar, Badge, Button, Content, Footer, SectionHead, TabBar, Toast } from "@/components/ui";
import { api } from "@/lib/api";
import { useApi, useLikes, useRequireUser, useToast } from "@/lib/hooks";
import type { SimilarUsers, UserSummary } from "@/lib/types";
import { clearUser } from "@/lib/user";
import p from "../pages.module.css";

type Me = UserSummary & { birthdate: string };

/** 마이 탭 — 내 프로필 · 나와 취향이 비슷한 사람 (왓챠피디아 레퍼런스) */
export default function MyPage() {
  const ready = useRequireUser();
  const router = useRouter();
  const { data, setData } = useApi<Me>(ready ? "/users/me" : null);
  const { data: similar } = useApi<SimilarUsers>(ready ? "/taste/similar" : null);
  const { likes } = useLikes();
  const [editing, setEditing] = useState(false);
  const [nickname, setNickname] = useState("");
  const [bio, setBio] = useState("");
  const [toast, setToast] = useToast();

  useEffect(() => {
    if (data) {
      setNickname(data.nickname);
      setBio(data.bio);
    }
  }, [data]);

  async function save() {
    try {
      const u = await api<UserSummary>("/users/me", { method: "PATCH", json: { nickname, bio } });
      if (data) setData({ ...data, ...u });
      setEditing(false);
    } catch (e) {
      setToast(e instanceof Error ? e.message : "저장하지 못했어요.");
    }
  }

  return (
    <>
      <h1 className={p.pageTitle}>마이</h1>
      <Content gap={16} style={{ paddingTop: 12 }}>
        <div className={p.myCard}>
          {!data ? (
            <span className={p.meta13}>불러오는 중…</span>
          ) : editing ? (
            <>
              <label className={p.col2}>
                <span className={p.meta13}>닉네임 (12자)</span>
                <input className={p.field} maxLength={12} value={nickname} onChange={(e) => setNickname(e.target.value)} />
              </label>
              <label className={p.col2}>
                <span className={p.meta13}>한 줄 소개 (40자)</span>
                <input className={p.field} maxLength={40} value={bio} placeholder="예: 달달한 와인 좋아해요" onChange={(e) => setBio(e.target.value)} />
              </label>
              <div className={p.resActions}>
                <button type="button" className={p.smallBtn} onClick={() => setEditing(false)}>
                  취소
                </button>
                <button type="button" className={p.smallBtn} disabled={!nickname.trim()} onClick={save}>
                  저장
                </button>
              </div>
            </>
          ) : (
            <>
              <div className={p.profileRow}>
                <Avatar name={data.nickname} size={52} />
                <span className={p.col2} style={{ flex: 1, minWidth: 0 }}>
                  <span className={p.name16}>{data.nickname}</span>
                  <span className={p.meta13}>{data.bio || "한 줄 소개를 남겨 보세요"}</span>
                </span>
                <button type="button" className={p.smallBtn} onClick={() => setEditing(true)}>
                  수정
                </button>
              </div>
              <div className={p.statRow}>
                <Link href={`/people/${data.id}`} className={p.statCell}>
                  <span className={p.statNum}>{data.rating_count}</span>
                  <span className={p.meta13}>내 평가</span>
                </Link>
                <span className={p.statCell}>
                  <span className={p.statNum}>{likes.length}</span>
                  <span className={p.meta13}>찜한 술</span>
                </span>
                <Link href="/rate" className={p.statCell}>
                  <span className={p.statNum}>★</span>
                  <span className={p.meta13}>평가하기</span>
                </Link>
              </div>
              <span className={p.meta13}>성인 인증 완료 · 생년월일 {data.birthdate}</span>
            </>
          )}
        </div>

        <SectionHead title="나와 취향이 비슷한 사람" />
        {similar && similar.need > 0 && (
          <div className={p.notice}>
            {similar.need}개만 더 평가하면 취향이 비슷한 사람을 찾아 드려요.{" "}
            <Link href="/rate" className={p.underline}>
              평가하러 가기
            </Link>
          </div>
        )}
        {similar && similar.need === 0 && similar.users.length === 0 && (
          <p className={p.meta13}>아직 함께 평가한 술이 3개 이상인 사람이 없어요. 조금 더 평가해 보세요.</p>
        )}
        {similar && similar.need === 0 && similar.users.length > 0 && (
          <div className={p.rows}>
            {similar.users.slice(0, 8).map((s) => (
              <Link key={s.user.id} href={`/people/${s.user.id}`} className={p.personRow}>
                <Avatar name={s.user.nickname} />
                <span className={p.col2} style={{ flex: 1, minWidth: 0 }}>
                  <span className={p.name16}>
                    {s.user.nickname} {s.user.is_sample && <Badge>샘플</Badge>}
                  </span>
                  <span className={p.ellipsis13}>
                    {s.both_liked.length ? `둘 다 좋아한 술 · ${s.both_liked.join(", ")}` : `함께 평가한 술 ${s.common_count}개`}
                  </span>
                </span>
                <span className={p.matchBox}>
                  <span className={p.matchNum}>{s.match}%</span>
                  <span className={p.meta13}>취향 일치</span>
                </span>
              </Link>
            ))}
          </div>
        )}

        <Button
          variant="secondary"
          onClick={() => {
            clearUser();
            router.replace("/onboarding");
          }}
        >
          처음부터 다시 하기
        </Button>
      </Content>
      <Footer>
        <TabBar active="my" />
      </Footer>
      <Toast message={toast} />
    </>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { Button, Content, Footer, TabBar } from "@/components/ui";
import { useApi, useLikes, useRequireUser } from "@/lib/hooks";
import { clearUser } from "@/lib/user";
import p from "../pages.module.css";

/** 마이 탭 — 와이어프레임에 화면이 없어 최소 구성 */
export default function MyPage() {
  const ready = useRequireUser();
  const router = useRouter();
  const { data } = useApi<{ id: number; birthdate: string }>(ready ? "/users/me" : null);
  const { likes } = useLikes();
  return (
    <>
      <h1 className={p.pageTitle}>마이</h1>
      <Content gap={12} style={{ paddingTop: 12 }}>
        <div className={p.myCard}>
          <span className={p.name16}>성인 인증 완료</span>
          <span className={p.meta13}>{data ? `회원 번호 ${data.id} · 생년월일 ${data.birthdate}` : "불러오는 중…"}</span>
          <span className={p.meta13}>찜한 술 {likes.length}개</span>
        </div>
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
    </>
  );
}

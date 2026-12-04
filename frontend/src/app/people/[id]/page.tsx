"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Avatar,
  Badge,
  Content,
  Footer,
  LoadState,
  NavBar,
  ProductImage,
  SectionTitle,
  StarDisplay,
  TabBar,
  scoreText,
} from "@/components/ui";
import { useApi, useRequireUser } from "@/lib/hooks";
import type { RatedProduct, UserPage } from "@/lib/types";
import p from "../../pages.module.css";

function Shelf({ title, desc, items, both }: { title: string; desc: string; items: RatedProduct[]; both?: boolean }) {
  if (!items.length) return null;
  return (
    <section className={p.section}>
      <div className={p.col2}>
        <SectionTitle>
          {title} <span className={p.countMute}>{items.length}</span>
        </SectionTitle>
        <span className={p.meta13}>{desc}</span>
      </div>
      <div className={`hscroll ${p.cards}`}>
        {items.map((it) => (
          <Link key={it.id} href={`/products/${it.id}`} className={p.shelfItem}>
            <ProductImage src={it.image} alt={it.name} height={130} />
            <span className={p.shelfName}>{it.name}</span>
            {both ? (
              <span className={p.meta13}>
                나 {scoreText(it.my_score)} · 상대 {scoreText(it.their_score)}
              </span>
            ) : (
              <span className={p.shelfStars}>
                <StarDisplay value={it.their_score ?? 0} size={12} />
                <span className={p.meta13}>{scoreText(it.their_score)}</span>
              </span>
            )}
          </Link>
        ))}
      </div>
    </section>
  );
}

/** 유저 페이지 — 취향 일치도 · 둘 다 좋아한 술 · 이 사람이 좋아한(내가 안 마셔본) 술 · 별로였던 술 · 평가가 갈린 술 */
export default function PersonPage() {
  const ready = useRequireUser();
  const { id } = useParams<{ id: string }>();
  const { data, error, reload } = useApi<UserPage>(ready ? `/taste/users/${id}` : null);

  if (!data) {
    return (
      <>
        <NavBar title="프로필" />
        <LoadState error={error} onRetry={reload} />
      </>
    );
  }

  const u = data.user;
  const who = data.is_me ? "내가" : `${u.nickname}님이`;

  return (
    <>
      <NavBar title={data.is_me ? "내 평가" : "프로필"} />
      <Content gap={24}>
        <div className={p.profileHead}>
          <Avatar name={u.nickname} size={72} />
          <h1 className={p.h22}>
            {u.nickname} {u.is_sample && <Badge>샘플</Badge>}
          </h1>
          {u.bio && <p className={p.sub15}>{u.bio}</p>}
          <div className={p.statRow} style={{ width: "100%" }}>
            <span className={p.statCell}>
              <span className={p.statNum}>{u.rating_count}</span>
              <span className={p.meta13}>평가</span>
            </span>
            <span className={p.statCell}>
              <span className={p.statNum}>{scoreText(data.avg_score)}</span>
              <span className={p.meta13}>평균 별점</span>
            </span>
            <span className={p.statCell}>
              <span className={p.statNum}>{data.favorite_category ?? "-"}</span>
              <span className={p.meta13}>가장 좋아하는 주종</span>
            </span>
          </div>
        </div>

        {!data.is_me && (
          <div className={p.matchCard}>
            {data.match == null ? (
              <p className={p.body15}>
                함께 평가한 술이 {data.common_count}개라 아직 일치도를 계산할 수 없어요.{" "}
                <Link href="/rate" className={p.underline}>
                  더 평가하기
                </Link>
              </p>
            ) : (
              <>
                <div className={p.matchHead}>
                  <span className={p.label15}>나와의 취향 일치도</span>
                  <span className={p.matchBig}>{data.match}%</span>
                </div>
                <div className={p.matchTrack} aria-hidden>
                  <span style={{ width: `${data.match}%` }} />
                </div>
                <span className={p.meta13}>함께 평가한 술 {data.common_count}개의 별점 차이로 계산했어요.</span>
              </>
            )}
          </div>
        )}

        {!data.is_me && (
          <>
            <Shelf title="둘 다 좋아한 술" desc="나도 이 사람도 별 4개 이상" items={data.both_liked} both />
            <Shelf title={`${u.nickname}님이 좋아했는데 아직 안 마셔본 술`} desc="취향이 비슷하다면 다음 한 병으로 좋아요" items={data.their_liked_new} />
            <Shelf title={`${u.nickname}님에게는 별로였던 술`} desc="별 2개 이하" items={data.their_disliked} />
            {data.conflicts.length > 0 && (
              <section className={p.section}>
                <div className={p.col2}>
                  <SectionTitle>
                    평가가 갈린 술 <span className={p.countMute}>{data.conflicts.length}</span>
                  </SectionTitle>
                  <span className={p.meta13}>별점이 2.5개 이상 차이 나요</span>
                </div>
                {data.conflicts.map((it) => (
                  <Link key={it.id} href={`/products/${it.id}`} className={p.personRow}>
                    <ProductImage src={it.image} alt={it.name} width={52} height={52} label="" />
                    <span className={p.name16} style={{ flex: 1, minWidth: 0 }}>
                      {it.name}
                    </span>
                    <span className={p.vs}>
                      <span className={p.vsCell}>
                        <span className={p.meta13}>나</span>
                        <b>{scoreText(it.my_score)}</b>
                      </span>
                      <span className={p.meta13}>vs</span>
                      <span className={p.vsCell}>
                        <span className={p.meta13}>상대</span>
                        <b>{scoreText(it.their_score)}</b>
                      </span>
                    </span>
                  </Link>
                ))}
              </section>
            )}
          </>
        )}

        <section className={p.section}>
          <SectionTitle>
            {who} 평가한 술 <span className={p.countMute}>{data.all_rated.length}</span>
          </SectionTitle>
          {data.all_rated.length === 0 && (
            <p className={p.meta13}>
              아직 평가가 없어요.{" "}
              {data.is_me && (
                <Link href="/rate" className={p.underline}>
                  평가하러 가기
                </Link>
              )}
            </p>
          )}
          {data.all_rated.map((it) => (
            <Link key={it.id} href={`/products/${it.id}`} className={p.personRow}>
              <ProductImage src={it.image} alt={it.name} width={52} height={52} label="" />
              <span className={p.col2} style={{ flex: 1, minWidth: 0 }}>
                <span className={p.name16}>{it.name}</span>
                <span className={p.meta13}>{it.category}</span>
              </span>
              <StarDisplay value={it.their_score ?? 0} size={13} />
              <span className={p.mateScore}>{scoreText(it.their_score)}</span>
            </Link>
          ))}
        </section>
      </Content>
      <Footer>
        <TabBar active="my" />
      </Footer>
    </>
  );
}

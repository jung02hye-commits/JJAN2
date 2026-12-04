"use client";
// 08 픽업 후 평가 (또는 마이에서 마셔본 술 평가하기)
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Bottle, BottomBar, Loading, NavBar } from "@/components/ui";
import { api, post } from "@/lib/api";

const REBUY = ["또 살래요", "잘 모르겠어요", "안 살래요"];
const TAGS = ["달달했어요", "상큼했어요", "깔끔했어요", "묵직했어요", "생각보다 독해요", "가벼웠어요"];

export default function Rate() {
  const router = useRouter();
  const [slug, setSlug] = useState<string | null>(null);
  const [resId, setResId] = useState<number | null>(null);
  const [drink, setDrink] = useState<any>(null);
  const [list, setList] = useState<any[] | null>(null);
  const [q, setQ] = useState("");
  const [score, setScore] = useState(0);
  const [rebuy, setRebuy] = useState<string | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    setSlug(p.get("drink"));
    setResId(p.get("reservation") ? Number(p.get("reservation")) : null);
  }, []);
  useEffect(() => {
    if (slug) api(`/drinks/${slug}`).then((d) => { setDrink(d); setScore(d.my_rating ? Math.round(d.my_rating) : 0); });
    else api(`/search?q=${encodeURIComponent(q)}`).then((r) => setList(r.items));
  }, [slug, q]);

  const submit = async () => {
    setBusy(true);
    await post("/ratings", { drink_slug: slug, score, rebuy, tags, reservation_id: resId });
    router.replace(resId ? "/reservations" : "/my");
  };

  if (!slug) {
    return (
      <>
        <NavBar title="마셔본 술 평가하기" />
        <main className="page" style={{ gap: 12 }}>
          <label className="search"><span aria-hidden>⌕</span><input placeholder="술 이름 검색" value={q} onChange={(e) => setQ(e.target.value)} /></label>
          {!list ? <Loading /> : list.map((d) => (
            <button key={d.slug} className="prow" style={{ border: 0, background: "none", padding: 0, textAlign: "left" }} onClick={() => setSlug(d.slug)}>
              <Bottle src={d.image} label="" />
              <div className="grow stack-sm" style={{ gap: 2 }}><span style={{ fontWeight: 500 }}>{d.name}</span><span className="tiny">{d.meta}</span></div>
              <span className="tiny">평가하기 ›</span>
            </button>
          ))}
        </main>
      </>
    );
  }
  if (!drink) return (<><NavBar title="평가" /><Loading /></>);

  return (
    <>
      <NavBar title="평가" />
      <main className="page with-bottom" style={{ gap: 22 }}>
        <div className="row">
          <Bottle src={drink.image} size={56} label="" />
          <div className="stack-sm" style={{ gap: 2 }}><b style={{ fontSize: 17 }}>{drink.name}</b><span className="sub">어땠어요?</span></div>
        </div>
        <div className="stars" role="radiogroup" aria-label="별점">
          {[1, 2, 3, 4, 5].map((i) => (
            <button key={i} className={i <= score ? "on" : ""} onClick={() => setScore(i)} aria-label={`${i}점`}>★</button>
          ))}
        </div>
        <section className="stack">
          <b>또 살 거예요?</b>
          <div className="chips">{REBUY.map((v) => <button key={v} className={`chip ${rebuy === v ? "on" : ""}`} onClick={() => setRebuy(v)}>{v}</button>)}</div>
        </section>
        <section className="stack">
          <b>맛 태그 <span className="tiny">(선택)</span></b>
          <div className="chips">
            {TAGS.map((v) => (
              <button key={v} className={`chip ${tags.includes(v) ? "on" : ""}`} onClick={() => setTags((t) => (t.includes(v) ? t.filter((x) => x !== v) : [...t, v]))}>{v}</button>
            ))}
          </div>
        </section>
        <p className="small">평가가 쌓일수록 취향이 비슷한 사람을 더 정확하게 찾아줘요.</p>
      </main>
      <BottomBar>
        <button className="btn" disabled={!score || busy} onClick={submit}>평가 남기기</button>
        <button className="muted-link" style={{ alignSelf: "center" }} onClick={() => router.back()}>다음에 할게요</button>
      </BottomBar>
    </>
  );
}

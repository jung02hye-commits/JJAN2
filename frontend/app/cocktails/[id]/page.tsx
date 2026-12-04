"use client";

// 14 칵테일 레시피
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon, NavBar, Photo, Warning } from "@/components/ui";
import { api, CocktailDetail } from "@/lib/api";

export default function Cocktail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [c, setC] = useState<CocktailDetail | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<CocktailDetail>(`/cocktails/${id}`).then(setC).catch((e) => setError(e.message));
  }, [id]);

  if (!c) return <main className="screen"><NavBar title="칵테일 레시피" />{error ? <p className="error">{error}</p> : <p className="footnote muted">불러오는 중…</p>}</main>;

  const itemsParam = c.bundle_items.map((i) => `${i.product_id}:${i.quantity}`).join(",");
  const buyable = c.ingredients.filter((i) => i.product_id).map((i) => (i.source === "이 술" ? c.base_product.name : i.name));

  return (
    <main className="screen" style={{ paddingBottom: 160 }}>
      <NavBar title="칵테일 레시피" />
      <Photo color={c.base_product.color} src={c.base_product.image} label={c.name} height={240} />

      <div className="hstack" style={{ marginTop: 16 }}>
        <span className="badge green">{c.difficulty}</span>
        <span className="badge gray">{c.minutes}분</span>
        <span className="badge gray">{c.abv_label}</span>
      </div>
      <h1 className="title1" style={{ marginTop: 8 }}>{c.name}</h1>
      <p className="body muted" style={{ marginTop: 6 }}>{c.description}</p>

      <h2 className="title3" style={{ margin: "28px 4px 10px" }}>재료 (1잔)</h2>
      <div className="group">
        {c.ingredients.map((i) => (
          <div key={i.name} className="row">
            <span className="row-main"><span className="headline">{i.name}</span></span>
            <span className="subhead">{i.amount}</span>
            <span className={`badge ${i.source === "이 술" ? "" : "gray"}`}>{i.source}</span>
          </div>
        ))}
      </div>

      <h2 className="title3" style={{ margin: "28px 4px 10px" }}>만드는 법</h2>
      <ol className="group" style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {c.steps.map((s, n) => (
          <li key={n} className="row">
            <span aria-hidden="true" style={{ width: 28, height: 28, borderRadius: 14, background: "var(--accent)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, flex: "none" }}>{n + 1}</span>
            <span className="body">{s}</span>
          </li>
        ))}
      </ol>
      {c.tip && <p className="subhead card" style={{ marginTop: 12, background: "rgba(255,204,0,0.16)" }}>팁 · {c.tip}</p>}

      {c.others.length > 0 && (
        <>
          <h2 className="title3" style={{ margin: "28px 4px 10px" }}>{c.base_product.name}로 만드는 다른 칵테일</h2>
          <div className="group">
            {c.others.map((o) => (
              <Link key={o.id} href={`/cocktails/${o.id}`} className="row">
                <span className="row-main"><span className="headline">{o.name}</span><span className="footnote muted">{o.summary} · {o.difficulty} · {o.minutes}분</span></span>
                <Icon name="chevron" size={18} />
              </Link>
            ))}
          </div>
        </>
      )}
      <Warning />

      <div className="bottom-bar">
        <div>
          <p className="footnote muted" style={{ textAlign: "center" }}>
            {c.bundle_store ? `${buyable.join(" + ")} · ${c.bundle_store.name}에서 한 번에` : "재료를 한 매장에서 다 살 수 없어요 · 술만 예약해요"}
          </p>
          <button className="btn btn-primary btn-block" onClick={() => router.push(`/reserve?items=${itemsParam}${c.bundle_store ? `&store=${c.bundle_store.id}` : ""}`)}>
            {c.bundle_store ? "재료까지 함께 예약하기" : `${c.base_product.name} 예약하기`}
          </button>
        </div>
      </div>
    </main>
  );
}

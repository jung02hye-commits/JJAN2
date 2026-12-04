"use client";

// 11 테마 큐레이션
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { NavBar, ProductRow, TabBar, Warning } from "@/components/ui";
import { api, ProductCard, Theme } from "@/lib/api";

export default function ThemePage() {
  const { id } = useParams<{ id: string }>();
  const [t, setT] = useState<(Theme & { products: ProductCard[] }) | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Theme & { products: ProductCard[] }>(`/themes/${id}`).then(setT).catch((e) => setError(e.message));
  }, [id]);

  return (
    <main className="screen">
      <NavBar title="테마 큐레이션" />
      {error && <p className="error">{error}</p>}
      {t && (
        <>
          <div className="card" style={{ height: 200, background: t.color, color: "#fff", display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 8, overflow: "hidden", paddingBottom: 0 }}>
            <span className="footnote" style={{ opacity: 0.95, paddingBottom: 20 }}>{t.subtitle}</span>
            <span aria-hidden="true" style={{ display: "flex", alignItems: "flex-end" }}>
              {t.products.filter((p) => p.image).slice(0, 4).map((p, i) => <img key={p.id} src={p.image} alt="" style={{ height: 170 - i * 8, marginLeft: i ? -18 : 0 }} />)}
            </span>
          </div>
          <h1 className="title1" style={{ marginTop: 16 }}>{t.title}</h1>
          <p className="body muted" style={{ marginTop: 6 }}>{t.description}</p>
          <div className="group" style={{ marginTop: 20 }}>
            {t.products.map((p) => <ProductRow key={p.id} p={p} />)}
          </div>
        </>
      )}
      <Warning />
      <TabBar />
    </main>
  );
}

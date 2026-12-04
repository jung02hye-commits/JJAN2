"use client";
// 11 테마 큐레이션
import { Bottle, Legal, Loading, NavBar, ProductRow, TabBar } from "@/components/ui";
import { useApi } from "@/lib/api";

export default function ThemePage({ params }: { params: { slug: string } }) {
  const { data: t, error } = useApi(`/themes/${params.slug}`);
  return (
    <>
      <NavBar title="테마 큐레이션" />
      {!t ? (
        <Loading error={error} />
      ) : (
        <main className="page with-tab" style={{ gap: 20 }}>
          <div className="ph" style={{ height: 160, gap: 8, padding: "0 12px" }}>
            {t.items.slice(0, 4).map((d: any) => (
              <Bottle key={d.slug} src={d.image} style={{ width: 64, height: 140, background: "transparent" }} label="" />
            ))}
          </div>
          <div className="stack-sm">
            <h1 className="h-lg">{t.title}</h1>
            <p className="sub">{t.description}</p>
          </div>
          <div className="stack" style={{ gap: 14 }}>
            {t.items.map((d: any) => <ProductRow key={d.slug} d={d} />)}
          </div>
          <Legal />
        </main>
      )}
      <TabBar active="home" />
    </>
  );
}

"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import ProductList from "@/components/ProductList";
import { Content, Footer, NavBar, TabBar } from "@/components/ui";
import { useRequireUser } from "@/lib/hooks";
import p from "../pages.module.css";

function SearchScreen() {
  const ready = useRequireUser();
  const params = useSearchParams();
  const router = useRouter();
  const q = params.get("q") ?? "";
  const pickup = params.get("pickup") === "1";
  const [text, setText] = useState(q);

  return (
    <>
      <NavBar title="검색" />
      <Content style={{ paddingTop: 8, paddingBottom: 24 }}>
        <form
          className={p.searchBar}
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            const s = new URLSearchParams(params.toString());
            if (text.trim()) s.set("q", text.trim());
            else s.delete("q");
            router.replace(`/search?${s}`);
          }}
        >
          <Image src="/icons/search.svg" alt="" width={18} height={18} />
          <input
            className={p.searchInput}
            type="search"
            autoFocus
            placeholder="술 이름, 주종, 매장 검색"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </form>
        <ProductList key={`${q}|${pickup}`} q={q || undefined} initialPickupOnly={pickup} enabled={ready} />
      </Content>
      <Footer>
        <TabBar active="home" />
      </Footer>
    </>
  );
}

export default function Page() {
  return (
    <Suspense>
      <SearchScreen />
    </Suspense>
  );
}

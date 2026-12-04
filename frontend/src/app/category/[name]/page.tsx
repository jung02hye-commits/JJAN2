"use client";

import { useParams } from "next/navigation";
import ProductList from "@/components/ProductList";
import { Content, Footer, NavBar, TabBar } from "@/components/ui";
import { useRequireUser } from "@/lib/hooks";

export default function CategoryPage() {
  const ready = useRequireUser();
  const { name } = useParams<{ name: string }>();
  const category = decodeURIComponent(name);
  return (
    <>
      <NavBar title={category} />
      <Content style={{ paddingTop: 16, paddingBottom: 24 }}>
        <ProductList key={category} category={category} enabled={ready} />
      </Content>
      <Footer>
        <TabBar active="home" />
      </Footer>
    </>
  );
}

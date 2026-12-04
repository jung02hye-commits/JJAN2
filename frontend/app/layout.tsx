import type { Metadata, Viewport } from "next";
import { AgeGate } from "@/components/ui";
import "./globals.css";

export const metadata: Metadata = {
  title: "잔 — 오늘 자리에 맞는 한 병",
  description: "자리에 맞는 술을 추천받고 근처 매장에서 픽업하세요",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F2F2F7",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <AgeGate />
        {children}
      </body>
    </html>
  );
}

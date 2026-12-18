import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jiwoo & Co. | 8F 사내 오피스 & 비주얼 조직도",
  description:
    "Jiwoo & Co. 4대 부서(기획부·개발부·마케팅부·재정부) 비주얼 사무실 및 AI 직원 마크다운 인수인계 본부",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}

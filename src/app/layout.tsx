import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jiwoo & Co. | 사내 조직도 & 인수인계 인트라넷",
  description:
    "Jiwoo & Co. 4대 부서(기획부·개발부·마케팅부·재정부) 조직도 및 AI 직원 마크다운 인수인계 본부 시스템",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-[#fafafa] text-[#171717] antialiased">
        {children}
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { IBM_Plex_Sans_KR } from "next/font/google";
import "./globals.css";

// 한글 글꼴은 파일이 여러 개로 나뉘어 있어 미리 불러오지 않고 필요한 것만 받는다.
const plexKr = IBM_Plex_Sans_KR({
  variable: "--font-plex-kr",
  weight: ["400", "600"],
  preload: false,
});

export const metadata: Metadata = {
  title: "학부모 상담 문자 작성기",
  description: "수업 메모를 학부모께 보낼 문자 초안으로 바꿔 줍니다.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${plexKr.variable} antialiased`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}

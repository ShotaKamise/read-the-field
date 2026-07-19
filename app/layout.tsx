import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Noto_Sans_JP } from "next/font/google";
import "./globals.css";

const display = Barlow_Condensed({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
});

const body = Noto_Sans_JP({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const metadata: Metadata = {
  title: "READ THE FIELD｜プレーコール推理ゲーム",
  description:
    "観察、推理、プレーコール。攻守両方でアメフトのスナップ前を読み解こう。",
  manifest: `${basePath}/manifest.webmanifest`,
  appleWebApp: { capable: true, title: "READ THE FIELD", statusBarStyle: "black-translucent" },
  icons: {
    icon: [{ url: `${basePath}/icon-192.png`, sizes: "192x192", type: "image/png" }, { url: `${basePath}/icon-512.png`, sizes: "512x512", type: "image/png" }],
    apple: [{ url: `${basePath}/apple-touch-icon.png`, sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#08150f",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body className={`${display.variable} ${body.variable}`}>{children}</body>
    </html>
  );
}

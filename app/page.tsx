import type { Metadata } from "next";
import { GameApp } from "./game";

const siteUrl = "https://shotakamise.github.io/read-the-field";
const imageUrl = `${siteUrl}/og.png`;
const title = "READ THE FIELD｜プレーコール推理ゲーム";
const description = "相手の配置と反応を読み、隠されたプレーコール傾向を見抜くアメリカンフットボール推理ゲーム。";

export const metadata: Metadata = {
  title,
  description,
  metadataBase: new URL(siteUrl),
  openGraph: { title, description, type: "website", url: siteUrl, images: [{ url: imageUrl, width: 1729, height: 910, alt: "READ THE FIELD" }] },
  twitter: { card: "summary_large_image", title, description, images: [imageUrl] },
};

export default function Home() {
  return <GameApp />;
}

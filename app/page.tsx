import type { Metadata } from "next";
import { headers } from "next/headers";
import { GameApp } from "./game";

export async function generateMetadata(): Promise<Metadata> {
  const incoming = await headers();
  const host = incoming.get("x-forwarded-host") ?? incoming.get("host") ?? "localhost:3000";
  const protocol = incoming.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const imageUrl = `${protocol}://${host}/og.png`;
  const title = "READ THE FIELD｜プレーコール推理ゲーム";
  const description = "相手の配置と反応を読み、隠されたプレーコール傾向を見抜くアメリカンフットボール推理ゲーム。";

  return {
    title,
    description,
    openGraph: { title, description, type: "website", images: [{ url: imageUrl, width: 1729, height: 910, alt: "READ THE FIELD" }] },
    twitter: { card: "summary_large_image", title, description, images: [imageUrl] },
  };
}

export default function Home() {
  return <GameApp />;
}

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Celestial Replay: repita vídeos e playlists no seu ritmo" },
  description: "Cole uma URL, escolha quantas vezes repetir e toque uma sessão focada sem precisar criar conta.",
  alternates: { canonical: "/" },
};

const siteUrl = process.env.NEXT_PUBLIC_APP_URL ?? process.env.APP_ORIGIN ?? "https://celestial-replay.vercel.app";
const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Celestial Replay",
  url: siteUrl,
  description: "Player para repetir um vídeo ou executar uma playlist com número de repetições por item.",
  applicationCategory: "MultimediaApplication",
  operatingSystem: "Web",
  inLanguage: "pt-BR",
  image: `${siteUrl}/og-image.jpg`,
  offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
};

export default function HomePage() {
  // JSON.stringify de dados estáticos: sem entrada do usuário, então o script é seguro.
  return <script dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} type="application/ld+json" />;
}

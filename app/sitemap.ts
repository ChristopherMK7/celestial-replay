import type { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL ?? process.env.APP_ORIGIN ?? "https://celestial-replay.vercel.app";

// Só páginas públicas e indexáveis: /playlists e /history dependem de login.
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/advanced"].map((route) => ({ url: `${siteUrl}${route}` }));
}

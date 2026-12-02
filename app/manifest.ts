import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Celestial Replay",
    short_name: "Replay",
    description: "Repita vídeos, monte playlists com contagens por item e retome sessões no seu próprio ritmo.",
    lang: "pt-BR",
    start_url: "/",
    display: "standalone",
    background_color: "#080b1b",
    theme_color: "#080b1b",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

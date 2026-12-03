import { youtubeIdFromSource } from "@/lib/playlist-verification";

/** Miniatura do primeiro vídeo do YouTube da playlist; sem YouTube, um ícone de lista. */
export function PlaylistCover({ items }: { items: Array<{ url: string }> }) {
  const coverId = items.map((item) => youtubeIdFromSource(item.url)).find(Boolean);
  if (!coverId) return <svg aria-hidden="true" className="library-cover-empty" viewBox="0 0 96 40">
    <path className="cover-line" d="M10 28 L34 12 L60 24 L86 8" />
    <circle className="cover-dot" cx="34" cy="12" r="2" /><circle className="cover-dot" cx="60" cy="24" r="2" /><circle className="cover-dot" cx="86" cy="8" r="2" />
    <circle className="cover-start" cx="10" cy="28" r="5" />
  </svg>;
  return <img alt="" decoding="async" loading="lazy" src={`https://i.ytimg.com/vi/${coverId}/mqdefault.jpg`} />;
}

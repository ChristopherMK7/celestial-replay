import { ListMusic } from "lucide-react";

import { youtubeIdFromSource } from "@/lib/playlist-verification";

/** Miniatura do primeiro vídeo do YouTube da playlist; sem YouTube, um ícone de lista. */
export function PlaylistCover({ items }: { items: Array<{ url: string }> }) {
  const coverId = items.map((item) => youtubeIdFromSource(item.url)).find(Boolean);
  if (!coverId) return <ListMusic aria-hidden="true" className="library-cover-empty" size={20} />;
  return <img alt="" decoding="async" loading="lazy" src={`https://i.ytimg.com/vi/${coverId}/mqdefault.jpg`} />;
}

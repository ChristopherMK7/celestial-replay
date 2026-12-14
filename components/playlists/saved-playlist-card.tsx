import { PlaylistCover } from "@/components/playlists/playlist-cover";
import { pluralize } from "@/lib/pluralize";
import type { SavedPlaylist } from "@/lib/replay-playlist";

type SavedPlaylistCardProps = { onSelect: (playlist: SavedPlaylist) => void; playlist: SavedPlaylist };

/** Cartão de playlist salva: capa, nome e totais. Um clique carrega a playlist no compositor. */
export function SavedPlaylistCard({ onSelect, playlist }: SavedPlaylistCardProps) {
  const videos = playlist.items.length;
  const repetitions = playlist.items.reduce((total, item) => total + item.repetitions, 0);
  return <button aria-label={`Carregar playlist “${playlist.name}”`} className="saved-playlist" type="button" onClick={() => onSelect(playlist)} title={`Carregar “${playlist.name}”`}>
    <span className="saved-playlist-cover">
      <PlaylistCover items={playlist.items} />
      <span className="saved-playlist-load" aria-hidden="true">Carregar</span>
    </span>
    <span className="saved-playlist-name">{playlist.name}</span>
    <span className="saved-playlist-count">{videos} {pluralize(videos, "vídeo", "vídeos")} · {repetitions} {pluralize(repetitions, "repetição", "repetições")}</span>
  </button>;
}

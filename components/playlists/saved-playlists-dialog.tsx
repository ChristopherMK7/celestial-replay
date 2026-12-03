"use client";

import Link from "next/link";
import { useState } from "react";
import { ListMusic, Search, X } from "lucide-react";

import { ModalDialog } from "@/components/modal-dialog";
import { SavedPlaylistCard } from "@/components/playlists/saved-playlist-card";
import { pluralize } from "@/lib/pluralize";
import type { SavedPlaylist } from "@/lib/replay-playlist";

type SavedPlaylistsDialogProps = { onClose: () => void; onSelect: (playlist: SavedPlaylist) => void; playlists: SavedPlaylist[] };

/** Todas as playlists salvas, com busca por nome. Escolher uma carrega no compositor e fecha o modal. */
export function SavedPlaylistsDialog({ onClose, onSelect, playlists }: SavedPlaylistsDialogProps) {
  const [query, setQuery] = useState("");
  const term = query.trim().toLocaleLowerCase();
  const visible = term ? playlists.filter((playlist) => playlist.name.toLocaleLowerCase().includes(term)) : playlists;
  const select = (playlist: SavedPlaylist) => { onSelect(playlist); onClose(); };

  return <ModalDialog className="saved-playlists-dialog" labelledBy="saved-playlists-dialog-title" onClose={onClose}>
    <button className="auth-dialog-close" type="button" onClick={onClose} aria-label="Fechar playlists" title="Fechar"><X aria-hidden="true" size={18} /></button>
    <div className="profile-heading">
      <span className="history-heading-icon"><ListMusic aria-hidden="true" size={18} /></span>
      <div><h2 id="saved-playlists-dialog-title">Minhas playlists</h2><p>{playlists.length} {pluralize(playlists.length, "playlist salva", "playlists salvas")}. Escolha uma para carregar.</p></div>
    </div>
    <div className="saved-playlists-search">
      <Search aria-hidden="true" size={16} />
      <label className="sr-only" htmlFor="saved-playlists-search">Buscar playlist pelo nome</label>
      <input data-autofocus id="saved-playlists-search" type="search" autoComplete="off" placeholder="Buscar pelo nome" value={query} onChange={(event) => setQuery(event.target.value)} />
    </div>
    <div className="saved-playlists-dialog-grid" role="group" aria-label="Playlists salvas">
      {visible.map((playlist) => <SavedPlaylistCard key={playlist.id} onSelect={select} playlist={playlist} />)}
      {visible.length === 0 && <p className="queue-empty" role="status">Nenhuma playlist com “{query.trim()}”.</p>}
    </div>
    <Link className="saved-playlists-manage" href="/playlists" onClick={onClose}>Gerenciar na biblioteca</Link>
  </ModalDialog>;
}

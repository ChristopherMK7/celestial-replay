"use client";

import Link from "next/link";
import { useState } from "react";
import { CircleAlert, Clock, Copy, Globe, Heart, LayoutGrid, List, ListFilter, ListMusic, ListVideo, LoaderCircle, Pencil, Play, Plus, Repeat, ScanSearch, Search, ShieldCheck, Link2 } from "lucide-react";

import { PlaylistCover } from "@/components/playlists/playlist-cover";
import { SegmentedControl } from "@/components/segmented-control";
import type { Playlist } from "@/components/playlists/types";
import { sourceDomain } from "@/lib/playlist-draft";
import type { PlaylistVerificationItem } from "@/lib/playlist-verification";
import { pluralize } from "@/lib/pluralize";

type PlaylistLibraryProps = {
  availableDomains: string[];
  domainFilter: string;
  filteredPlaylists: Playlist[];
  onCreate: () => void;
  onDuplicate: (playlist: Playlist) => void;
  onEdit: (playlist: Playlist) => void;
  onSearchChange: (value: string) => void;
  onDomainChange: (value: string) => void;
  onSortChange: (value: "recent" | "name" | "size") => void;
  onToggleFavorite: (playlist: Playlist) => void;
  onVerify: (playlist: Playlist) => void;
  playlists: Playlist[];
  search: string;
  selectedId: string | null;
  sort: "recent" | "name" | "size";
  verificationByPlaylist: Record<string, PlaylistVerificationItem[]>;
  verifyingPlaylistId: string | null;
};

const dateFormat = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short" });

export function PlaylistLibrary({ availableDomains, domainFilter, filteredPlaylists, onCreate, onDuplicate, onEdit, onSearchChange, onDomainChange, onSortChange, onToggleFavorite, onVerify, playlists, search, selectedId, sort, verificationByPlaylist, verifyingPlaylistId }: PlaylistLibraryProps) {
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const shownPlaylists = onlyFavorites ? filteredPlaylists.filter((playlist) => playlist.isFavorite) : filteredPlaylists;
  const totalVideos = playlists.reduce((total, playlist) => total + playlist.items.length, 0);
  const totalRepetitions = playlists.reduce((total, playlist) => total + playlist.items.reduce((sum, item) => sum + item.repetitions, 0), 0);
  const isFiltered = shownPlaylists.length !== playlists.length;
  return (
    <aside aria-label="Playlists salvas" className={`library-list${layout === "grid" ? " is-grid" : ""}`}>
      {playlists.length === 0 ? <EmptyLibrary onCreate={onCreate} /> : (
        <>
          <div className="library-toolbar">
            <p aria-live="polite" className="library-count">{isFiltered ? `${shownPlaylists.length} de ${playlists.length} ${pluralize(playlists.length, "playlist", "playlists")}` : `${playlists.length} ${pluralize(playlists.length, "playlist", "playlists")} · ${totalVideos} ${pluralize(totalVideos, "vídeo", "vídeos")} · ${totalRepetitions} ${pluralize(totalRepetitions, "repetição", "repetições")}`}</p>
            <div className="library-toolbar-actions">
              <button aria-pressed={onlyFavorites} className={`library-chip${onlyFavorites ? " is-selected" : ""}`} onClick={() => setOnlyFavorites((value) => !value)} title="Mostrar só as favoritas" type="button"><Heart aria-hidden="true" size={14} />Favoritas</button>
              <SegmentedControl className="library-layout-toggle" label="Visualização" onChange={setLayout} options={[
                { ariaLabel: "Grade", label: <LayoutGrid aria-hidden="true" size={16} />, title: "Grade", value: "grid" },
                { ariaLabel: "Lista", label: <List aria-hidden="true" size={16} />, title: "Lista", value: "list" },
              ]} value={layout} />
            <button className="new-playlist" onClick={onCreate} type="button"><Plus aria-hidden="true" size={16} />Nova playlist</button>
            </div>
          </div>
          <LibraryFilters
            availableDomains={availableDomains}
            domainFilter={domainFilter}
            onDomainChange={onDomainChange}
            onSearchChange={onSearchChange}
            onSortChange={onSortChange}
            search={search}
            sort={sort}
          />
          {shownPlaylists.length === 0 ? <p className="library-no-results">{onlyFavorites ? "Nenhuma favorita por aqui. Marque o coração de uma playlist." : "Nenhuma playlist encontrada."}</p> : (
            <ul>
              {shownPlaylists.map((playlist) => {
                const verification = playlistVerification(playlist, verificationByPlaylist[playlist.id]);
                const repetitions = playlist.items.reduce((total, item) => total + item.repetitions, 0);                return (
                  <li className={playlist.id === selectedId ? "library-playlist is-selected" : "library-playlist"} key={playlist.id}>
                    <Link aria-label={`Reproduzir ${playlist.name}`} className="library-play" href={`/?playlistId=${playlist.id}&autoplay=1`} title="Reproduzir playlist">
                      <PlaylistCover items={playlist.items} />
                      <span className="library-play-icon"><Play aria-hidden="true" fill="currentColor" size={14} /></span>
                    </Link>
                    <button aria-label={`Editar ${playlist.name}`} className="library-main" onClick={() => onEdit(playlist)} title="Editar playlist" type="button">
                      <span className="library-title"><strong>{playlist.name}</strong>{playlist.isPublic && <span className="library-badge"><Link2 aria-hidden="true" size={12} />Compartilhada</span>}</span>
                      <span className="library-meta">
                        <span><ListVideo aria-hidden="true" size={14} />{playlist.items.length} {pluralize(playlist.items.length, "vídeo", "vídeos")}</span>
                        <span><Repeat aria-hidden="true" size={14} />{repetitions} {pluralize(repetitions, "repetição", "repetições")}</span>
                        <span><Globe aria-hidden="true" size={14} />{playlistDomains(playlist)}</span>
                        <span><Clock aria-hidden="true" size={14} />{dateFormat.format(new Date(playlist.updatedAt))}</span>
                      </span>
                      <Pencil aria-hidden="true" className="library-main-icon" size={16} />
                    </button>
                    <VerificationSummary verification={verification} />
                    <div className="library-actions">
                      <button aria-label={`Verificar vídeos de ${playlist.name}`} className="library-verify" disabled={verifyingPlaylistId === playlist.id} onClick={() => onVerify(playlist)} title="Verificar vídeos" type="button"><ScanSearch aria-hidden="true" size={16} /></button>
                      <button aria-label={playlist.isFavorite ? `Remover ${playlist.name} dos favoritos` : `Favoritar ${playlist.name}`} aria-pressed={playlist.isFavorite} className={playlist.isFavorite ? "library-favorite is-active" : "library-favorite"} onClick={() => onToggleFavorite(playlist)} title={playlist.isFavorite ? "Remover dos favoritos" : "Favoritar"} type="button"><Heart aria-hidden="true" fill={playlist.isFavorite ? "currentColor" : "none"} size={16} /></button>
                      <button aria-label={`Duplicar ${playlist.name}`} className="library-duplicate" onClick={() => onDuplicate(playlist)} title="Duplicar playlist" type="button"><Copy aria-hidden="true" size={16} /></button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </aside>
  );
}

function playlistVerification(playlist: Playlist, results: PlaylistVerificationItem[] | undefined) {
  const current = results?.filter((result) => playlist.items.some((item) => item.id === result.id && item.url === result.source)) ?? [];
  if (current.length !== playlist.items.length) return { status: "idle" as const, count: 0 };
  if (current.some((result) => result.status === "checking")) return { status: "checking" as const, count: 0 };
  const unavailable = current.filter((result) => result.status === "unavailable").length;
  if (unavailable > 0) return { status: "unavailable" as const, count: unavailable };
  const ready = current.filter((result) => result.status === "ready").length;
  return ready === current.length ? { status: "ready" as const, count: ready } : { status: "unconfirmed" as const, count: current.length - ready };
}

// Estado "idle" não renderiza nada: só resultados de verificação merecem espaço na linha.
function VerificationSummary({ verification }: { verification: ReturnType<typeof playlistVerification> }) {
  if (verification.status === "idle") return null;
  if (verification.status === "checking") return <span className="library-verification is-checking"><LoaderCircle aria-hidden="true" size={14} />Verificando</span>;
  if (verification.status === "unavailable") return <span className="library-verification is-unavailable"><CircleAlert aria-hidden="true" size={14} />{verification.count} para revisar</span>;
  if (verification.status === "ready") return <span className="library-verification is-ready"><ShieldCheck aria-hidden="true" size={14} />{pluralize(verification.count, "Pronto", "Prontos")}</span>;
  return <span className="library-verification">{verification.count} {pluralize(verification.count, "não confirmado", "não confirmados")}</span>;
}

function playlistDomains(playlist: Playlist) {
  const domains = Array.from(new Set(playlist.items.map((item) => sourceDomain(item.url))));
  return domains.slice(0, 2).join(", ") + (domains.length > 2 ? ` +${domains.length - 2}` : "");
}

function EmptyLibrary({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="library-empty library-empty-playlists">
      <span className="library-empty-icon"><ListMusic aria-hidden="true" size={20} /></span>
      <div><h3>Sua biblioteca está pronta</h3><p>Monte uma fila para repetir depois.</p></div>
      <button className="primary-button" onClick={onCreate} type="button">Montar playlist</button>
    </div>
  );
}

type LibraryFiltersProps = Pick<PlaylistLibraryProps, "availableDomains" | "domainFilter" | "onDomainChange" | "onSearchChange" | "onSortChange" | "search" | "sort">;

function LibraryFilters({ availableDomains, domainFilter, onDomainChange, onSearchChange, onSortChange, search, sort }: LibraryFiltersProps) {
  return (
    <div className="library-filters">
      <label className="sr-only" htmlFor="playlist-search">Buscar playlist</label>
      <span><Search aria-hidden="true" size={16} /><input id="playlist-search" onChange={(event) => onSearchChange(event.target.value)} placeholder="Buscar" value={search} /></span>
      <label className="sr-only" htmlFor="playlist-domain">Filtrar por origem</label>
      <span><ListFilter aria-hidden="true" size={16} /><select id="playlist-domain" onChange={(event) => onDomainChange(event.target.value)} value={domainFilter}><option value="todos">Todas as origens</option>{availableDomains.map((domain) => <option key={domain} value={domain}>{domain}</option>)}</select></span>
      <label className="sr-only" htmlFor="playlist-sort">Ordenar playlists</label>
      <span><ListFilter aria-hidden="true" size={16} /><select id="playlist-sort" onChange={(event) => onSortChange(event.target.value as PlaylistLibraryProps["sort"])} value={sort}><option value="recent">Mais recentes</option><option value="name">Nome</option><option value="size">Mais vídeos</option></select></span>
    </div>
  );
}

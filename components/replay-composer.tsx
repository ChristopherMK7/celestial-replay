"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, CircleAlert, CircleHelp, Download, ListPlus, LoaderCircle, Pencil, Play, Plus, ScanSearch, Save, Settings2, Trash2 } from "lucide-react";

import { AudioUploadButton } from "@/components/audio-upload-button";
import { PlaybackRateControl } from "@/components/playback-rate-control";
import { PlaylistInputModeToggle } from "@/components/playlist-input-mode-toggle";
import { PlaylistCover } from "@/components/playlists/playlist-cover";
import type { PlaylistInputMode } from "@/components/playlists/types";
import { canPlaySrc } from "@/components/react-player-client";
import { SegmentedControl } from "@/components/segmented-control";
import { type PlaylistDraft, type SavedPlaylist, parseSingleReplay } from "@/lib/replay-playlist";
import { uploadDisplayNameFromUrl } from "@/lib/upload-display";
import { type PlaylistVerificationItem } from "@/lib/playlist-verification";
import { pluralize } from "@/lib/pluralize";
import { IconButton } from "@/components/icon-button";

type ReplayMode = "single" | "playlist";
const REPETITION_PRESETS = [1, 3, 5, 10];

type PlaylistSetupView = "videos" | "settings";

type ReplayComposerProps = {
  canSubmitPlaylist: boolean;
  canSubmitSingle: boolean;
  drafts: PlaylistDraft[];
  error: string | null;
  isEditingQueue: boolean;
  isImportingYoutubePlaylist: boolean;
  isLoggedIn: boolean;
  isLoadingSavedPlaylists: boolean;
  isSavingPlaylist: boolean;
  mode: ReplayMode;
  onAddDraft: () => void;
  onAutoSkipErrorsChange: (value: boolean) => void;
  onImportYoutubePlaylist: (url: string) => Promise<boolean>;
  onLoadSavedPlaylist: (playlist: SavedPlaylist) => void;
  onOpenSaveDialog: () => void;
  onPlaylistInputModeChange: (mode: PlaylistInputMode) => void;
  onVerifyBeforeStartingChange: (value: boolean) => void;
  onVerifyPlaylist: () => Promise<void>;
  onRepetitionsChange: (value: string) => void;
  onRetrySavedPlaylists: () => void;
  onRemoveDraft: (id: string) => void;
  onSimplePlaylistChange: (value: string) => void;
  onSourceChange: (value: string) => void;
  onStart: (event: FormEvent<HTMLFormElement>) => void;
  onStartNewPlaylist: () => void;
  onUpdateDraft: (id: string, field: "src" | "repetitions", value: string) => void;
  onUploadAudio: (url: string, displayName: string | null) => void;
  onPlaybackRateChange: (rate: number) => void;
  playbackRate: number;
  autoSkipErrors: boolean;
  hasVerificationFailures: boolean;
  isVerifyingPlaylist: boolean;
  playlistHint: string | null;
  playlistInputMode: PlaylistInputMode;
  playlistSaveMessage: string | null;
  previewAvailable: boolean;
  repetitions: string;
  savedPlaylists: SavedPlaylist[];
  savedPlaylistsError: string | null;
  simplePlaylist: string;
  simplePlaylistItemsCount: number;
  simplePlaylistLineCount: number;
  singleHint: string | null;
  source: string;
  invalidSimpleLine: number;
  verificationResults: Record<string, PlaylistVerificationItem>;
  verifyBeforeStarting: boolean;
};

export function ReplayComposer({
  canSubmitPlaylist,
  canSubmitSingle,
  drafts,
  error,
  isEditingQueue,
  isImportingYoutubePlaylist,
  isLoggedIn,
  isLoadingSavedPlaylists,
  isSavingPlaylist,
  mode,
  onAddDraft,
  onAutoSkipErrorsChange,
  onImportYoutubePlaylist,
  onLoadSavedPlaylist,
  onOpenSaveDialog,
  onPlaylistInputModeChange,
  onVerifyBeforeStartingChange,
  onVerifyPlaylist,
  onRepetitionsChange,
  onRetrySavedPlaylists,
  onRemoveDraft,
  onSimplePlaylistChange,
  onSourceChange,
  onStart,
  onStartNewPlaylist,
  onUpdateDraft,
  onUploadAudio,
  onPlaybackRateChange,
  playbackRate,
  autoSkipErrors,
  hasVerificationFailures,
  isVerifyingPlaylist,
  playlistHint,
  playlistInputMode,
  playlistSaveMessage,
  previewAvailable,
  repetitions,
  savedPlaylists,
  savedPlaylistsError,
  simplePlaylist,
  simplePlaylistItemsCount,
  simplePlaylistLineCount,
  singleHint,
  source,
  invalidSimpleLine,
  verificationResults,
  verifyBeforeStarting,
}: ReplayComposerProps) {
  const formHint = mode === "single" ? singleHint : playlistHint;
  const advancedPlaylistRepetitions = drafts.reduce((total, draft) => total + Math.max(0, Number(draft.repetitions) || 0), 0);
  const [youtubePlaylistUrl, setYoutubePlaylistUrl] = useState("");
  const [focusedDraftId, setFocusedDraftId] = useState<string | null>(null);
  const [hoveredDraftId, setHoveredDraftId] = useState<string | null>(null);
  const [playlistSetupView, setPlaylistSetupView] = useState<PlaylistSetupView>("videos");
  const importYoutubePlaylist = async () => {
    if (!youtubePlaylistUrl.trim()) return;
    if (await onImportYoutubePlaylist(youtubePlaylistUrl)) setYoutubePlaylistUrl("");
  };

  useEffect(() => {
    if (hasVerificationFailures) setPlaylistSetupView("videos");
  }, [hasVerificationFailures]);

  const focusFirstUnavailableVideo = () => {
    setPlaylistSetupView("videos");
    requestAnimationFrame(() => document.querySelector<HTMLInputElement>(".playlist-row.is-verification-unavailable input")?.focus());
  };

  const renderVerification = (item: PlaylistVerificationItem | undefined) => {
    if (!item) return null;
    const icon = item.status === "ready" ? <CheckCircle2 aria-hidden="true" size={14} />
      : item.status === "unavailable" ? <CircleAlert aria-hidden="true" size={14} />
        : item.status === "checking" ? <LoaderCircle aria-hidden="true" size={14} />
          : <CircleHelp aria-hidden="true" size={14} />;
    const label = item.status === "ready" ? "Pronto" : item.status === "unavailable" ? "Indisponível" : item.status === "checking" ? "Verificando" : "Não confirmado";
    return <span className={`playlist-verification-state is-${item.status}`} title={item.message}>{icon}<span>{label}</span></span>;
  };

  return <form className={`control-surface ${mode === "playlist" ? "playlist-form" : ""}`} onSubmit={onStart}>
    {mode === "single" ? <>
      <div className="form-heading"><ListPlus aria-hidden="true" size={20} /><h2>Configurar repetição</h2></div>
      <label htmlFor="source">URL do vídeo</label>
      <input id="source" value={source} onChange={(event) => onSourceChange(event.target.value)} placeholder="https://www.youtube.com/watch?v=..." inputMode="url" autoComplete="url" />
      {canSubmitSingle && <span className="source-validity" role="status"><CheckCircle2 aria-hidden="true" size={14} />Fonte suportada</span>}
      <label htmlFor="repetitions">Repetições</label>
      <input id="repetitions" type="number" min="1" step="1" value={repetitions} onChange={(event) => onRepetitionsChange(event.target.value)} />
      <SegmentedControl className="repetition-presets" label="Atalhos de repetições" onChange={(count) => onRepetitionsChange(String(count))} options={REPETITION_PRESETS.map((count) => ({ label: `${count}×`, value: count }))} value={Number(repetitions)} />
      <p className="field-help repetition-help">Ex.: 3 reproduz o mesmo vídeo três vezes completas.</p>
    </> : isEditingQueue ? <div className="playlist-running-note">
      <div className="form-heading"><ListPlus aria-hidden="true" size={20} /><h2>Playlist em andamento</h2></div>
      <p>Os próximos vídeos podem ser editados na fila.</p>
      <button className="add-row" type="button" onClick={onStartNewPlaylist}>Nova playlist</button>
    </div> : <>
      <div className="playlist-heading">
        <div className="form-heading"><ListPlus aria-hidden="true" size={20} /><h2>Monte sua playlist</h2></div>
      </div>
      <SegmentedControl className="playlist-setup-tabs" label="Etapa da playlist" onChange={setPlaylistSetupView} options={[
        { label: <><ListPlus aria-hidden="true" size={16} />Vídeos</>, value: "videos" },
        { label: <><Settings2 aria-hidden="true" size={16} />Configurações <span className={`playlist-setting-state ${autoSkipErrors ? "is-enabled" : ""}`} aria-label={autoSkipErrors ? "Pular vídeos com erro ativado" : "Pular vídeos com erro desativado"} /></>, value: "settings" },
      ]} value={playlistSetupView} />
      {playlistSetupView === "settings" ? <section className="playlist-settings-panel" aria-label="Configurações da playlist">
        <div className="playlist-settings-heading">
          <div><h3>Configurações da playlist</h3><p>Defina como a fila reage quando um vídeo não pode ser reproduzido.</p></div>
          <span className={`playlist-settings-status ${autoSkipErrors ? "is-enabled" : ""}`}>{autoSkipErrors ? "Ativo" : "Desativado"}</span>
        </div>
        <label className="playlist-setting-toggle">
          <input type="checkbox" checked={autoSkipErrors} onChange={(event) => onAutoSkipErrorsChange(event.target.checked)} />
          <span><strong>Pular vídeos com erro</strong><small>Marca o item como pulado e carrega o próximo vídeo disponível.</small></span>
        </label>
        <label className="playlist-setting-toggle">
          <input type="checkbox" checked={verifyBeforeStarting} onChange={(event) => onVerifyBeforeStartingChange(event.target.checked)} />
          <span><strong>Testar vídeos antes de iniciar</strong><small>Confere disponibilidade e embed do YouTube antes de preparar a fila.</small></span>
        </label>
      </section> : <>
      <div className="youtube-playlist-import">
        <label htmlFor="youtube-playlist-url">Importar playlist do YouTube</label>
        <div><input autoComplete="url" id="youtube-playlist-url" inputMode="url" onChange={(event) => setYoutubePlaylistUrl(event.target.value)} placeholder="https://www.youtube.com/playlist?list=..." value={youtubePlaylistUrl} /><button className="secondary-button" disabled={!youtubePlaylistUrl.trim() || isImportingYoutubePlaylist} onClick={() => void importYoutubePlaylist()} type="button"><Download aria-hidden="true" size={16} />{isImportingYoutubePlaylist ? "Importando…" : "Importar"}</button></div>
        <p>Importa até 100 vídeos públicos com 1 repetição cada.</p>
      </div>
      <PlaylistInputModeToggle onChange={onPlaylistInputModeChange} value={playlistInputMode} />
      {isLoadingSavedPlaylists && <p className="field-help" role="status">Carregando suas playlists…</p>}
      {savedPlaylistsError && <p className="field-error" role="alert">{savedPlaylistsError} <button className="saved-playlists-retry" onClick={onRetrySavedPlaylists} type="button">Tentar novamente</button></p>}
      {savedPlaylists.length > 0 && <section className="saved-playlists" aria-labelledby="saved-playlists-title">
        <div className="saved-playlists-heading"><h3 id="saved-playlists-title">Minhas playlists</h3>{savedPlaylists.length > 4 && <Link href="/playlists">Ver todas</Link>}</div>
        <div className="saved-playlists-grid">{savedPlaylists.slice(0, 4).map((playlist) => {
          const repetitions = playlist.items.reduce((total, item) => total + item.repetitions, 0);
          return <button className="saved-playlist" type="button" key={playlist.id} onClick={() => onLoadSavedPlaylist(playlist)} title={playlist.name}>
            <span className="saved-playlist-cover"><PlaylistCover items={playlist.items} /></span>
            <span className="saved-playlist-text"><span className="saved-playlist-name">{playlist.name}</span><span className="saved-playlist-count">{playlist.items.length} {pluralize(playlist.items.length, "vídeo", "vídeos")}, {repetitions} {pluralize(repetitions, "repetição", "repetições")}</span></span>
            <span className="saved-playlist-load">Carregar</span>
          </button>;
        })}</div>
      </section>}
      {playlistInputMode === "simple" ? <div className="simple-playlist-input">
        <label htmlFor="simple-playlist">Vídeos e repetições</label>
        <textarea id="simple-playlist" value={simplePlaylist} onChange={(event) => onSimplePlaylistChange(event.target.value)} placeholder={"https://youtube.com/watch?v=exemplo;3\nhttps://vimeo.com/exemplo;1"} spellCheck="false" />
        <p className="playlist-line-format">Use uma linha por vídeo, neste formato: <code>https://youtube.com/watch?v=exemplo;3</code>{simplePlaylistLineCount > 0 && <span className="playlist-summary">{simplePlaylistLineCount} {pluralize(simplePlaylistLineCount, "vídeo", "vídeos")} · {simplePlaylistItemsCount} repetições</span>}</p>
        {invalidSimpleLine >= 0 && <p className="field-error" role="alert">Revise a linha {invalidSimpleLine + 1}: coloque o link, ponto e vírgula, e a quantidade.</p>}
      </div> : <div className="playlist-editor" aria-label="Vídeos da playlist">
        {drafts.map((draft, index) => {
          const touched = draft.src.trim() !== "" || draft.repetitions !== "1";
          const rowInvalid = touched && !parseSingleReplay(draft.src, draft.repetitions, canPlaySrc);
          const uploadName = uploadDisplayNameFromUrl(draft.src);
          const isSourceRevealed = focusedDraftId === draft.id || hoveredDraftId === draft.id;
          const displaySource = draft.title && !isSourceRevealed ? draft.title : draft.src;
          const verification = verificationResults[draft.id];
          return <div className={`playlist-row${verification ? ` is-verification-${verification.status}` : ""}`} key={draft.id}>
            <span className="row-number" aria-hidden="true">{index + 1}</span>
            <label className="sr-only" htmlFor={`playlist-url-${draft.id}`}>URL do vídeo {index + 1}</label>
            <span className="playlist-source-field">
              {uploadName && <span className="playlist-source-label">Áudio enviado: {uploadName}</span>}
              <input aria-description={draft.title ? "O título é exibido enquanto o campo não está ativo. Foque para editar a URL." : undefined} aria-invalid={rowInvalid} className={draft.title && !isSourceRevealed ? "is-display-title" : undefined} id={`playlist-url-${draft.id}`} inputMode="url" autoComplete="url" onBlur={() => setFocusedDraftId((current) => current === draft.id ? null : current)} onChange={(event) => onUpdateDraft(draft.id, "src", event.target.value)} onFocus={() => setFocusedDraftId(draft.id)} onMouseEnter={() => setHoveredDraftId(draft.id)} onMouseLeave={() => setHoveredDraftId((current) => current === draft.id ? null : current)} placeholder="Cole a URL do vídeo" title={draft.title ? (isSourceRevealed ? draft.src : "Clique ou foque para editar a URL") : undefined} value={displaySource} />
              {renderVerification(verification)}
              {verification?.status === "unavailable" && <button className="verification-edit" type="button" onClick={() => document.getElementById(`playlist-url-${draft.id}`)?.focus()}><Pencil aria-hidden="true" size={14} />Editar URL</button>}
            </span>
            <label className="sr-only" htmlFor={`playlist-count-${draft.id}`}>Repetições do vídeo {index + 1}</label>
            <input id={`playlist-count-${draft.id}`} type="number" min="1" step="1" value={draft.repetitions} onChange={(event) => onUpdateDraft(draft.id, "repetitions", event.target.value)} aria-invalid={rowInvalid} />
            {drafts.length > 1 && <button className="remove-row" type="button" onClick={() => onRemoveDraft(draft.id)} aria-label={`Remover vídeo ${index + 1}`}><Trash2 aria-hidden="true" size={18} /></button>}
          </div>;
        })}
      </div>}
      {playlistInputMode === "advanced" && <div className="playlist-editor-toolbar"><span className="playlist-form-summary" aria-live="polite">{drafts.length} {pluralize(drafts.length, "vídeo", "vídeos")} · {advancedPlaylistRepetitions} {pluralize(advancedPlaylistRepetitions, "repetição", "repetições")}</span><div className="playlist-editor-actions"><button className="add-row" type="button" onClick={onAddDraft}><Plus aria-hidden="true" size={18} />Adicionar outro vídeo</button>{isLoggedIn && <AudioUploadButton onUploaded={onUploadAudio} />}</div></div>}
      {playlistInputMode === "simple" && Object.values(verificationResults).some((item) => item.id.startsWith("simple-")) && <div className="simple-verification-list" aria-label="Resultado da verificação">
        {Object.values(verificationResults).filter((item) => item.id.startsWith("simple-")).map((item) => <div className={`is-${item.status}`} key={item.id}>{renderVerification(item)}<span>{item.message}</span></div>)}
      </div>}
      {playlistSaveMessage && <p className="field-help playlist-save-message" role="status">{playlistSaveMessage}</p>}
      </>}
    </>}
    {error && <p className="field-error" role="alert">{error}</p>}
    {!isEditingQueue && mode === "playlist" && <div className="playlist-actions">
      {isLoggedIn && <IconButton icon={Save} label="Salvar playlist" onClick={onOpenSaveDialog} disabled={!canSubmitPlaylist || isSavingPlaylist} />}
      {previewAvailable && <PlaybackRateControl onChange={onPlaybackRateChange} value={playbackRate} variant="initial" />}
      <button className="secondary-button playlist-verify-button" type="button" disabled={!canSubmitPlaylist || isVerifyingPlaylist} onClick={() => void onVerifyPlaylist()}><ScanSearch aria-hidden="true" size={16} />{isVerifyingPlaylist ? "Testando…" : "Testar vídeos"}</button>
      {hasVerificationFailures ? <button className="primary-button celestial-start-button is-ready" type="button" onClick={focusFirstUnavailableVideo}><Pencil aria-hidden="true" size={18} />Editar vídeos</button> : <button className={`primary-button celestial-start-button ${canSubmitPlaylist ? "is-ready" : ""}`} type="submit" disabled={!canSubmitPlaylist || isVerifyingPlaylist}><Play aria-hidden="true" size={18} />{isVerifyingPlaylist ? "Testando vídeos…" : "Iniciar playlist"}</button>}
    </div>}
    {!isEditingQueue && mode === "single" && <button className={`primary-button celestial-start-button ${canSubmitSingle ? "is-ready" : ""}`} type="submit" disabled={!canSubmitSingle}><Play aria-hidden="true" size={18} />Iniciar</button>}
    {!isEditingQueue && formHint && <p className="field-help submit-hint" role="status">{formHint}</p>}
    {!isEditingQueue && previewAvailable && mode === "single" && <PlaybackRateControl onChange={onPlaybackRateChange} value={playbackRate} variant="initial" />}
  </form>;
}

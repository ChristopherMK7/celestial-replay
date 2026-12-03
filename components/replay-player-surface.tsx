"use client";

import dynamic from "next/dynamic";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject, type SyntheticEvent } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Clapperboard, Keyboard, Maximize, MoreHorizontal, Pause, PictureInPicture2, Play, SkipBack, SkipForward, Settings2, StepBack, StepForward, Volume2, VolumeX, X } from "lucide-react";

import { PlaybackRateControl } from "@/components/playback-rate-control";
import { SettingSwitch } from "@/components/setting-switch";
import { PlaylistProgress } from "@/components/player/playlist-progress";
import { PlayerEmptyState } from "@/components/player/player-empty-state";
import { PreviewSteps } from "@/components/player/preview-steps";
import { RepetitionBadge } from "@/components/player/repetition-badge";
import { ShortcutList } from "@/components/player/shortcut-list";
import { canEnablePIP } from "@/components/react-player-client";
import { buildPlaylistSegments } from "@/lib/playback-progress";
import { formatRemainingTime, formatTime, getHostname } from "@/lib/formatters";
import type { VideoItem } from "@/lib/replay-playlist";
import { uploadDisplayNameFromUrl } from "@/lib/upload-display";
import { pluralize } from "@/lib/pluralize";
import { IconButton } from "@/components/icon-button";

const ReactPlayer = dynamic(() => import("@/components/react-player-client"), { ssr: false });

const YOUTUBE_ID_PATTERN = /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/|live\/))([\w-]{11})/;
const youtubeIdFromSource = (source: string | null | undefined) => source?.match(YOUTUBE_ID_PATTERN)?.[1] ?? null;

type YoutubeMediaElement = HTMLVideoElement & { api?: { loadVideoById?: (id: string) => void } };

type ReplayPlayerSurfaceProps = {
  activeIndex: number | null;
  activeVideo: VideoItem | null;
  rememberMediaPreferences: boolean;
  canGoBackRepetition: boolean;
  canSkipRepetition: boolean;
  completedRepetitions: number;
  displayedVideo: VideoItem | null;
  duration: number | null;
  error: string | null;
  hasNextVideo: boolean;
  hasPlaybackStarted: boolean;
  hasPrevVideo: boolean;
  isPlaying: boolean;
  isSessionComplete: boolean;
  loaded: number;
  onDurationChange: (duration: number) => void;
  onEnterPictureInPicture: () => void;
  onLeavePictureInPicture: () => void;
  onNextRepetition: () => void;
  onNextVideo: () => void;
  onPause: (videoId: string) => void;
  onPlaybackError: (videoId: string) => void;
  onPlaybackPlay: (videoId: string) => void;
  onPlayerReady: (videoId: string) => void;
  onPreviewError: () => void;
  onPlaybackStarted: (videoId: string) => void;
  onPreviousRepetition: () => void;
  onPreviousVideo: () => void;
  onProgress: () => void;
  onRateChange: () => void;
  onRetry: () => void;
  onRestartSession: () => void;
  onSeeked: () => void;
  onSeekSliderChange: (value: number) => void;
  onSeekSliderDown: () => void;
  onSeekSliderUp: (value: number) => void;
  onSetPlaybackRate: (value: number) => void;
  onSetRememberMediaPreferences: (value: boolean) => void;
  onSetVolume: (value: number) => void;
  onTimeUpdate: (videoId: string) => void;
  onToggleMute: () => void;
  onTogglePlay: () => void;
  onTogglePip: () => void;
  onFullscreen: () => void;
  onVideoEnded: (videoId: string, expectedRemaining: number) => void;
  pip: boolean;
  playbackRate: number;
  played: number;
  playerRef: RefObject<HTMLVideoElement | null>;
  playerStatus: string;
  playbackNotice: string | null;
  previewVideo: VideoItem | null;
  isMediaResolving: boolean;
  progressLabel: string | null;
  queue: VideoItem[];
  queueLength: number;
  remaining: number;
  resolvedMediaSrc: string | null;
  totalRepetitions: number;
  usesNativeYoutubePlaylist: boolean;
  videoAuthor: string | null;
  videoDurations: Record<string, number>;
  videoTitle: string | null;
  youtubePlaylistSources: string[];
  volume: number;
  previewRepetitions?: number;
};

export function ReplayPlayerSurface({
  activeIndex,
  activeVideo,
  rememberMediaPreferences,
  canGoBackRepetition,
  canSkipRepetition,
  completedRepetitions,
  displayedVideo,
  duration,
  error,
  hasNextVideo,
  hasPlaybackStarted,
  hasPrevVideo,
  isMediaResolving,
  isPlaying,
  isSessionComplete,
  loaded,
  onDurationChange,
  onEnterPictureInPicture,
  onLeavePictureInPicture,
  onNextRepetition,
  onNextVideo,
  onPause,
  onPlaybackError,
  onPlaybackPlay,
  onPlayerReady,
  onPreviewError,
  onPlaybackStarted,
  onPreviousRepetition,
  onPreviousVideo,
  onProgress,
  onRateChange,
  onRetry,
  onRestartSession,
  onSeeked,
  onSeekSliderChange,
  onSeekSliderDown,
  onSeekSliderUp,
  onSetPlaybackRate,
  onSetRememberMediaPreferences,
  onSetVolume,
  onTimeUpdate,
  onToggleMute,
  onTogglePlay,
  onTogglePip,
  onFullscreen,
  onVideoEnded,
  pip,
  playbackRate,
  played,
  playerRef,
  playerStatus,
  playbackNotice,
  previewVideo,
  progressLabel,
  queue,
  queueLength,
  remaining,
  resolvedMediaSrc,
  totalRepetitions,
  usesNativeYoutubePlaylist,
  videoAuthor,
  videoDurations,
  videoTitle,
  youtubePlaylistSources,
  volume,
  previewRepetitions,
}: ReplayPlayerSurfaceProps) {
  const [isMobileOptionsOpen, setIsMobileOptionsOpen] = useState(false);
  const [isMobileVolumeOpen, setIsMobileVolumeOpen] = useState(false);
  const [isClientMounted, setIsClientMounted] = useState(false);
  const mobileOptionsDialogRef = useRef<HTMLDialogElement>(null);
  const mobileVolumeControlRef = useRef<HTMLDivElement>(null);
  const playerStageRef = useRef<HTMLDivElement>(null);
  const previousStageLayout = useRef<{ rect: DOMRect; state: string } | null>(null);
  const stageAnimation = useRef<Animation | null>(null);

  useEffect(() => {
    setIsClientMounted(true);
  }, []);

  useEffect(() => {
    const dialog = mobileOptionsDialogRef.current;
    if (!dialog) return;

    if (isMobileOptionsOpen && !dialog.open) dialog.showModal();
    if (!isMobileOptionsOpen && dialog.open) dialog.close();
  }, [isMobileOptionsOpen]);

  useEffect(() => {
    if (!isMobileVolumeOpen) return;
    const closeVolume = (event: PointerEvent) => {
      if (!mobileVolumeControlRef.current?.contains(event.target as Node)) setIsMobileVolumeOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMobileVolumeOpen(false);
    };
    document.addEventListener("pointerdown", closeVolume);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeVolume);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isMobileVolumeOpen]);

  const renderMoreOptions = () => <>
    <PlaybackRateControl onChange={onSetPlaybackRate} value={playbackRate} variant="live" />
    {(hasPrevVideo || hasNextVideo) && <div className="player-video-actions" role="toolbar" aria-label="Vídeos">{hasPrevVideo && <IconButton icon={SkipBack} label="Vídeo anterior" onClick={onPreviousVideo} />}{hasNextVideo && <IconButton icon={StepForward} label="Próximo vídeo" onClick={onNextVideo} />}</div>}
    <div className="player-display-control" role="toolbar" aria-label="Exibição">{displayedVideo && canEnablePIP(displayedVideo.src) && <IconButton icon={PictureInPicture2} label="Picture-in-picture" onClick={onTogglePip} aria-pressed={pip} />}<IconButton icon={Maximize} label="Tela cheia" onClick={onFullscreen} /></div>
    <details className="player-more-shortcuts"><summary><Keyboard aria-hidden="true" size={14} />Atalhos</summary><ShortcutList /></details>
  </>;
  const syncDuration = (event: SyntheticEvent<HTMLVideoElement>) => {
    const nextDuration = event.currentTarget?.duration;
    if (Number.isFinite(nextDuration) && nextDuration > 0) onDurationChange(nextDuration);
  };


  const currentRepetitionProgress = activeVideo ? Math.max(0, Math.min(1, played)) : 0;
  const bufferedProgress = Math.max(played, Math.min(loaded, 1)) * 100;
  const playlistSegments = buildPlaylistSegments(queue, videoDurations, activeVideo?.id, duration);
  const totalPlaylistDuration = playlistSegments.reduce((total, segment) => total + segment.weight, 0);
  const completedPlaylistDuration = playlistSegments.slice(0, completedRepetitions).reduce((total, segment) => total + segment.weight, 0);
  const activeSegmentDuration = playlistSegments[completedRepetitions]?.weight ?? 0;
  const effectivePlaybackRate = Number.isFinite(playbackRate) && playbackRate > 0 ? playbackRate : 1;
  const playbackProgress = totalPlaylistDuration > 0
    ? ((completedPlaylistDuration + activeSegmentDuration * currentRepetitionProgress) / totalPlaylistDuration) * 100
    : 0;
  const remainingPlaylistDuration = Math.max(0, totalPlaylistDuration - completedPlaylistDuration - activeSegmentDuration * currentRepetitionProgress);
  const durationStatus = queueLength > 1 && activeVideo && !error && hasPlaybackStarted && totalPlaylistDuration > 0
    ? `≈ ${formatRemainingTime(remainingPlaylistDuration / effectivePlaybackRate)} restantes`
    : duration && activeVideo && !error && hasPlaybackStarted
      ? `≈ ${Math.ceil((duration * remaining) / effectivePlaybackRate / 60)} min neste vídeo`
      : null;
  const youtubePlaylistIds = youtubePlaylistSources
    .map((source) => youtubeIdFromSource(source))
    .filter((id): id is string => Boolean(id));
  // usesNativeYoutubePlaylist vem do engine, que também leva em conta as
  // repetições (playlist nativa do YouTube não sabe repetir um item — ver
  // hooks/use-playback-engine.ts). Sem essa checagem aqui, esse componente
  // podia decidir renderizar o embed nativo mesmo quando o engine já tinha
  // desistido de comandá-lo, travando o vídeo no primeiro item da fila.
  const useNativeYoutubePlaylist = Boolean(activeVideo) && youtubePlaylistIds.length > 1 && usesNativeYoutubePlaylist;
  const playerSource = useNativeYoutubePlaylist
    ? youtubePlaylistSources[0]
    : isMediaResolving ? undefined : (resolvedMediaSrc ?? displayedVideo?.src);
  // Trocar o `src` faz o <youtube-video> derrubar e recriar o iframe. Um iframe
  // do YouTube criado com a aba oculta carrega os metadados mas fica preso em
  // buffering pra sempre, então a playlist emudecia até o usuário voltar o foco.
  // Com o player já vivo, trocar o vídeo pela API mantém a reprodução em
  // background — por isso o src montado só muda quando a troca em si não pode
  // ser feita no player atual (fim da fila, upload, outro provider).
  const [mountedSource, setMountedSource] = useState(playerSource);
  const requestedSourceRef = useRef(playerSource);
  useEffect(() => {
    if (playerSource === requestedSourceRef.current) return;
    const nextYoutubeId = youtubeIdFromSource(playerSource);
    const node = playerRef.current as YoutubeMediaElement | null;
    if (nextYoutubeId && youtubeIdFromSource(mountedSource) && typeof node?.api?.loadVideoById === "function") {
      node.api.loadVideoById(nextYoutubeId);
      requestedSourceRef.current = playerSource;
      return;
    }
    requestedSourceRef.current = playerSource;
    setMountedSource(playerSource);
  }, [mountedSource, playerRef, playerSource]);

  const sourceHost = displayedVideo?.src ? getHostname(displayedVideo.src) : "";
  const uploadTitle = displayedVideo?.src ? uploadDisplayNameFromUrl(displayedVideo.src) : null;
  const fallbackTitle = sourceHost.includes("youtube") || sourceHost === "youtu.be" ? "Vídeo do YouTube" : "Vídeo em reprodução";
  const skippedVideoCount = queue.filter((item) => item.skippedRepetitions).length;
  const completeTitle = skippedVideoCount ? "Fila encerrada" : queueLength > 1 ? "Playlist concluída" : "Vídeo concluído";

  const glowId = youtubeIdFromSource(displayedVideo?.src);
  const glowImage = glowId ? `url(https://i.ytimg.com/vi/${glowId}/mqdefault.jpg)` : null;
  const playerSurfaceState = activeVideo ? "is-active" : previewVideo ? "is-preview" : "is-empty";

  useLayoutEffect(() => {
    const stage = playerStageRef.current;
    if (!stage) return;

    const nextRect = stage.getBoundingClientRect();
    const previous = previousStageLayout.current;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    stageAnimation.current?.cancel();
    if (previous?.state === "is-preview" && playerSurfaceState === "is-active" && !reducedMotion && nextRect.width > 0 && nextRect.height > 0) {
      const scaleX = previous.rect.width / nextRect.width;
      const scaleY = previous.rect.height / nextRect.height;
      const translateX = previous.rect.left - nextRect.left;
      const translateY = previous.rect.top - nextRect.top;

      stageAnimation.current = stage.animate([
        { transform: `translate(${translateX}px, ${translateY}px) scale(${scaleX}, ${scaleY})`, transformOrigin: "center center" },
        { transform: "translate(0, 0) scale(1, 1)", transformOrigin: "center center" },
      ], { duration: 360, easing: "cubic-bezier(.22, 1, .36, 1)", fill: "both" });
    }

    previousStageLayout.current = { rect: nextRect, state: playerSurfaceState };
  }, [playerSurfaceState]);

  return <div className={`player-surface ${playerSurfaceState}`}>
    <div className="player-status-band">
      <div className="session-bar">
        <div className="player-context">
          <span className="player-context-icon"><Clapperboard aria-hidden="true" size={16} /></span>
          <div className="player-context-copy">
            {displayedVideo && <strong className="player-video-title" title={videoTitle ?? uploadTitle ?? displayedVideo.src}>{videoTitle ?? uploadTitle ?? fallbackTitle}</strong>}
            <small className="player-video-author">{uploadTitle ? "Áudio enviado" : videoAuthor ?? sourceHost}</small>
            <span className="player-context-status" role="status" aria-live="polite">{progressLabel ?? playerStatus}</span>
            {durationStatus ? <small className="player-context-duration">{durationStatus}</small> : null}
          </div>
        </div>
        {activeVideo && remaining > 0 && !error && <RepetitionBadge remaining={remaining} total={activeVideo.repetitions} />}
      </div>
      {activeVideo && activeIndex !== null && queueLength > 1 && !error && <div className="player-mobile-session-summary" role="status"><span>Vídeo {activeIndex + 1} de {queueLength}</span><span>{remaining}× restantes</span></div>}
      {queueLength > 0 && activeIndex !== null && totalRepetitions > 0 && !error && <PlaylistProgress completedRepetitions={completedRepetitions} currentRepetitionProgress={currentRepetitionProgress} progress={playbackProgress} segments={playlistSegments} totalRepetitions={totalRepetitions} />}
    </div>

    <div className="player-stage-motion" ref={playerStageRef}>
      {glowImage && !error && <div className="stage-glow" aria-hidden="true" style={{ backgroundImage: glowImage }} />}
      <div className="player-stage">
      {isSessionComplete && <div className="player-complete-state">
        <strong>{completeTitle}</strong>
        <span>{skippedVideoCount ? `${completedRepetitions} repetições concluídas · ${skippedVideoCount} ${pluralize(skippedVideoCount, "vídeo pulado", "vídeos pulados")}` : `${queueLength} ${pluralize(queueLength, "vídeo", "vídeos")} · ${totalRepetitions} ${pluralize(totalRepetitions, "repetição", "repetições")}`}</span>
        <button className="primary-button" type="button" onClick={onRestartSession}>Reproduzir novamente</button>
      </div>}
      {previewVideo && !error && <span className="preview-badge">Prévia: nada toca até você iniciar</span>}
      {playerSource && !error && !isSessionComplete ? <ReactPlayer
        key={useNativeYoutubePlaylist ? youtubePlaylistIds.join(",") : mountedSource}
        className="replay-player"
        ref={playerRef}
        innerRef={playerRef}
        src={mountedSource}
        playing={activeVideo ? isPlaying : false}
        preload="auto"
        light={false}
        controls
        playsInline
        volume={volume}
        muted={volume === 0}
        playbackRate={playbackRate}
        pip={pip}
        width="100%"
        style={{ width: "100%", height: "auto", aspectRatio: "16/9" }}
        config={{ youtube: { color: "white", ...(useNativeYoutubePlaylist ? { playlist: youtubePlaylistIds.join(",") } : {}) }, vimeo: { color: "ffffff" } }}
        onReady={activeVideo ? () => onPlayerReady(activeVideo.id) : undefined}
        onStart={activeVideo ? () => onPlaybackPlay(activeVideo.id) : undefined}
        onPlay={activeVideo ? () => onPlaybackPlay(activeVideo.id) : undefined}
        onPlaying={activeVideo ? () => onPlaybackStarted(activeVideo.id) : undefined}
        onPause={activeVideo ? () => onPause(activeVideo.id) : undefined}
        onRateChange={activeVideo ? onRateChange : undefined}
        onTimeUpdate={activeVideo ? () => onTimeUpdate(activeVideo.id) : undefined}
        onProgress={activeVideo ? onProgress : undefined}
        onSeeked={activeVideo ? onSeeked : undefined}
        onEnterPictureInPicture={activeVideo ? onEnterPictureInPicture : undefined}
        onLeavePictureInPicture={activeVideo ? onLeavePictureInPicture : undefined}
        onEnded={activeVideo ? () => onVideoEnded(activeVideo.id, remaining) : undefined}
        onLoadedMetadata={syncDuration}
        onLoadedData={syncDuration}
        onCanPlay={syncDuration}
        onDurationChange={syncDuration}
        onError={activeVideo ? () => onPlaybackError(activeVideo.id) : onPreviewError}
      /> : <PlayerEmptyState canSkip={hasNextVideo} error={Boolean(error)} isResolving={isMediaResolving} onRetry={error && activeVideo ? onRetry : undefined} onSkip={onNextVideo} />}
      </div>
    </div>

    {previewVideo && !activeVideo && !error && previewRepetitions && previewRepetitions > 0 ? <PreviewSteps repetitions={previewRepetitions} /> : null}

    {activeVideo && !error && <div className="control-bar">
      <div className="control-group control-primary"><button className="pause-button" type="button" onClick={onTogglePlay} aria-label={isPlaying ? hasPlaybackStarted ? "Pausar" : "Iniciando" : "Continuar"} title={isPlaying ? hasPlaybackStarted ? "Pausar" : "Iniciando" : "Continuar"}>{isPlaying && hasPlaybackStarted ? <Pause aria-hidden="true" size={18} /> : <Play aria-hidden="true" size={18} />}</button></div>
      <div className="control-group control-navigation" role="toolbar" aria-label="Navegar">
        {hasPrevVideo && <IconButton className="player-video-previous" icon={SkipBack} label="Vídeo anterior" title="Vídeo anterior (B)" onClick={onPreviousVideo} />}
        <IconButton className="player-repetition-previous" icon={StepBack} label="Voltar repetição" onClick={onPreviousRepetition} disabled={!canGoBackRepetition} />
        <IconButton className="player-repetition-next" icon={SkipForward} label="Pular repetição" onClick={onNextRepetition} disabled={!canSkipRepetition} />
        {hasNextVideo && <IconButton className="player-video-next" icon={StepForward} label="Próximo vídeo" title="Próximo vídeo (N)" onClick={onNextVideo} />}
      </div>
      {activeVideo && !error && <div className="control-group seek-group control-timeline"><label className="seek-control" htmlFor="seek"><span className="seek-time">{duration ? formatTime(played * duration) : <span className="cosmic-skeleton seek-time-skeleton" aria-label="Carregando tempo atual" />}</span><input className="celestial-seek" id="seek" type="range" min={0} max={0.999999} step="any" value={duration ? played : 0} disabled={!duration} aria-busy={!duration} style={{ "--seek-played": `${played * 100}%`, "--seek-buffered": `${bufferedProgress}%` } as CSSProperties} onMouseDown={onSeekSliderDown} onTouchStart={onSeekSliderDown} onChange={(event) => onSeekSliderChange(Number(event.target.value))} onMouseUp={(event) => onSeekSliderUp(Number(event.currentTarget.value))} onTouchEnd={(event) => onSeekSliderUp(Number(event.currentTarget.value))} /><span className="seek-time">{duration ? formatTime(duration) : <span className="cosmic-skeleton seek-time-skeleton" aria-label="Carregando duração" />}</span></label></div>}
    </div>}
    {activeVideo && !error && <div className="player-preferences-strip" role="group" aria-label="Preferências de reprodução">
    <label className="player-volume-control"><button className="icon-save-button" type="button" onClick={onToggleMute} aria-label={volume === 0 ? "Ativar som" : "Silenciar"} title={volume === 0 ? "Ativar som (M)" : "Silenciar (M)"}>{volume === 0 ? <VolumeX aria-hidden="true" size={18} /> : <Volume2 aria-hidden="true" size={18} />}</button><input className="volume-slider celestial-volume" type="range" min="0" max="1" step="0.05" value={volume} style={{ "--volume-level": `${volume * 100}%` } as CSSProperties} onChange={(event) => onSetVolume(Number(event.target.value))} aria-label="Volume" /></label>
      <span className="player-preferences-divider" aria-hidden="true" />
      <div className="player-secondary-controls">
        <PlaybackRateControl onChange={onSetPlaybackRate} value={playbackRate} variant="live" />
        <span className="player-preferences-divider" aria-hidden="true" />
        <div className="player-display-control" role="toolbar" aria-label="Exibição">{displayedVideo && canEnablePIP(displayedVideo.src) && <IconButton icon={PictureInPicture2} label="Picture-in-picture" onClick={onTogglePip} aria-pressed={pip} />}<IconButton icon={Maximize} label="Tela cheia" onClick={onFullscreen} /></div>
      </div>
      <details className="player-more-menu">
        <summary aria-label="Mais opções" title="Mais opções"><MoreHorizontal aria-hidden="true" size={18} /></summary>
        <div className="player-more-panel">{renderMoreOptions()}</div>
      </details>
    </div>}
    {isClientMounted && activeVideo && !error && createPortal(<div className="mobile-session-controls" role="toolbar" aria-label="Controles principais de reprodução">
      <IconButton icon={StepBack} label="Voltar repetição" size={20} onClick={onPreviousRepetition} disabled={!canGoBackRepetition} />
      <button className="pause-button" type="button" onClick={onTogglePlay} aria-label={isPlaying ? hasPlaybackStarted ? "Pausar" : "Iniciando" : "Continuar"} title={isPlaying ? hasPlaybackStarted ? "Pausar" : "Iniciando" : "Continuar"}>{isPlaying && hasPlaybackStarted ? <Pause aria-hidden="true" size={20} /> : <Play aria-hidden="true" size={20} />}</button>
      <IconButton icon={SkipForward} label="Pular repetição" size={20} onClick={onNextRepetition} disabled={!canSkipRepetition} />
      <div className="mobile-volume-control" ref={mobileVolumeControlRef}>
        <button className="icon-save-button" type="button" onClick={() => setIsMobileVolumeOpen((value) => !value)} aria-expanded={isMobileVolumeOpen} aria-label={volume === 0 ? "Abrir controle de volume, som desativado" : "Abrir controle de volume"} title="Volume">{volume === 0 ? <VolumeX aria-hidden="true" size={20} /> : <Volume2 aria-hidden="true" size={20} />}</button>
        {isMobileVolumeOpen && <div className="mobile-volume-popover" role="group" aria-label="Volume"><label className="sr-only" htmlFor="mobile-volume">Volume</label><input className="celestial-volume" id="mobile-volume" type="range" min="0" max="1" step="0.05" value={volume} style={{ "--volume-level": `${volume * 100}%` } as CSSProperties} onChange={(event) => onSetVolume(Number(event.target.value))} /></div>}
      </div>
      <IconButton icon={MoreHorizontal} label="Mais opções" size={20} onClick={() => setIsMobileOptionsOpen(true)} aria-haspopup="dialog" />
    </div>, document.body)}
    <dialog ref={mobileOptionsDialogRef} className="player-mobile-sheet" aria-labelledby="mobile-options-title" onCancel={() => setIsMobileOptionsOpen(false)} onClick={(event) => { if (event.target === event.currentTarget) setIsMobileOptionsOpen(false); }}>
      <div className="player-mobile-sheet-content">
        <div className="player-mobile-sheet-heading"><div><span>Preferências</span><h2 id="mobile-options-title">Mais opções</h2></div><IconButton icon={X} label="Fechar opções" onClick={() => setIsMobileOptionsOpen(false)} /></div>
        {renderMoreOptions()}
      </div>
    </dialog>
    {playbackNotice && <p className="field-help playback-notice" role="status">{playbackNotice}</p>}
    <details className="playback-settings"><summary><Settings2 aria-hidden="true" size={14} /><span>Preferências do player</span><ChevronDown aria-hidden="true" className="playback-settings-chevron" size={14} /></summary><SettingSwitch checked={rememberMediaPreferences} description="Mantém o mesmo volume e a mesma velocidade nas próximas sessões." icon={Volume2} onChange={onSetRememberMediaPreferences} title="Lembrar volume e velocidade" /></details>
    {activeVideo && <details className="keyboard-help"><summary title="Ver atalhos de teclado"><Keyboard aria-hidden="true" size={14} />Atalhos</summary><ShortcutList /></details>}
  </div>;
}

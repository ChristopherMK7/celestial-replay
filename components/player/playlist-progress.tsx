import type { CSSProperties } from "react";

import type { PlaylistSegment } from "@/lib/playback-progress";
import { formatTime } from "@/lib/formatters";

type PlaylistProgressProps = {
  completedRepetitions: number;
  currentRepetitionProgress: number;
  progress: number;
  segments: PlaylistSegment[];
  totalRepetitions: number;
};

export function PlaylistProgress({ completedRepetitions, currentRepetitionProgress, progress, segments, totalRepetitions }: PlaylistProgressProps) {
  return <div className="playlist-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)} aria-label={`Progresso da playlist: ${completedRepetitions} de ${totalRepetitions} repetições concluídas`} style={{ "--playlist-progress": progress / 100 } as CSSProperties}>
    {segments.map((segment, index) => <span
      aria-hidden="true"
      className={`playlist-progress-segment${index < completedRepetitions ? " is-complete" : ""}${index === completedRepetitions ? " is-current" : ""}`}
      key={segment.id}
      style={{ "--segment-weight": segment.weight, ...(index === completedRepetitions ? { "--segment-progress": currentRepetitionProgress } : {}) } as CSSProperties}
      title={`${segment.label} · ≈ ${formatTime(segment.weight)}`}
    />)}
  </div>;
}

import Link from "next/link";
import type { CSSProperties } from "react";
import { AudioLines, CalendarClock, ChevronDown, ExternalLink, RotateCcw, Video, Youtube } from "lucide-react";

import { RepetitionOrbit } from "@/components/player/repetition-orbit";

import { displayHost, displaySource, historyDateTimeFormatter, historyDayLabel, type HistorySummary } from "@/lib/history-presentation";
import { pluralize } from "@/lib/pluralize";
import { youtubeIdFromSource } from "@/lib/playlist-verification";

type HistoryViewSummary = HistorySummary & { authorName: string | null; title: string };

function SourceIcon({ url }: { url: string }) {
  const host = displayHost(url);
  if (host.includes("youtube.com") || host === "youtu.be") return <Youtube aria-hidden="true" size={16} />;
  if (host.includes("soundcloud.com")) return <AudioLines aria-hidden="true" size={16} />;
  return <Video aria-hidden="true" size={16} />;
}

function HistoryThumb({ url }: { url: string }) {
  const id = youtubeIdFromSource(url);
  return <span className="history-thumb">
    {id ? <img alt="" decoding="async" loading="lazy" src={`https://i.ytimg.com/vi/${id}/mqdefault.jpg`} /> : <SourceIcon url={url} />}
  </span>;
}

export function HistoryDayGroup({ entries, index }: { entries: HistoryViewSummary[]; index: number }) {
  const [firstEntry] = entries;
  const totalRepetitions = entries.reduce((total, entry) => total + entry.completedRepetitions, 0);
  const totalSessions = entries.reduce((total, entry) => total + entry.sessions, 0);
  const isToday = new Date(firstEntry.completedAt).toDateString() === new Date().toDateString();
  return (
    <details className="history-day" open={isToday} style={{ "--history-day-index": index } as CSSProperties}>
      <summary>
        <h2>{historyDayLabel(firstEntry.completedAt)}</h2>
        <span>{entries.length} {pluralize(entries.length, "vídeo", "vídeos")} · {totalRepetitions}× em {totalSessions} {pluralize(totalSessions, "sessão", "sessões")}</span>
        <ChevronDown aria-hidden="true" size={16} />
      </summary>
      <ol className="history-feed">
        {entries.map((entry, entryIndex) => {
          const source = displaySource(entry.url);
          const date = historyDateTimeFormatter.format(entry.completedAt);
          return (
            <li key={entry.url} style={{ "--history-entry-index": entryIndex } as CSSProperties}>
              <article className="history-card">
                <HistoryThumb url={entry.url} />
                <div className="history-card-copy">
                  <a href={entry.url} rel="noreferrer" target="_blank" title={entry.url}>
                    <strong>{entry.title}</strong><ExternalLink aria-hidden="true" size={14} />
                  </a>
                  <p><CalendarClock aria-hidden="true" size={14} />{date}{entry.authorName ? ` · ${entry.authorName}` : ""}</p>
                  <a className="history-source-link" href={entry.url} rel="noreferrer" target="_blank" title={entry.url}>{source}</a>
                </div>
                <div className="history-card-actions">
                  <span className="timeline-count"><RepetitionOrbit done={entry.completedRepetitions} isCurrent={false} number={entry.completedRepetitions} total={entry.completedRepetitions} /><span className="sr-only">{entry.completedRepetitions} repetições </span>em {entry.sessions} {pluralize(entry.sessions, "sessão", "sessões")}</span>
                  <Link aria-label={`Repetir ${entry.title} com a mesma contagem: ${entry.completedRepetitions} repetições`} className="history-replay" title="Repetir com a mesma contagem" href={`/?source=${encodeURIComponent(entry.url)}&repetitions=${entry.completedRepetitions}`}>
                    <RotateCcw aria-hidden="true" size={16} />Repetir {entry.completedRepetitions}×
                  </Link>
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </details>
  );
}

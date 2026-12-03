import { Play } from "lucide-react";

type PlayerEmptyStateProps = { canSkip: boolean; error: boolean; isResolving: boolean; onRetry?: () => void; onSkip?: () => void };

export function PlayerEmptyState({ canSkip, error, isResolving, onRetry, onSkip }: PlayerEmptyStateProps) {
  const title = error ? "Não foi possível carregar esta fonte" : isResolving ? "Preparando mídia…" : "Cole um vídeo para preparar a repetição";
  const text = error ? "Tente novamente ou escolha outra fonte suportada." : isResolving ? "Preparando uma fonte reproduzível para esta sessão." : "A prévia aparece aqui antes de tocar.";
  const isIdle = !error && !isResolving;
  return <div className="player-empty">
    {isIdle ? <ConstellationMark /> : <span className="player-empty-icon"><Play aria-hidden="true" size={24} /></span>}
    <div><strong>{title}</strong><p>{text}</p></div>
    {onRetry && <div className="player-recovery">
      <button className="secondary-button" type="button" onClick={onRetry}>Tentar novamente</button>
      {canSkip && onSkip && <button className="secondary-button" type="button" onClick={onSkip}>Pular vídeo</button>}
    </div>}
  </div>;
}

// Primeiro nó da constelação = o play; os próximos são as repetições que ainda vão acontecer.
function ConstellationMark() {
  return <svg aria-hidden="true" className="player-empty-chart" viewBox="0 0 140 46">
    <path className="chart-line" d="M14 30 L50 14 L88 30 L126 12" />
    <circle className="chart-dot" cx="50" cy="14" r="2.5" />
    <circle className="chart-dot" cx="88" cy="30" r="2.5" />
    <circle className="chart-dot" cx="126" cy="12" r="2.5" />
    <circle className="chart-start" cx="14" cy="30" r="10" />
    <path className="chart-play" d="M11.5 25.5 L11.5 34.5 L19 30 Z" />
  </svg>;
}

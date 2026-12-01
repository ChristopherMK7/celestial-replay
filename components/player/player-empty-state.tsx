import { Play } from "lucide-react";

type PlayerEmptyStateProps = { canSkip: boolean; error: boolean; isResolving: boolean; onRetry?: () => void; onSkip?: () => void };

export function PlayerEmptyState({ canSkip, error, isResolving, onRetry, onSkip }: PlayerEmptyStateProps) {
  const title = error ? "Não foi possível carregar esta fonte" : isResolving ? "Preparando mídia…" : "Cole um vídeo para preparar a repetição";
  const text = error ? "Tente novamente ou escolha outra fonte suportada." : isResolving ? "Preparando uma fonte reproduzível para esta sessão." : "A prévia aparece aqui antes de tocar.";
  return <div className="player-empty">
    <span className="player-empty-icon"><Play aria-hidden="true" size={24} /></span>
    <div><strong>{title}</strong><p>{text}</p></div>
    {onRetry && <div className="player-recovery">
      <button className="secondary-button" type="button" onClick={onRetry}>Tentar novamente</button>
      {canSkip && onSkip && <button className="secondary-button" type="button" onClick={onSkip}>Pular vídeo</button>}
    </div>}
  </div>;
}

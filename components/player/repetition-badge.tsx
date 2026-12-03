import { RepetitionOrbit } from "@/components/player/repetition-orbit";
import { pluralize } from "@/lib/pluralize";

export function RepetitionBadge({ remaining, total }: { remaining: number; total: number }) {
  const done = Math.max(0, total - remaining);
  return <span className="player-repeat-badge">
    <RepetitionOrbit done={done} isCurrent number={Math.min(done + 1, total)} total={total} />
    {remaining} {pluralize(remaining, "repetição restante", "repetições restantes")}
  </span>;
}

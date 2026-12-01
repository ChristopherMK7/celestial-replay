import { Repeat2 } from "lucide-react";

import { pluralize } from "@/lib/pluralize";

const MAX_DOTS = 12;

export function RepetitionBadge({ remaining, total }: { remaining: number; total: number }) {
  const done = total - remaining;
  return <span className="player-repeat-badge">
    {total <= MAX_DOTS
      ? <span className="repeat-dots" aria-hidden="true">{Array.from({ length: total }, (_, step) => <i key={step} className={step < done ? "is-done" : step === done ? "is-current" : undefined} />)}</span>
      : <Repeat2 aria-hidden="true" size={14} />}
    {remaining} {pluralize(remaining, "repetição restante", "repetições restantes")}
  </span>;
}

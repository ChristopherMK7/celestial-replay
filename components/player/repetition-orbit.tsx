const SIZE = 30;
const RADIUS = 12;
const MAX_ARCS = 12;

// Polar → cartesian on the ring, angle 0 = top.
const point = (angle: number) => {
  const radians = ((angle - 90) * Math.PI) / 180;
  return `${(SIZE / 2 + RADIUS * Math.cos(radians)).toFixed(2)} ${(SIZE / 2 + RADIUS * Math.sin(radians)).toFixed(2)}`;
};

type RepetitionOrbitProps = {
  /** Repetitions already completed for this item. */
  done: number;
  /** Highlights the arc being played right now. */
  isCurrent: boolean;
  /** Catalog number shown inside the ring (1-based). */
  number: number;
  /** Total repetitions of the item. */
  total: number;
};

/** Catalog ring: one arc per repetition (capped at 12, proportional beyond that). */
export function RepetitionOrbit({ done, isCurrent, number, total }: RepetitionOrbitProps) {
  const safeTotal = Number.isFinite(total) && total > 0 ? Math.floor(total) : 1;
  const arcs = Math.min(safeTotal, MAX_ARCS);
  const filled = safeTotal > MAX_ARCS ? Math.round((Math.min(done, safeTotal) / safeTotal) * arcs) : Math.min(done, arcs);
  const step = 360 / arcs;
  const gap = arcs === 1 ? 0 : arcs > 6 ? 10 : 16;

  return <span className={`orbit${isCurrent ? " is-current" : ""}`} aria-hidden="true">
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`}>
      {Array.from({ length: arcs }, (_, index) => {
        const className = index < filled ? "is-done" : isCurrent && index === filled ? "is-playing" : undefined;
        if (arcs === 1) return <circle key={index} className={className} cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} />;
        const start = index * step + gap / 2;
        const end = (index + 1) * step - gap / 2;
        return <path key={index} className={className} d={`M ${point(start)} A ${RADIUS} ${RADIUS} 0 ${end - start > 180 ? 1 : 0} 1 ${point(end)}`} />;
      })}
    </svg>
    <b>{number}</b>
  </span>;
}

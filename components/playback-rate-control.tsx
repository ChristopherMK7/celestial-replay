import { SegmentedControl } from "@/components/segmented-control";

const RATES = [1, 1.5, 2];

type PlaybackRateControlProps = { onChange: (rate: number) => void; value: number; variant: "initial" | "live" };

// "initial" escolhe a velocidade antes de iniciar; "live" muda a velocidade durante a reprodução.
export function PlaybackRateControl({ onChange, value, variant }: PlaybackRateControlProps) {
  if (variant === "initial") {
    return <SegmentedControl className="control-group preview-rate" label="Velocidade inicial" onChange={onChange} options={RATES.map((rate) => ({ label: `${rate}x`, title: `Começar em ${rate}x`, value: rate }))} role="toolbar" value={value}>
      <span>Começar em</span>
    </SegmentedControl>;
  }
  return <SegmentedControl className="player-speed-control" label="Velocidade" onChange={onChange} options={RATES.map((rate) => ({ ariaLabel: `Velocidade ${rate}x`, label: `${rate}x`, value: rate }))} role="toolbar" value={value} />;
}

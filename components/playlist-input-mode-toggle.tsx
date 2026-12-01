import type { PlaylistInputMode } from "@/components/playlists/types";
import { SegmentedControl } from "@/components/segmented-control";

const OPTIONS = [{ label: "Colar lista", value: "simple" as const }, { label: "Editar por campos", value: "advanced" as const }];

export function PlaylistInputModeToggle({ onChange, value }: { onChange: (mode: PlaylistInputMode) => void; value: PlaylistInputMode }) {
  return <SegmentedControl className="playlist-input-mode" label="Forma de montar a playlist" onChange={onChange} options={OPTIONS} value={value} />;
}

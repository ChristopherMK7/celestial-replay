import { describe, expect, it } from "vitest";

import { getProgressLabel } from "@/lib/replay-session";

describe("getProgressLabel", () => {
  it("omits the video counter for a single video", () => {
    expect(getProgressLabel({ completedRepetitions: 0, queueLength: 1, totalRepetitions: 5, videoIndex: 0 })).toBe("0 de 5 repetições concluídas");
  });

  it("shows the video counter for a playlist", () => {
    expect(getProgressLabel({ completedRepetitions: 3, queueLength: 4, totalRepetitions: 9, videoIndex: 1 })).toBe("Vídeo 2 de 4 · 3 de 9 repetições concluídas");
  });
});

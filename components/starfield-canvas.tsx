"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

import Galaxy from "@/components/galaxy";

export function StarfieldCanvas({ paused = false }: { paused?: boolean }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return createPortal(<div className="starfield" aria-hidden="true">
    <Galaxy starColors={["#a0befa", "#dce7ff"]} density={0.7} layers={2}
      glowIntensity={0.22} flareIntensity={0.2} starSpeed={0.08} speed={0.4}
      rotationSpeed={0.008} twinkleIntensity={0.12} opacity={0.65} dpr={1}
      mouseInteraction={false} mouseRepulsion={false} clickWarp={false}
      intro={false} transparent={true} disableAnimation={paused} />
  </div>, document.body);
}

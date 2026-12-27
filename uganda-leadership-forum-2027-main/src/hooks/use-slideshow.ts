import { useEffect, useState } from "react";

/** Auto-advancing index with a pause control. Never starts for visitors who prefer reduced motion. */
export function useSlideshow(count: number, intervalMs: number) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (!playing || count < 2) return;
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % count), intervalMs);
    return () => window.clearTimeout(id);
  }, [playing, index, count, intervalMs]);

  return { index, setIndex, playing, toggle: () => setPlaying((p) => !p) };
}

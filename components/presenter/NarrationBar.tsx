"use client";

import { useStore } from "@/lib/store";
import { DEFAULT_NARRATION } from "@/lib/mock-data";
import { useMemo } from "react";

export function NarrationBar() {
  const { state } = useStore();
  const sec = state.presenterElapsedSec;
  const cue = useMemo(() => {
    if (!state.presenterActive) return null;
    let active = DEFAULT_NARRATION[0];
    for (const c of DEFAULT_NARRATION) {
      if (sec >= c.time) active = c;
    }
    return active;
  }, [sec, state.presenterActive]);

  if (!state.presenterActive || !cue) return null;
  const progress = Math.min(100, (sec / 60) * 100);

  return (
    <div className="pointer-events-none fixed bottom-6 left-1/2 z-50 w-[min(900px,90vw)] -translate-x-1/2">
      <div className="glass-strong rounded-xl border border-cyan-neon/35 px-6 py-4 shadow-glow-cyan-lg">
        <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.22em] text-cyan-neon">
          <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-cyan-neon shadow-[0_0_8px_rgba(0,212,255,0.8)]" />
          演讲模式 · NARRATION · t={sec.toFixed(1)}s
        </div>
        <div className="mt-2 text-lg leading-snug text-ink animate-fade-in">
          {cue.text}
        </div>
        <div className="mt-3 h-[2px] w-full overflow-hidden rounded bg-white/[0.06]">
          <div
            className="h-full bg-gradient-to-r from-cyan-neon to-gold transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}

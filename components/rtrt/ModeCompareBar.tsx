"use client";

import * as React from "react";
import { GlassPanel } from "@/components/shared/GlassPanel";
import { Badge } from "@/components/ui/badge";
import { RELEASE_TIMELINE, BATCH_TOTAL_MIN, CM_TOTAL_MIN } from "@/lib/rtrt-data";
import { Clock, Timer, TrendingDown, DollarSign } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Horizontal mode-compare bar.
 * Top bar: Batch mode (8 days) — segments scaled to BATCH_TOTAL_MIN
 * Bottom bar: CM+AI (4 min) — at the same scale this is ~invisible,
 * so we render it on a "zoomed-in" second strip that shows the 4-min detail.
 */
export function ModeCompareBar() {
  const totalDelta = BATCH_TOTAL_MIN - CM_TOTAL_MIN;
  const reductionPct = 100 * (1 - CM_TOTAL_MIN / BATCH_TOTAL_MIN);

  return (
    <GlassPanel className="p-4" tone="gold">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-ink-muted">
          <Timer className="h-3.5 w-3.5 text-gold" />
          放行时长对比 · Batch vs CM+AI RTRT
        </div>
        <div className="flex items-center gap-3 text-[11px]">
          <span className="flex items-center gap-1 text-ink-muted">
            <TrendingDown className="h-3.5 w-3.5 text-ok" />
            放行周期缩短
            <span className="font-mono text-base font-semibold text-ok">{reductionPct.toFixed(2)}%</span>
          </span>
          <span className="flex items-center gap-1 text-ink-muted">
            <DollarSign className="h-3.5 w-3.5 text-gold" />
            释放在制品库存
            <span className="font-mono text-base font-semibold text-gold">~$3.4M / 年</span>
          </span>
        </div>
      </div>

      {/* Batch mode bar */}
      <div className="mb-1 flex items-center justify-between text-[11px]">
        <div className="flex items-center gap-2">
          <span className="rounded bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-ink-muted">
            传统 Batch
          </span>
          <span className="text-ink-dim">取样 → 离线 QC → HPLC → 复核 → QA 放行</span>
        </div>
        <span className="flex items-center gap-1.5 font-mono text-ink">
          <Clock className="h-3.5 w-3.5 text-ink-muted" />
          <span className="text-base font-semibold text-alert">8.0 days</span>
          <span className="text-[10px] text-ink-dim">{BATCH_TOTAL_MIN.toLocaleString()} min</span>
        </span>
      </div>
      <div className="relative h-9 overflow-hidden rounded-md border border-white/[0.06] bg-elev-2">
        <div className="flex h-full">
          {RELEASE_TIMELINE.batch.map((seg, i) => {
            const w = (seg.durationMin / BATCH_TOTAL_MIN) * 100;
            return (
              <div
                key={i}
                style={{ width: `${w}%`, background: `linear-gradient(180deg, ${seg.color}cc, ${seg.color}99)` }}
                className="relative flex items-center justify-center border-r border-bg/40 last:border-r-0"
              >
                <span className="px-2 text-[10px] font-semibold text-bg drop-shadow-[0_1px_0_rgba(255,255,255,0.45)]">
                  {seg.stage}
                </span>
                <span className="absolute bottom-0.5 right-1 font-mono text-[9px] text-bg/80 drop-shadow-[0_1px_0_rgba(255,255,255,0.35)]">
                  {(seg.durationMin / 60 / 24).toFixed(1)}d
                </span>
              </div>
            );
          })}
        </div>
        {/* faux scan line */}
        <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-bg/50 to-transparent" />
      </div>

      {/* Comparison arrow + reduction visual */}
      <div className="my-2 flex items-center gap-2">
        <div className="h-px flex-1 bg-gradient-to-r from-alert/40 via-gold/60 to-ok/70" />
        <Badge variant="ok" className="px-2 py-1">
          <TrendingDown className="h-3.5 w-3.5" />
          缩短约 {(totalDelta / 60 / 24).toFixed(1)} 天 · 99.97% 时长压缩
        </Badge>
        <div className="h-px flex-1 bg-gradient-to-l from-alert/40 via-gold/60 to-ok/70" />
      </div>

      {/* CM+AI RTRT bar (shown at its own scale for visibility) */}
      <div className="mb-1 flex items-center justify-between text-[11px]">
        <div className="flex items-center gap-2">
          <span className="rounded border border-cyan-neon/40 bg-cyan-neon/10 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-cyan-neon">
            CM + AI RTRT
          </span>
          <span className="text-ink-dim">PAT 采集 → 模型预测 → AI 决策 → 电子审签</span>
        </div>
        <span className="flex items-center gap-1.5 font-mono text-ink">
          <Clock className="h-3.5 w-3.5 text-cyan-neon" />
          <span className="text-base font-semibold text-ok">4.0 min</span>
          <span className="text-[10px] text-ink-dim">{CM_TOTAL_MIN.toLocaleString()} min</span>
        </span>
      </div>
      <div className="relative h-9 overflow-hidden rounded-md border border-cyan-neon/40 bg-elev-2 shadow-[0_0_24px_rgba(0,212,255,0.18)]">
        <div className="flex h-full">
          {RELEASE_TIMELINE.cm.map((seg, i) => {
            const w = (seg.durationMin / CM_TOTAL_MIN) * 100;
            return (
              <div
                key={i}
                style={{ width: `${w}%`, background: `linear-gradient(180deg, ${seg.color}, ${seg.color}cc)` }}
                className="relative flex items-center justify-center border-r border-bg/30 last:border-r-0"
              >
                <span className="px-1.5 text-[10px] font-medium text-bg">
                  {seg.stage}
                </span>
                <span className="absolute bottom-0.5 right-1 font-mono text-[9px] text-bg/80">
                  {seg.durationMin >= 1 ? `${seg.durationMin}min` : `${(seg.durationMin * 60).toFixed(0)}s`}
                </span>
              </div>
            );
          })}
        </div>
        {/* shimmer */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/8 to-transparent animate-shimmer" />
      </div>

      {/* Footer micro-stats */}
      <div className="mt-3 grid grid-cols-4 gap-2">
        {[
          { label: "首次合格率", value: "99.4%", delta: "+8.1 pp", tone: "ok" },
          { label: "在制品库存", value: "↓ 73%", delta: "8d → 4min", tone: "cyan" },
          { label: "QC 取样次数", value: "0", delta: "vs 24 / 批", tone: "gold" },
          { label: "审签电子化", value: "100%", delta: "FDA 21 CFR 11", tone: "ok" },
        ].map((s) => (
          <div
            key={s.label}
            className={cn(
              "rounded-md border bg-elev-2/60 px-3 py-2",
              s.tone === "ok" && "border-ok/30",
              s.tone === "cyan" && "border-cyan-neon/30",
              s.tone === "gold" && "border-gold/30"
            )}
          >
            <div className="text-[10px] uppercase tracking-widest text-ink-dim">{s.label}</div>
            <div
              className={cn(
                "mt-0.5 font-mono text-lg font-semibold",
                s.tone === "ok" && "text-ok",
                s.tone === "cyan" && "text-cyan-neon",
                s.tone === "gold" && "text-gold"
              )}
            >
              {s.value}
            </div>
            <div className="font-mono text-[10px] text-ink-muted">{s.delta}</div>
          </div>
        ))}
      </div>
    </GlassPanel>
  );
}

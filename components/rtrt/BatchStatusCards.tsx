"use client";

import * as React from "react";
import { useStore } from "@/lib/store";
import { GlassPanel } from "@/components/shared/GlassPanel";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { BATCH_DECISIONS } from "@/lib/rtrt-data";
import { Batch } from "@/lib/types";
import { CheckCircle2, Pause, PlayCircle, Clock, Layers, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

function decisionMeta(d: "RELEASE" | "HOLD" | "PENDING") {
  if (d === "RELEASE")
    return {
      label: "实时放行",
      sub: "REAL-TIME RELEASED",
      tone: "ok",
      Icon: CheckCircle2,
      ring: "ring-ok/40 shadow-[0_0_28px_rgba(34,227,163,0.32)]",
      bar: "bg-ok",
    };
  if (d === "HOLD")
    return {
      label: "暂缓放行",
      sub: "HOLD · NEEDS REVIEW",
      tone: "gold",
      Icon: Pause,
      ring: "ring-gold/45 shadow-glow-gold",
      bar: "bg-gold",
    };
  return {
    label: "运行中",
    sub: "IN PROGRESS",
    tone: "cyan",
    Icon: PlayCircle,
    ring: "ring-cyan-neon/40 shadow-glow-cyan",
    bar: "bg-cyan-neon",
  };
}

function formatETA(ts?: number) {
  if (!ts) return "—";
  const d = new Date(ts);
  return `${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`;
}

interface BatchStatusCardProps {
  batch: Batch;
  selected: boolean;
  onSelect: () => void;
}

export function BatchStatusCard({ batch, selected, onSelect }: BatchStatusCardProps) {
  const decision = BATCH_DECISIONS[batch.id];
  const dec: "RELEASE" | "HOLD" | "PENDING" =
    decision?.releaseDecision ??
    (batch.status === "released"
      ? "RELEASE"
      : batch.status === "on_hold"
        ? "HOLD"
        : "PENDING");
  const m = decisionMeta(dec);
  const Icon = m.Icon;

  // CQA chip summary
  const chips = decision?.checks.slice(0, 6) ?? [];

  return (
    <button
      onClick={onSelect}
      className={cn(
        "group relative w-full text-left",
        "glass rounded-xl p-3 transition-all",
        selected ? `ring-2 ${m.ring}` : "ring-1 ring-white/[0.05] hover:ring-cyan-neon/30"
      )}
    >
      {/* status accent strip */}
      <span className={cn("absolute left-0 top-3 h-10 w-[3px] rounded-r", m.bar)} />

      <div className="ml-2 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-[10px] text-ink-dim">{batch.line}</span>
            <span className="truncate text-[10px] text-ink-muted">{batch.product}</span>
          </div>
          <div className="font-mono text-base font-semibold text-ink">{batch.id}</div>
        </div>
        <Badge variant={m.tone as "ok" | "gold" | "default"} className="shrink-0 px-2 py-0.5 text-[10px]">
          <Icon className="h-3 w-3" />
          {m.label}
        </Badge>
      </div>

      {/* quality score circle */}
      <div className="ml-2 mt-2 flex items-end gap-3">
        <div className="relative h-12 w-12 shrink-0">
          <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
            <circle cx="18" cy="18" r="15" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="3" />
            <circle
              cx="18"
              cy="18"
              r="15"
              fill="none"
              stroke={dec === "RELEASE" ? "#22e3a3" : dec === "HOLD" ? "#ffb800" : "#00d4ff"}
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={`${(decision?.overallScore ?? batch.qualityScore) * 0.942} 200`}
              style={{ filter: "drop-shadow(0 0 4px currentColor)" }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="font-mono text-[11px] font-semibold text-ink">
              {(decision?.overallScore ?? batch.qualityScore).toFixed(1)}
            </span>
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2 text-[10px] text-ink-muted">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span className="font-mono">
                {batch.processTime.toFixed(0)}min · {batch.progressPct.toFixed(0)}%
              </span>
            </span>
            <span className="font-mono text-ink-dim">
              {batch.status === "released"
                ? `已放行 ${formatETA(batch.releasedAt)}`
                : `预计 ${formatETA(batch.predictedReleaseAt)}`}
            </span>
          </div>
          <Progress
            value={batch.progressPct}
            className="mt-1 h-1"
            indicatorClassName={cn(m.bar)}
          />
          {/* CQA chip summary inline */}
          <div className="mt-1.5 flex flex-wrap gap-1">
            {chips.slice(0, 4).map((c) => (
              <span
                key={c.id}
                className={cn(
                  "rounded px-1 py-0 text-[9px] font-mono",
                  c.status === "green"
                    ? "bg-ok/12 text-ok border border-ok/30"
                    : c.status === "amber"
                      ? "bg-gold/15 text-gold border border-gold/35"
                      : "bg-alert/15 text-alert border border-alert/40"
                )}
                title={`${c.label} = ${c.value} ${c.unit}`}
              >
                {c.label}
              </span>
            ))}
            {decision && decision.checks.length > 4 && (
              <span className="rounded px-1 py-0 text-[9px] text-ink-dim">
                +{decision.checks.length - 4}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* AI note for hold/critical */}
      {batch.note && (
        <div className="ml-2 mt-2 flex items-start gap-1.5 rounded border border-gold/30 bg-gold/10 px-1.5 py-1 text-[10px] text-gold">
          <Sparkles className="mt-0.5 h-3 w-3 shrink-0" />
          <span className="leading-tight">{batch.note}</span>
        </div>
      )}
    </button>
  );
}

export function BatchStatusCards({
  selectedBatchId,
  onSelect,
}: {
  selectedBatchId: string;
  onSelect: (id: string) => void;
}) {
  const { state } = useStore();
  return (
    <GlassPanel className="p-3">
      <div className="mb-2 flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-ink-muted">
        <Layers className="h-3.5 w-3.5 text-cyan-neon" />
        在产批次 · Lines 01-03
      </div>
      <div className="flex flex-col gap-2">
        {state.batches.map((b) => (
          <BatchStatusCard
            key={b.id}
            batch={b}
            selected={b.id === selectedBatchId}
            onSelect={() => onSelect(b.id)}
          />
        ))}
      </div>
    </GlassPanel>
  );
}

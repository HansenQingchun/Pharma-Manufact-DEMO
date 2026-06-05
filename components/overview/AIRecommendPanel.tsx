"use client";

import * as React from "react";
import { useStore } from "@/lib/store";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GlassPanel } from "@/components/shared/GlassPanel";
import { cn } from "@/lib/utils";
import { severityMeta, cqaLabel } from "@/lib/ai-recommender";
import {
  AlertOctagon,
  CheckCircle2,
  Search,
  X,
  Sparkles,
  Bot,
} from "lucide-react";
import { AIRecommendation } from "@/lib/types";

function ConfidenceBar({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const tone =
    value >= 0.9 ? "bg-ok" : value >= 0.75 ? "bg-cyan-neon" : "bg-gold";
  return (
    <div className="flex items-center gap-2">
      <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
        <div className={cn("h-full", tone)} style={{ width: `${pct}%` }} />
      </div>
      <span className="font-mono text-[11px] tabular-nums text-ink-muted">{pct}%</span>
    </div>
  );
}

function RecoCard({ r }: { r: AIRecommendation }) {
  const { acceptReco, ignoreReco, investigateReco } = useStore();
  const m = severityMeta(r.severity);
  const isHandled = r.status !== "new";

  return (
    <div
      className={cn(
        "relative animate-slide-in-right rounded-lg border p-3 transition-all",
        m.bg,
        m.border,
        isHandled ? "opacity-55" : m.glow
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Badge
            variant={
              r.severity === "critical"
                ? "alert"
                : r.severity === "warning"
                  ? "gold"
                  : "default"
            }
          >
            {r.severity === "critical" ? (
              <AlertOctagon className="h-3 w-3" />
            ) : r.severity === "warning" ? (
              <AlertOctagon className="h-3 w-3" />
            ) : (
              <Sparkles className="h-3 w-3" />
            )}
            {m.label}
          </Badge>
          <span className="font-mono text-[10px] text-ink-muted">
            t={r.processTime.toFixed(0)}min · {cqaLabel(r.cqa)}
          </span>
        </div>
        {isHandled && (
          <Badge variant="muted" className="capitalize">
            {r.status === "accepted"
              ? "已采纳"
              : r.status === "investigating"
                ? "调查中"
                : "已忽略"}
          </Badge>
        )}
      </div>

      <div className={cn("mt-2 text-sm leading-snug", m.tone)}>{r.message}</div>

      {r.rootCause !== "—" && (
        <div className="mt-2 rounded border border-white/[0.05] bg-white/[0.02] px-2 py-1.5">
          <div className="text-[10px] uppercase tracking-wider text-ink-dim">根因 · Root Cause</div>
          <div className="mt-0.5 text-xs text-ink-muted">{r.rootCause}</div>
        </div>
      )}

      <div className="mt-2 flex items-start gap-2 text-xs">
        <Bot className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-neon" />
        <div className="text-ink">{r.action}</div>
      </div>

      <div className="mt-2">
        <ConfidenceBar value={r.confidence} />
      </div>

      {!isHandled && (
        <div className="mt-3 flex items-center gap-2">
          <Button
            size="sm"
            variant="default"
            className="h-7 px-2.5 text-xs"
            onClick={() => acceptReco(r.id)}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            接受
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-7 px-2.5 text-xs"
            onClick={() => investigateReco(r.id)}
          >
            <Search className="h-3.5 w-3.5" />
            调查
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-7 px-2.5 text-xs"
            onClick={() => ignoreReco(r.id)}
          >
            <X className="h-3.5 w-3.5" />
            忽略
          </Button>
        </div>
      )}
    </div>
  );
}

export function AIRecommendPanel() {
  const { state } = useStore();
  const recos = state.recommendations;

  return (
    <GlassPanel className="flex h-full flex-col" tone="cyan">
      <div className="flex items-center justify-between gap-2 p-5 pb-3">
        <div>
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-ink-muted">
            <Sparkles className="h-3.5 w-3.5 text-cyan-neon" />
            AI 实时建议 · Live Suggestions
          </div>
          <div className="mt-0.5 text-xs text-ink-dim">
            模型 <span className="font-mono text-cyan-neon">PLS-V2 + GPT-4o-mini</span>·
            6-15s 滚动
          </div>
        </div>
        <Badge variant="default">
          <span className="dot-online" />
          {recos.filter((r) => r.status === "new").length} 待处理
        </Badge>
      </div>

      <ScrollArea className="flex-1 px-4 pb-4">
        <div className="flex flex-col gap-2.5">
          {recos.length === 0 ? (
            <div className="py-12 text-center text-xs text-ink-dim">
              等待第一条 AI 建议...
            </div>
          ) : (
            recos.map((r) => <RecoCard key={r.id} r={r} />)
          )}
        </div>
      </ScrollArea>
    </GlassPanel>
  );
}

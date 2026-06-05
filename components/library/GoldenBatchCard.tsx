"use client";

import * as React from "react";
import { GoldenBatchRecord } from "@/lib/types";
import { RadarFingerprint } from "./RadarFingerprint";
import { Badge } from "@/components/ui/badge";
import { Calendar, Crown, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  record: GoldenBatchRecord;
  selected: boolean;
  onSelect: () => void;
  rank?: number;
}

function rftTone(rft: number) {
  if (rft >= 96) return { ring: "ring-gold/55 shadow-glow-gold", color: "#ffb800", text: "text-gold" };
  if (rft >= 94) return { ring: "ring-cyan-neon/45 shadow-glow-cyan", color: "#00d4ff", text: "text-cyan-neon" };
  return { ring: "ring-ok/40 shadow-[0_0_18px_rgba(34,227,163,0.25)]", color: "#22e3a3", text: "text-ok" };
}

export function GoldenBatchCard({ record, selected, onSelect, rank }: Props) {
  const t = rftTone(record.rft);
  return (
    <button
      onClick={onSelect}
      className={cn(
        "group relative flex w-full items-stretch gap-3 rounded-xl p-3 text-left transition-all",
        "glass",
        selected
          ? `ring-2 ${t.ring}`
          : "ring-1 ring-white/[0.05] hover:ring-cyan-neon/30 hover:shadow-glow-cyan"
      )}
    >
      {/* rank badge */}
      {rank !== undefined && rank <= 3 && (
        <div
          className={cn(
            "absolute -top-2 -left-2 flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold ring-2 ring-bg",
            rank === 1 && "bg-gold text-bg shadow-glow-gold",
            rank === 2 && "bg-cyan-neon text-bg shadow-glow-cyan",
            rank === 3 && "bg-ok text-bg"
          )}
        >
          {rank === 1 ? <Crown className="h-3 w-3" /> : `#${rank}`}
        </div>
      )}

      {/* radar */}
      <div className="relative h-24 w-24 shrink-0">
        <RadarFingerprint record={record} size="sm" color={t.color} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-1">
            <span className="truncate text-sm font-semibold text-ink">{record.product}</span>
            <ChevronRight
              className={cn(
                "h-3.5 w-3.5 shrink-0 transition-transform",
                selected ? "text-cyan-neon translate-x-0.5" : "text-ink-dim group-hover:text-cyan-neon group-hover:translate-x-0.5"
              )}
            />
          </div>
          <div className="font-mono text-[10px] text-ink-muted">{record.batchNo}</div>
        </div>

        <div className="flex items-end justify-between">
          <div className="flex flex-col">
            <span className="text-[9px] uppercase tracking-widest text-ink-dim">RFT</span>
            <span className={cn("font-mono text-xl font-bold leading-none", t.text)}>
              {record.rft.toFixed(1)}
              <span className="ml-0.5 text-[10px] text-ink-muted">%</span>
            </span>
          </div>
          <Badge variant="outline" className="px-1.5 py-0.5 text-[9px]">
            <Calendar className="h-2.5 w-2.5" />
            {record.producedAt}
          </Badge>
        </div>
      </div>
    </button>
  );
}

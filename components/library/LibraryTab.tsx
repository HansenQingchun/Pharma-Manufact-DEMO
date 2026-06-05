"use client";

import * as React from "react";
import { GOLDEN_LIBRARY } from "@/lib/mock-data";
import { GoldenBatchCard } from "./GoldenBatchCard";
import { GoldenBatchDetail } from "./GoldenBatchDetail";
import { GlassPanel } from "@/components/shared/GlassPanel";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Filter, Library, Crown, Activity } from "lucide-react";
import { cn } from "@/lib/utils";

export function LibraryTab() {
  const sorted = React.useMemo(
    () => [...GOLDEN_LIBRARY].sort((a, b) => b.rft - a.rft),
    []
  );

  const [selectedId, setSelectedId] = React.useState<string>(sorted[0]?.id ?? "");
  const [search, setSearch] = React.useState("");

  const filtered = sorted.filter((g) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      g.product.toLowerCase().includes(q) ||
      g.batchNo.toLowerCase().includes(q) ||
      g.id.toLowerCase().includes(q)
    );
  });

  const selectedRecord =
    sorted.find((s) => s.id === selectedId) ?? sorted[0];

  // Summary stats
  const avgRft = sorted.reduce((s, x) => s + x.rft, 0) / sorted.length;
  const topRft = Math.max(...sorted.map((s) => s.rft));
  const latest = [...sorted].sort(
    (a, b) => +new Date(b.producedAt) - +new Date(a.producedAt)
  )[0];

  return (
    <div className="flex h-full flex-col gap-3 overflow-y-auto pr-1">
      {/* Toolbar */}
      <GlassPanel className="p-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Library className="h-4 w-4 text-gold" />
              <span className="text-[10px] uppercase tracking-[0.18em] text-ink-muted">
                Golden Batch Library
              </span>
            </div>
            <span className="h-4 w-px bg-white/10" />
            <span className="text-[11px] text-ink-muted">
              <span className="font-mono text-base font-bold text-gold">{sorted.length}</span>
              <span className="ml-1">条入库批次</span>
            </span>
            <span className="text-[11px] text-ink-muted">
              平均 RFT
              <span className="ml-1 font-mono text-sm font-semibold text-cyan-neon">
                {avgRft.toFixed(1)}%
              </span>
            </span>
            <span className="text-[11px] text-ink-muted">
              最高 RFT
              <span className="ml-1 font-mono text-sm font-semibold text-gold glow-text-gold">
                {topRft.toFixed(1)}%
              </span>
            </span>
            <span className="text-[11px] text-ink-muted">
              最新入库
              <span className="ml-1 font-mono text-[11px] text-ink">
                {latest?.producedAt}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-dim" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="搜索产品 / 批次号"
                className={cn(
                  "h-7 w-48 rounded-md border border-white/[0.08] bg-elev-2/60 pl-7 pr-2",
                  "text-[11px] text-ink placeholder:text-ink-dim",
                  "focus:border-cyan-neon/50 focus:outline-none focus:ring-1 focus:ring-cyan-neon/30"
                )}
              />
            </div>
            <Button variant="outline" size="sm" className="h-7 px-2 text-[10px]">
              <Filter className="h-3 w-3" />
              筛选
            </Button>
            <Button variant="primary" size="sm" className="h-7 px-2 text-[10px]">
              <Activity className="h-3 w-3" />
              DTW 相似度搜索
            </Button>
            <Button variant="gold" size="sm" className="h-7 px-2 text-[10px]">
              <Plus className="h-3 w-3" />
              提名新黄金批次
            </Button>
          </div>
        </div>
      </GlassPanel>

      {/* Main split: card grid + detail */}
      <div className="grid min-h-0 flex-1 grid-cols-[1fr_minmax(460px,520px)] gap-3">
        {/* Card grid */}
        <GlassPanel className="p-3">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-ink-muted">
              <Crown className="h-3.5 w-3.5 text-gold" />
              入库批次 · 按 RFT 排名
            </div>
            <Badge variant="muted" className="text-[10px]">
              {filtered.length} / {sorted.length}
            </Badge>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {filtered.map((g, i) => (
              <GoldenBatchCard
                key={g.id}
                record={g}
                selected={g.id === selectedId}
                onSelect={() => setSelectedId(g.id)}
                rank={i + 1}
              />
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="mt-6 text-center text-xs text-ink-dim">
              没有匹配的黄金批次
            </div>
          )}
        </GlassPanel>

        {/* Detail panel */}
        {selectedRecord && (
          <GoldenBatchDetail record={selectedRecord} candidates={sorted} />
        )}
      </div>
    </div>
  );
}

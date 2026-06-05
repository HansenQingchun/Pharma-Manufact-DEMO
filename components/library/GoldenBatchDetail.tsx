"use client";

import * as React from "react";
import { GoldenBatchRecord, CQA, CQA_LIST, CQA_META } from "@/lib/types";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import { GlassPanel } from "@/components/shared/GlassPanel";
import { RadarFingerprint } from "./RadarFingerprint";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  buildGoldenSeries,
  PROCESS_DURATION,
  fingerprintFor,
  dtwDistance,
} from "@/lib/golden-batch";
import {
  Sparkles,
  Activity,
  GitCompareArrows,
  Download,
  PinIcon,
  Crown,
  TrendingUp,
} from "lucide-react";

interface MiniTimelineProps {
  cqa: CQA;
  color: string;
}

function MiniTimeline({ cqa, color }: MiniTimelineProps) {
  const data = React.useMemo(() => buildGoldenSeries(cqa), [cqa]);
  const meta = CQA_META[cqa];
  return (
    <div className="rounded-lg border border-white/[0.05] bg-elev-2/40 p-2">
      <div className="mb-1 flex items-center justify-between">
        <span className="text-[10px] font-medium text-ink">{meta.label}</span>
        <span className="font-mono text-[9px] text-ink-dim">
          target {meta.rawTarget} {meta.unit}
        </span>
      </div>
      <div className="h-12 w-full" style={{ minWidth: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 2, bottom: 2, left: 2 }}>
            <defs>
              <linearGradient id={`gb-${cqa}`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.6} />
                <stop offset="100%" stopColor={color} stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <XAxis dataKey="t" hide domain={[0, PROCESS_DURATION]} />
            <YAxis hide domain={[0.2, 0.8]} />
            <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
            <ReferenceLine y={0.5} stroke="rgba(255,255,255,0.18)" strokeDasharray="2 3" />
            <Area
              type="monotone"
              dataKey="golden"
              stroke={color}
              strokeWidth={1.6}
              fill={`url(#gb-${cqa})`}
              isAnimationActive={false}
              style={{ filter: `drop-shadow(0 0 4px ${color}aa)` }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

interface Props {
  record: GoldenBatchRecord;
  candidates: GoldenBatchRecord[]; // for compare
}

export function GoldenBatchDetail({ record, candidates }: Props) {
  const [compareId, setCompareId] = React.useState<string | null>(null);
  const compareRecord = candidates.find((c) => c.id === compareId) ?? null;

  // DTW similarity: both vectors are already on 0..100 scale (fingerprintFor returns 60..100).
  const livePrint = CQA_LIST.map((cqa) => fingerprintFor(cqa));
  const recPrint = record.fingerprint.map((p) => p.value);
  const dtw = dtwDistance(livePrint, recPrint);
  // dtw on this scale ~= 0..15; map to similarity %
  const similarityPct = Math.max(0, Math.min(100, 100 - dtw * 4));

  const cqaColors = [
    { cqa: "assay" as CQA, color: CQA_META.assay.color },
    { cqa: "moisture" as CQA, color: CQA_META.moisture.color },
    { cqa: "particle_size" as CQA, color: CQA_META.particle_size.color },
    { cqa: "hardness" as CQA, color: CQA_META.hardness.color },
    { cqa: "dissolution" as CQA, color: CQA_META.dissolution.color },
  ];

  const isRank1 = record.rft === Math.max(...candidates.map((c) => c.rft));

  return (
    <GlassPanel className="flex h-full flex-col p-4" tone="gold">
      {/* Header */}
      <div className="mb-3 flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Crown className={isRank1 ? "h-4 w-4 text-gold" : "h-4 w-4 text-ink-dim"} />
            <span className="text-[10px] uppercase tracking-[0.18em] text-ink-muted">
              Golden Batch Detail
            </span>
          </div>
          <div className="mt-1 text-base font-semibold text-ink">{record.product}</div>
          <div className="font-mono text-[11px] text-ink-muted">
            {record.batchNo} · {record.producedAt}
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <div className="flex items-center gap-1.5">
            <span className="text-[9px] uppercase tracking-widest text-ink-dim">RFT</span>
            <span className="font-mono text-2xl font-bold text-gold glow-text-gold">
              {record.rft.toFixed(1)}%
            </span>
          </div>
          <Badge variant="ok" className="text-[10px]">
            <TrendingUp className="h-3 w-3" />
            vs 行业均值 +{(record.rft - 82).toFixed(1)} pp
          </Badge>
        </div>
      </div>

      {/* Radar + meta side-by-side */}
      <div className="grid grid-cols-[180px_1fr] gap-3">
        <div className="relative h-44 rounded-lg border border-gold/25 bg-bg/40 p-1">
          <RadarFingerprint
            record={record}
            size="md"
            color="#ffb800"
            showAxis
            compareTo={compareRecord ?? undefined}
          />
          {compareRecord && (
            <div className="absolute bottom-1 left-1 right-1 flex items-center justify-between text-[9px]">
              <span className="flex items-center gap-1 text-gold">
                <span className="h-1.5 w-1.5 rounded-full bg-gold" /> {record.batchNo.split("-")[0]}
              </span>
              <span className="flex items-center gap-1 text-cyan-neon">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-neon" />{" "}
                {compareRecord.batchNo.split("-")[0]}
              </span>
            </div>
          )}
        </div>

        {/* Right column: DTW + actions */}
        <div className="flex flex-col gap-2">
          {/* DTW vs live */}
          <div className="rounded-lg border border-cyan-neon/25 bg-cyan-neon/8 p-2">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[11px] text-ink-muted">
                <GitCompareArrows className="h-3.5 w-3.5 text-cyan-neon" />
                与在产 Batch A 的 DTW 相似度
              </span>
              <span className="font-mono text-sm font-bold text-cyan-neon">
                {similarityPct.toFixed(1)}%
              </span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-bg/60">
              <div
                className="h-full bg-gradient-to-r from-cyan-neon to-ok shadow-glow-cyan"
                style={{ width: `${Math.min(100, similarityPct)}%` }}
              />
            </div>
            <div className="mt-1 text-[10px] text-ink-dim">
              当前批次轨迹与该黄金批次指纹高度吻合
            </div>
          </div>

          {/* Compare selector */}
          <div className="rounded-lg border border-white/[0.06] bg-elev-2/50 p-2">
            <div className="mb-1 text-[10px] uppercase tracking-widest text-ink-dim">
              叠加另一条黄金批次
            </div>
            <div className="flex flex-wrap gap-1">
              {candidates
                .filter((c) => c.id !== record.id)
                .slice(0, 4)
                .map((c) => {
                  const active = c.id === compareId;
                  return (
                    <button
                      key={c.id}
                      onClick={() => setCompareId(active ? null : c.id)}
                      className={
                        "rounded border px-1.5 py-0.5 text-[9px] font-mono transition-all " +
                        (active
                          ? "border-cyan-neon bg-cyan-neon/15 text-cyan-neon shadow-glow-cyan"
                          : "border-white/10 text-ink-muted hover:border-cyan-neon/40 hover:text-cyan-neon")
                      }
                    >
                      {c.batchNo}
                    </button>
                  );
                })}
            </div>
          </div>

          {/* Quick actions */}
          <div className="flex flex-wrap gap-1">
            <Button variant="primary" size="sm" className="h-7 px-2 text-[10px]">
              <PinIcon className="h-3 w-3" />
              设为目标曲线
            </Button>
            <Button variant="outline" size="sm" className="h-7 px-2 text-[10px]">
              <Download className="h-3 w-3" />
              导出 CSV
            </Button>
          </div>
        </div>
      </div>

      {/* 5 CQA timelines */}
      <div className="mt-3">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-ink-muted">
            <Activity className="h-3.5 w-3.5 text-gold" />
            全工艺时间轴 · 5 CQA · 0 → {PROCESS_DURATION} min
          </span>
          <span className="font-mono text-[10px] text-ink-dim">
            采样 500ms · 2 万 + 数据点 / CQA
          </span>
        </div>
        <div className="grid grid-cols-5 gap-2">
          {cqaColors.map(({ cqa, color }) => (
            <MiniTimeline key={cqa} cqa={cqa} color={color} />
          ))}
        </div>
      </div>

      {/* Footer insight */}
      <div className="mt-3 flex items-start gap-2 rounded-lg border border-gold/30 bg-gold/8 p-2">
        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
        <div className="text-[11px] text-ink-muted">
          该黄金批次代表 <span className="text-gold">{record.product}</span> 最优工艺窗口。AI
          将其指纹作为放行决策、PID 控制参考、以及偏差预警基线。
          <span className="text-ink-dim">
            {" "}
            类似批次 · 上次取用 8 天前 · 已被 3 条新批次匹配。
          </span>
        </div>
      </div>
    </GlassPanel>
  );
}

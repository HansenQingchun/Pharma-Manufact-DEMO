"use client";

import * as React from "react";
import {
  Area,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
  ReferenceLine,
  ReferenceArea,
} from "recharts";
import { useStore } from "@/lib/store";
import {
  buildGoldenSeries,
  buildHistoricalMeanSeries,
  PROCESS_DURATION,
} from "@/lib/golden-batch";
import { CQA, CQA_LIST, CQA_META } from "@/lib/types";
import { GlassPanel } from "@/components/shared/GlassPanel";
import { Badge } from "@/components/ui/badge";
import { cn, formatNum } from "@/lib/utils";
import { AlertTriangle, Pause, Play, Zap, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";

// Merge golden + sigma + current + historical into a single chart series.
type Row = {
  t: number;
  golden: number;
  sigmaUp: number;
  sigmaDown: number;
  historical: number;
  current?: number;
  currentRed?: number; // separate field so red segments overlay
  band: [number, number]; // for Area
};

function buildChartData(
  cqa: CQA,
  current: { t: number; current: number; deviation: number }[]
): Row[] {
  const g = buildGoldenSeries(cqa);
  const h = buildHistoricalMeanSeries(cqa);
  const curMap = new Map(current.map((p) => [p.t, p]));
  return g.map((p, i) => {
    const c = curMap.get(p.t);
    const dev = c?.deviation ?? 0;
    const isRed = c ? Math.abs(dev) > 2 : false;
    return {
      t: p.t,
      golden: p.golden,
      sigmaUp: p.sigmaUp,
      sigmaDown: p.sigmaDown,
      historical: h[i].historical,
      current: c?.current,
      currentRed: isRed ? c?.current : undefined,
      band: [p.sigmaDown, p.sigmaUp],
    };
  });
}

// Find contiguous deviation segments for ReferenceArea overlay
function findDeviationSegments(rows: Row[]): { x1: number; x2: number }[] {
  const segs: { x1: number; x2: number }[] = [];
  let start: number | null = null;
  for (const r of rows) {
    if (r.currentRed !== undefined) {
      if (start === null) start = r.t;
    } else if (start !== null) {
      segs.push({ x1: start, x2: r.t });
      start = null;
    }
  }
  if (start !== null) segs.push({ x1: start, x2: rows[rows.length - 1].t });
  return segs;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: Array<{ dataKey?: string; value?: number }>;
  label?: number | string;
}
function ChartTooltip({ active, payload, label }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  const get = (k: string) => payload.find((p) => p.dataKey === k)?.value;
  const current = get("current");
  const golden = get("golden");
  const dev =
    current != null && golden != null
      ? ((current - golden) / 0.03).toFixed(2)
      : null;
  return (
    <div className="glass-strong rounded-md border border-cyan-neon/30 px-3 py-2 text-xs">
      <div className="font-mono text-cyan-neon">t = {label} min</div>
      {golden != null && (
        <div className="mt-1 flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded bg-gold" />
          <span className="text-ink-muted">黄金批次</span>
          <span className="ml-auto font-mono tabular-nums">{formatNum(golden, 3)}</span>
        </div>
      )}
      {current != null && (
        <div className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded bg-cyan-neon" />
          <span className="text-ink-muted">当前批次</span>
          <span className="ml-auto font-mono tabular-nums">{formatNum(current, 3)}</span>
        </div>
      )}
      {dev != null && (
        <div className="mt-1 text-ink-dim">
          偏差: <span className="font-mono">{dev}σ</span>
        </div>
      )}
    </div>
  );
}

export function GoldenBatchChart() {
  const { state, setCQA, togglePlay, injectDeviation } = useStore();
  const cqa = state.selectedCQA;
  const data = React.useMemo(
    () => buildChartData(cqa, state.currentSeries[cqa]),
    [cqa, state.currentSeries]
  );
  const deviationSegs = React.useMemo(() => findDeviationSegments(data), [data]);

  const meta = CQA_META[cqa];
  const tNow = state.processTime;
  const currentDev =
    state.currentSeries[cqa].length > 0
      ? state.currentSeries[cqa][state.currentSeries[cqa].length - 1].deviation
      : 0;
  const inAlert = Math.abs(currentDev) > 2;

  return (
    <GlassPanel className="flex h-full flex-col" tone={inAlert ? "alert" : "cyan"}>
      {/* header */}
      <div className="flex items-start justify-between gap-4 p-5 pb-3">
        <div>
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-ink-muted">
            <Activity className="h-3.5 w-3.5 text-cyan-neon" />
            黄金批次比对 · Golden Batch Comparison
          </div>
          <div className="mt-1.5 flex items-baseline gap-3">
            <h2 className="text-xl font-semibold text-ink">
              Batch <span className="glow-text-cyan font-mono">B-2026-0521-A</span>
            </h2>
            <span className="text-xs text-ink-dim">
              Metformin XR 500mg · Line-01 · 工艺时间{" "}
              <span className="font-mono text-cyan-neon">
                {tNow.toFixed(1)}
              </span>{" "}
              / {PROCESS_DURATION} min
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {inAlert && (
            <Badge variant="alert" className="animate-pulse">
              <AlertTriangle className="h-3 w-3" />
              偏离 {currentDev.toFixed(2)}σ
            </Badge>
          )}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => togglePlay()}
            title={state.running ? "暂停" : "继续"}
          >
            {state.running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
          <Button
            size="sm"
            variant="gold"
            onClick={() => injectDeviation(8)}
            title="注入一次 2-3σ 偏离事件"
          >
            <Zap className="h-3.5 w-3.5" />
            注入偏离
          </Button>
        </div>
      </div>

      {/* CQA selector */}
      <div className="flex flex-wrap items-center gap-1 px-5 pb-3">
        {CQA_LIST.map((c) => {
          const m = CQA_META[c];
          const active = c === cqa;
          return (
            <button
              key={c}
              onClick={() => setCQA(c)}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs transition-all",
                active
                  ? "bg-cyan-neon/15 text-cyan-neon shadow-glow-cyan border border-cyan-neon/35"
                  : "border border-transparent text-ink-muted hover:text-ink hover:bg-white/[0.03]"
              )}
            >
              <span
                className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full align-middle"
                style={{ background: m.color }}
              />
              {m.label}
              <span className="ml-1.5 text-[10px] text-ink-dim">{m.unit}</span>
            </button>
          );
        })}
      </div>

      {/* chart */}
      <div className="relative flex-1 p-2 pr-5">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 8 }}>
            <defs>
              <linearGradient id="gold-band" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffb800" stopOpacity={0.22} />
                <stop offset="100%" stopColor="#ffb800" stopOpacity={0.05} />
              </linearGradient>
              <linearGradient id="current-line" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#00d4ff" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#00d4ff" stopOpacity={1} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(0,212,255,0.06)" strokeDasharray="3 4" />
            <XAxis
              dataKey="t"
              type="number"
              domain={[0, PROCESS_DURATION]}
              ticks={[0, 20, 40, 60, 80, 100, 120]}
              tick={{ fill: "#8a96ad", fontSize: 11 }}
              axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
              tickLine={{ stroke: "rgba(255,255,255,0.08)" }}
              label={{
                value: "工艺时间 (min)",
                position: "insideBottom",
                offset: -4,
                fill: "#56627a",
                fontSize: 11,
              }}
            />
            <YAxis
              domain={[0, 1]}
              ticks={[0, 0.25, 0.5, 0.75, 1]}
              tick={{ fill: "#8a96ad", fontSize: 11 }}
              axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
              tickLine={{ stroke: "rgba(255,255,255,0.08)" }}
              tickFormatter={(v) => v.toFixed(2)}
              label={{
                value: "归一化 CQA",
                angle: -90,
                position: "insideLeft",
                offset: 15,
                fill: "#56627a",
                fontSize: 11,
              }}
            />
            <Tooltip
              content={<ChartTooltip />}
              cursor={{ stroke: "rgba(0,212,255,0.35)", strokeDasharray: "3 3" }}
            />

            {/* spec lines (red dashed) */}
            <ReferenceLine
              y={0.25}
              stroke="#ff5e3a"
              strokeDasharray="4 4"
              strokeOpacity={0.35}
              label={{ value: "LSL", position: "left", fill: "#ff5e3a", fontSize: 10 }}
            />
            <ReferenceLine
              y={0.75}
              stroke="#ff5e3a"
              strokeDasharray="4 4"
              strokeOpacity={0.35}
              label={{ value: "USL", position: "left", fill: "#ff5e3a", fontSize: 10 }}
            />

            {/* ±2σ golden band */}
            <Area
              type="monotone"
              dataKey="band"
              stroke="none"
              fill="url(#gold-band)"
              isAnimationActive={false}
              activeDot={false}
            />

            {/* deviation red zones */}
            {deviationSegs.map((s, i) => (
              <ReferenceArea
                key={i}
                x1={s.x1}
                x2={s.x2}
                fill="#ff5e3a"
                fillOpacity={0.12}
                stroke="#ff5e3a"
                strokeOpacity={0.5}
                strokeDasharray="2 2"
              />
            ))}

            {/* historical mean */}
            <Line
              type="monotone"
              dataKey="historical"
              stroke="#6b7891"
              strokeWidth={1.3}
              strokeDasharray="5 5"
              dot={false}
              isAnimationActive={false}
            />

            {/* golden trajectory */}
            <Line
              type="monotone"
              dataKey="golden"
              stroke="#ffb800"
              strokeWidth={2.2}
              dot={false}
              isAnimationActive={false}
              style={{ filter: "drop-shadow(0 0 6px rgba(255,184,0,0.4))" }}
            />

            {/* current batch (cyan) */}
            <Line
              type="monotone"
              dataKey="current"
              stroke="#00d4ff"
              strokeWidth={2.4}
              dot={false}
              isAnimationActive={false}
              connectNulls
              style={{ filter: "drop-shadow(0 0 8px rgba(0,212,255,0.55))" }}
            />
            {/* current batch — red overlay where deviation > 2σ */}
            <Line
              type="monotone"
              dataKey="currentRed"
              stroke="#ff5e3a"
              strokeWidth={3}
              dot={false}
              isAnimationActive={false}
              connectNulls={false}
              style={{ filter: "drop-shadow(0 0 10px rgba(255,94,58,0.7))" }}
            />

            {/* "now" vertical line */}
            <ReferenceLine
              x={tNow}
              stroke="#00d4ff"
              strokeWidth={1}
              strokeDasharray="2 4"
              label={{ value: `NOW`, position: "top", fill: "#00d4ff", fontSize: 10 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* legend */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 px-5 pb-4 pt-1 text-[11px] text-ink-muted">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-[3px] w-5 rounded bg-gold shadow-[0_0_6px_rgba(255,184,0,0.6)]" />
          黄金批次轨迹
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-5 rounded bg-gold/20" />
          ±2σ 控制带
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-[3px] w-5 rounded bg-cyan-neon shadow-[0_0_6px_rgba(0,212,255,0.6)]" />
          当前批次 (实时)
        </span>
        <span className="flex items-center gap-1.5">
          <span
            className="inline-block h-[2px] w-5 rounded bg-ink-muted"
            style={{ backgroundImage: "repeating-linear-gradient(90deg,#6b7891 0 4px,transparent 4px 8px)" }}
          />
          历史平均
        </span>
        <span className="flex items-center gap-1.5">
          <span
            className="inline-block h-[2px] w-5"
            style={{ backgroundImage: "repeating-linear-gradient(90deg,#ff5e3a 0 4px,transparent 4px 8px)" }}
          />
          LSL / USL 规格界
        </span>
        <span className="ml-auto text-ink-dim">{meta.label} · {meta.unit}</span>
      </div>
    </GlassPanel>
  );
}

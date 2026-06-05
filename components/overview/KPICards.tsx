"use client";

import * as React from "react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import { useStore } from "@/lib/store";
import { formatInt } from "@/lib/utils";
import { GlassPanel } from "@/components/shared/GlassPanel";
import { ArrowUp, Clock, FlaskConical, Zap, TrendingUp } from "lucide-react";

type Tone = "cyan" | "gold" | "ok" | "alert";

function toneClasses(tone: Tone) {
  return tone === "cyan"
    ? { text: "text-cyan-neon glow-text-cyan", stroke: "#00d4ff", fill: "url(#g-cyan)" }
    : tone === "gold"
      ? { text: "text-gold glow-text-gold", stroke: "#ffb800", fill: "url(#g-gold)" }
      : tone === "alert"
        ? { text: "text-alert glow-text-red", stroke: "#ff5e3a", fill: "url(#g-red)" }
        : { text: "text-ok", stroke: "#22e3a3", fill: "url(#g-ok)" };
}

function MiniSpark({
  data,
  tone,
}: {
  data: { v: number }[];
  tone: Tone;
}) {
  const t = toneClasses(tone);
  return (
    <div className="h-10 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="g-cyan" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00d4ff" stopOpacity={0.55} />
              <stop offset="100%" stopColor="#00d4ff" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="g-gold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffb800" stopOpacity={0.5} />
              <stop offset="100%" stopColor="#ffb800" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="g-ok" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22e3a3" stopOpacity={0.55} />
              <stop offset="100%" stopColor="#22e3a3" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="g-red" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff5e3a" stopOpacity={0.5} />
              <stop offset="100%" stopColor="#ff5e3a" stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="v"
            stroke={t.stroke}
            strokeWidth={1.5}
            fill={t.fill}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function KPICard({
  label,
  value,
  unit,
  tone,
  spark,
  delta,
  Icon,
  compareLabel,
}: {
  label: string;
  value: React.ReactNode;
  unit?: string;
  tone: Tone;
  spark: { v: number }[];
  delta?: { text: string; positive?: boolean };
  Icon: React.ComponentType<{ className?: string }>;
  compareLabel?: string;
}) {
  const t = toneClasses(tone);
  return (
    <GlassPanel tone={tone} className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-ink-muted">
            <Icon className="h-3.5 w-3.5" />
            {label}
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className={`tabular-nums font-mono text-4xl font-semibold ${t.text}`}>
              {value}
            </span>
            {unit && <span className="text-sm text-ink-muted">{unit}</span>}
          </div>
          {compareLabel && (
            <div className="mt-1 text-[11px] text-ink-dim">{compareLabel}</div>
          )}
          {delta && (
            <div
              className={`mt-2 inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] ${
                delta.positive
                  ? "bg-ok/12 text-ok"
                  : "bg-alert/12 text-alert"
              }`}
            >
              <ArrowUp className={`h-3 w-3 ${!delta.positive && "rotate-180"}`} />
              {delta.text}
            </div>
          )}
        </div>
        <div className="h-16 w-32 shrink-0">
          <MiniSpark data={spark} tone={tone} />
        </div>
      </div>
    </GlassPanel>
  );
}

export function KPICards() {
  const { state } = useStore();
  const sparkRFT = React.useMemo(
    () => Array.from({ length: 20 }, (_, i) => ({ v: 94 + Math.sin(i / 2) + Math.random() })),
    []
  );
  // Use current assay series as a data-points proxy
  const sparkPoints = React.useMemo(() => {
    const tail = state.currentSeries.assay.slice(-20);
    return tail.length
      ? tail.map((p) => ({ v: p.current }))
      : Array.from({ length: 20 }, (_, i) => ({ v: 0.5 + 0.1 * Math.sin(i / 2) }));
  }, [state.currentSeries.assay]);

  const running = state.batches.filter((b) => b.status === "running").length;

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      <KPICard
        label="RFT · 一次合格率"
        value={state.rft.toFixed(1)}
        unit="%"
        tone="ok"
        spark={sparkRFT.map((s) => ({ v: s.v }))}
        delta={{ text: "↑18.2pp vs 批次模式 78.0%", positive: true }}
        Icon={TrendingUp}
        compareLabel="近 24h 滚动"
      />
      <KPICard
        label="放行延迟 · Release Latency"
        value="< 5"
        unit="min"
        tone="cyan"
        spark={Array.from({ length: 20 }, (_, i) => ({
          v: 3 + Math.sin(i / 3) * 0.6 + Math.random() * 0.3,
        }))}
        delta={{ text: "↓ 99.96% vs 批次 8 天", positive: true }}
        Icon={Clock}
        compareLabel="实时 RTRT 决策"
      />
      <KPICard
        label="在产批次 · Running Lines"
        value={running}
        unit={`/ ${state.batches.length}`}
        tone="gold"
        spark={Array.from({ length: 20 }, () => ({ v: 2 + Math.random() }))}
        Icon={FlaskConical}
        compareLabel="Line-01 / 02 / 03 同时运行"
      />
      <KPICard
        label="今日 PAT 数据点"
        value={formatInt(state.totalDataPoints)}
        tone="cyan"
        spark={sparkPoints}
        Icon={Zap}
        compareLabel="8 个探头 · 1Hz 采样"
      />
    </div>
  );
}

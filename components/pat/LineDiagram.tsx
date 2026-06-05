"use client";

import * as React from "react";
import { useStore } from "@/lib/store";
import { Sensor } from "@/lib/types";
import { GlassPanel } from "@/components/shared/GlassPanel";
import { Badge } from "@/components/ui/badge";
import { SensorWaveform, TYPE_COLORS } from "./SensorWaveform";
import { Network } from "lucide-react";
import { cn } from "@/lib/utils";

const STAGES = [
  { id: 1, label: "原料", sub: "Raw Material", icon: "📦" },
  { id: 2, label: "给料", sub: "Feeding", icon: "⚙️" },
  { id: 3, label: "干法制粒", sub: "Dry Granulation", icon: "🌀" },
  { id: 4, label: "压片", sub: "Compression", icon: "⬛" },
  { id: 5, label: "包衣", sub: "Coating", icon: "🧴" },
  { id: 6, label: "检测", sub: "Inspection", icon: "🔍" },
  { id: 7, label: "放行", sub: "Release", icon: "✅" },
];

const SVG_W = 1280;
const SVG_H = 320;
const PAD_X = 40;
const Y_LINE = 240; // pipeline near the bottom; sensors stack upward above it
const BOX_W = (SVG_W - PAD_X * 2) / STAGES.length;

function stageX(id: number) {
  return PAD_X + (id - 1) * BOX_W + BOX_W / 2;
}

interface SensorNodeProps {
  sensor: Sensor;
  x: number;
  y: number;
  onEnter: (s: Sensor, x: number, y: number) => void;
  onLeave: () => void;
  active: boolean;
}

function SensorNode({ sensor, x, y, onEnter, onLeave, active }: SensorNodeProps) {
  const color = TYPE_COLORS[sensor.type] ?? "#00d4ff";
  const ringR = 14;
  return (
    <g
      onMouseEnter={() => onEnter(sensor, x, y)}
      onMouseLeave={onLeave}
      style={{ cursor: "pointer" }}
    >
      {/* connection line to pipeline */}
      <line
        x1={x}
        y1={y}
        x2={x}
        y2={Y_LINE}
        stroke={color}
        strokeOpacity={0.35}
        strokeDasharray="3 3"
        strokeWidth={1}
      />
      {/* outer glow ring */}
      <circle
        cx={x}
        cy={y}
        r={ringR}
        fill={color}
        fillOpacity={0.08}
        stroke={color}
        strokeOpacity={active ? 0.9 : 0.45}
        strokeWidth={active ? 2 : 1}
        style={{
          filter: `drop-shadow(0 0 ${active ? 14 : 8}px ${color})`,
          transition: "all 200ms ease",
        }}
      />
      {/* animated pulse */}
      <circle cx={x} cy={y} r={ringR} fill="none" stroke={color} strokeWidth={1}>
        <animate
          attributeName="r"
          from={ringR}
          to={ringR + 10}
          dur="1.8s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="opacity"
          from="0.6"
          to="0"
          dur="1.8s"
          repeatCount="indefinite"
        />
      </circle>
      {/* center dot */}
      <circle
        cx={x}
        cy={y}
        r={4}
        fill={color}
        style={{ filter: `drop-shadow(0 0 6px ${color})` }}
      />
      {/* type label */}
      <text
        x={x}
        y={y - ringR - 6}
        fill={color}
        textAnchor="middle"
        fontSize="10"
        fontFamily="ui-monospace, monospace"
        style={{ filter: `drop-shadow(0 0 4px ${color}99)` }}
      >
        {sensor.type}
      </text>
      <text
        x={x}
        y={y + ringR + 12}
        fill="#8a96ad"
        textAnchor="middle"
        fontSize="9"
        fontFamily="ui-monospace, monospace"
      >
        {sensor.id}
      </text>
    </g>
  );
}

export function LineDiagram() {
  const { state } = useStore();
  const sensors = state.sensors;
  const [hover, setHover] = React.useState<{
    s: Sensor;
    x: number;
    y: number;
  } | null>(null);

  // Pre-compute sensor positions: all sensors above the pipeline,
  // stacked vertically when multiple sensors share a stage.
  const stagedSensors = React.useMemo(() => {
    const byStage = new Map<number, Sensor[]>();
    for (const s of sensors) {
      if (!byStage.has(s.stage)) byStage.set(s.stage, []);
      byStage.get(s.stage)!.push(s);
    }
    const positioned: { s: Sensor; x: number; y: number }[] = [];
    byStage.forEach((arr, stageId) => {
      const x = stageX(stageId);
      const TOP_BASE = 160; // closest-to-pipeline row (above pipeline at y=240)
      const STEP = 56; // vertical spacing between stacked sensors
      arr.forEach((s, i) => {
        // bottom-most first sensor at TOP_BASE, each next sensor stacked upward
        const y = TOP_BASE - i * STEP;
        positioned.push({ s, x, y });
      });
    });
    return positioned;
  }, [sensors]);

  return (
    <GlassPanel className="relative overflow-hidden p-5" tone="cyan">
      <div className="flex items-center justify-between gap-4 pb-3">
        <div>
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-ink-muted">
            <Network className="h-3.5 w-3.5 text-cyan-neon" />
            产线流程图 · Continuous Manufacturing Line-01
          </div>
          <div className="mt-0.5 text-xs text-ink-dim">
            鼠标悬停探头节点查看最近 60 秒实时波形 · 8 个 PAT 探头同步采集
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="ok">
            <span className="dot-online" /> {sensors.filter((s) => s.online).length} / {sensors.length} online
          </Badge>
          <Badge variant="default">Sampling 1 Hz</Badge>
        </div>
      </div>

      <div className="relative w-full" style={{ height: 380 }}>
        <svg
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          preserveAspectRatio="xMidYMid meet"
          className="absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id="pipe-grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#00d4ff" stopOpacity={0.2} />
              <stop offset="50%" stopColor="#00d4ff" stopOpacity={0.7} />
              <stop offset="100%" stopColor="#ffb800" stopOpacity={0.6} />
            </linearGradient>
            <linearGradient id="stage-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0e1730" stopOpacity={1} />
              <stop offset="100%" stopColor="#070b1c" stopOpacity={1} />
            </linearGradient>
            <filter id="stage-glow">
              <feGaussianBlur stdDeviation="3" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* main pipeline — base line */}
          <line
            x1={PAD_X + 30}
            y1={Y_LINE}
            x2={SVG_W - PAD_X - 30}
            y2={Y_LINE}
            stroke="url(#pipe-grad)"
            strokeWidth={6}
            strokeLinecap="round"
            opacity={0.55}
          />
          {/* animated flow particles */}
          <line
            x1={PAD_X + 30}
            y1={Y_LINE}
            x2={SVG_W - PAD_X - 30}
            y2={Y_LINE}
            stroke="#00d4ff"
            strokeWidth={2}
            strokeDasharray="6 14"
            opacity={0.85}
          >
            <animate
              attributeName="stroke-dashoffset"
              from="0"
              to="-40"
              dur="1.4s"
              repeatCount="indefinite"
            />
          </line>

          {/* stage boxes */}
          {STAGES.map((st) => {
            const cx = stageX(st.id);
            const w = BOX_W * 0.78;
            const h = 86;
            return (
              <g key={st.id}>
                {/* connector ports on the pipeline */}
                <circle
                  cx={cx}
                  cy={Y_LINE}
                  r={6}
                  fill="#0a0e1a"
                  stroke="#00d4ff"
                  strokeWidth={1.5}
                  style={{ filter: "drop-shadow(0 0 4px #00d4ff)" }}
                />
                {/* stage box */}
                <rect
                  x={cx - w / 2}
                  y={Y_LINE - h / 2}
                  width={w}
                  height={h}
                  rx={10}
                  fill="url(#stage-fill)"
                  stroke="rgba(0,212,255,0.35)"
                  strokeWidth={1}
                  filter="url(#stage-glow)"
                />
                {/* stage box accent */}
                <rect
                  x={cx - w / 2}
                  y={Y_LINE - h / 2}
                  width={w}
                  height={3}
                  rx={2}
                  fill="#00d4ff"
                  opacity={0.6}
                />
                {/* stage index pill */}
                <rect
                  x={cx - w / 2 + 8}
                  y={Y_LINE - h / 2 + 8}
                  width={28}
                  height={14}
                  rx={3}
                  fill="rgba(0,212,255,0.12)"
                />
                <text
                  x={cx - w / 2 + 22}
                  y={Y_LINE - h / 2 + 18}
                  fill="#00d4ff"
                  fontSize="9"
                  textAnchor="middle"
                  fontFamily="ui-monospace, monospace"
                >
                  S0{st.id}
                </text>
                {/* icon emoji */}
                <text
                  x={cx}
                  y={Y_LINE - 4}
                  fontSize="22"
                  textAnchor="middle"
                >
                  {st.icon}
                </text>
                {/* zh label */}
                <text
                  x={cx}
                  y={Y_LINE + 18}
                  fontSize="13"
                  fill="#e6edf7"
                  textAnchor="middle"
                  fontWeight={600}
                >
                  {st.label}
                </text>
                {/* en sub-label */}
                <text
                  x={cx}
                  y={Y_LINE + 32}
                  fontSize="9"
                  fill="#56627a"
                  textAnchor="middle"
                  fontFamily="ui-monospace, monospace"
                >
                  {st.sub.toUpperCase()}
                </text>
              </g>
            );
          })}

          {/* sensor nodes */}
          {stagedSensors.map(({ s, x, y }) => (
            <SensorNode
              key={s.id}
              sensor={s}
              x={x}
              y={y}
              active={hover?.s.id === s.id}
              onEnter={(s, x, y) => setHover({ s, x, y })}
              onLeave={() => setHover(null)}
            />
          ))}

          {/* axis caption */}
          <text x={PAD_X} y={SVG_H - 8} fontSize="10" fill="#56627a" fontFamily="ui-monospace, monospace">
            FLOW →
          </text>
        </svg>

        {/* hover tooltip overlay */}
        {hover && (
          <SensorTooltip s={hover.s} xPct={(hover.x / SVG_W) * 100} yPct={(hover.y / SVG_H) * 100} />
        )}
      </div>
    </GlassPanel>
  );
}

function SensorTooltip({ s, xPct, yPct }: { s: Sensor; xPct: number; yPct: number }) {
  const placeRight = xPct < 70;
  const placeBelow = yPct < 50;
  return (
    <div
      className={cn(
        "pointer-events-none absolute z-20 w-[260px] animate-fade-in glass-strong rounded-lg border border-cyan-neon/40 p-3 shadow-glow-cyan"
      )}
      style={{
        left: placeRight ? `${xPct + 2}%` : undefined,
        right: !placeRight ? `${100 - xPct + 2}%` : undefined,
        top: placeBelow ? `${yPct + 6}%` : undefined,
        bottom: !placeBelow ? `${100 - yPct + 6}%` : undefined,
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="font-mono text-sm text-cyan-neon">{s.id}</div>
          <div className="text-[10px] uppercase tracking-wider text-ink-dim">
            {s.type} · {s.location}
          </div>
        </div>
        <Badge variant={s.online ? "ok" : "alert"}>
          <span className={s.online ? "dot-online" : "dot-alert"} />
          {s.online ? "ONLINE" : "OFFLINE"}
        </Badge>
      </div>
      <div className="mt-2">
        <SensorWaveform sensor={s} width={236} height={70} />
      </div>
      <div className="mt-1 grid grid-cols-2 gap-1 text-[10px] text-ink-muted">
        <div>校准到期 <span className="text-ink">{s.calibDueDays}d</span></div>
        <div>采样率 <span className="text-ink">1 Hz</span></div>
      </div>
    </div>
  );
}

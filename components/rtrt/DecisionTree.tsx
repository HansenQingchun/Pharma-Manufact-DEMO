"use client";

import * as React from "react";
import { GlassPanel } from "@/components/shared/GlassPanel";
import { Badge } from "@/components/ui/badge";
import { BATCH_DECISIONS, CQACheck, DecisionStatus } from "@/lib/rtrt-data";
import { GitBranch, ShieldCheck, AlertTriangle, AlertOctagon, Sparkles, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS_COLOR: Record<DecisionStatus, { stroke: string; fill: string; text: string; glow: string }> = {
  green: { stroke: "#22e3a3", fill: "rgba(34,227,163,0.15)", text: "text-ok", glow: "rgba(34,227,163,0.55)" },
  amber: { stroke: "#ffb800", fill: "rgba(255,184,0,0.15)", text: "text-gold", glow: "rgba(255,184,0,0.6)" },
  red: { stroke: "#ff5e3a", fill: "rgba(255,94,58,0.18)", text: "text-alert", glow: "rgba(255,94,58,0.65)" },
};

// Position layout for a clean horizontal tree:
//  Root (left) → 5 group nodes (middle) → 12 leaf nodes (right column grouped)
const SVG_W = 920;
const SVG_H = 460;

type GroupKey = CQACheck["group"];
const GROUP_ORDER: GroupKey[] = ["含量", "物理", "均匀度", "溶出", "模型"];
const GROUP_META: Record<GroupKey, { x: number; emoji: string; color: string }> = {
  含量: { x: 320, emoji: "🧪", color: "#00d4ff" },
  物理: { x: 320, emoji: "⚙️", color: "#b58cff" },
  均匀度: { x: 320, emoji: "📊", color: "#22e3a3" },
  溶出: { x: 320, emoji: "💧", color: "#a0e8ff" },
  模型: { x: 320, emoji: "🧠", color: "#ffb800" },
};

const ROOT_X = 50;
const LEAF_X = 660;

export function DecisionTree({ batchId }: { batchId: string }) {
  const decision = BATCH_DECISIONS[batchId];
  if (!decision) {
    return (
      <GlassPanel className="p-6">
        <div className="text-sm text-ink-muted">未选择批次</div>
      </GlassPanel>
    );
  }

  const groups = GROUP_ORDER.map((g) => ({
    key: g,
    checks: decision.checks.filter((c) => c.group === g),
  })).filter((g) => g.checks.length > 0);

  // Compute vertical positions for each group + leaf
  const groupCenters: { key: GroupKey; cy: number; status: DecisionStatus }[] = [];
  const leafPositions: { check: CQACheck; cy: number; groupCy: number }[] = [];

  let cursor = 30;
  const leafH = 30;
  const groupGap = 12;
  for (const g of groups) {
    const blockH = g.checks.length * leafH;
    const groupCy = cursor + blockH / 2;
    // group status = worst of its checks
    const worst: DecisionStatus = g.checks.some((c) => c.status === "red")
      ? "red"
      : g.checks.some((c) => c.status === "amber")
        ? "amber"
        : "green";
    groupCenters.push({ key: g.key, cy: groupCy, status: worst });
    g.checks.forEach((c, i) => {
      leafPositions.push({ check: c, cy: cursor + i * leafH + leafH / 2, groupCy });
    });
    cursor += blockH + groupGap;
  }
  const totalH = cursor;
  const rootCy = totalH / 2;

  const dec = decision.releaseDecision;
  const rootColor =
    dec === "RELEASE" ? STATUS_COLOR.green : dec === "HOLD" ? STATUS_COLOR.amber : STATUS_COLOR.amber;
  const RootIcon = dec === "RELEASE" ? ShieldCheck : dec === "HOLD" ? AlertOctagon : AlertTriangle;

  return (
    <GlassPanel className="flex h-full flex-col p-4" tone="cyan">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-ink-muted">
          <GitBranch className="h-3.5 w-3.5 text-cyan-neon" />
          RTRT 决策树 · 12 CQA Live Check
        </div>
        <div className="flex items-center gap-1.5">
          <Badge variant="ok" className="px-1.5 py-0.5 text-[10px]">
            ● {decision.checks.filter((c) => c.status === "green").length} OK
          </Badge>
          {decision.checks.filter((c) => c.status === "amber").length > 0 && (
            <Badge variant="gold" className="px-1.5 py-0.5 text-[10px]">
              ⚠ {decision.checks.filter((c) => c.status === "amber").length} Watch
            </Badge>
          )}
          {decision.checks.filter((c) => c.status === "red").length > 0 && (
            <Badge variant="alert" className="px-1.5 py-0.5 text-[10px]">
              ✖ {decision.checks.filter((c) => c.status === "red").length} Fail
            </Badge>
          )}
        </div>
      </div>

      <div className="relative flex-1">
        <svg
          viewBox={`0 0 ${SVG_W} ${Math.max(SVG_H, totalH + 20)}`}
          preserveAspectRatio="xMidYMid meet"
          className="absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id="rtrt-edge" x1="0" x2="1">
              <stop offset="0" stopColor="rgba(0,212,255,0.05)" />
              <stop offset="1" stopColor="rgba(0,212,255,0.35)" />
            </linearGradient>
            {(["green", "amber", "red"] as const).map((s) => (
              <linearGradient key={s} id={`edge-${s}`} x1="0" x2="1">
                <stop offset="0" stopColor={STATUS_COLOR[s].stroke} stopOpacity="0.1" />
                <stop offset="1" stopColor={STATUS_COLOR[s].stroke} stopOpacity="0.65" />
              </linearGradient>
            ))}
          </defs>

          {/* Edges: root → group */}
          {groupCenters.map((g) => {
            const sc = STATUS_COLOR[g.status];
            const x1 = ROOT_X + 40;
            const x2 = GROUP_META[g.key].x - 60;
            const midX = (x1 + x2) / 2;
            return (
              <path
                key={`r-${g.key}`}
                d={`M ${x1} ${rootCy} C ${midX} ${rootCy}, ${midX} ${g.cy}, ${x2} ${g.cy}`}
                stroke={sc.stroke}
                strokeOpacity="0.55"
                strokeWidth={1.5}
                fill="none"
              />
            );
          })}

          {/* Edges: group → leaf */}
          {leafPositions.map(({ check, cy, groupCy }) => {
            const sc = STATUS_COLOR[check.status];
            const x1 = GROUP_META[check.group].x + 60;
            const x2 = LEAF_X - 10;
            const midX = (x1 + x2) / 2;
            return (
              <path
                key={check.id}
                d={`M ${x1} ${groupCy} C ${midX} ${groupCy}, ${midX} ${cy}, ${x2} ${cy}`}
                stroke={sc.stroke}
                strokeOpacity={check.status === "green" ? 0.5 : 0.8}
                strokeWidth={1.2}
                fill="none"
              />
            );
          })}

          {/* ROOT node */}
          <g transform={`translate(${ROOT_X}, ${rootCy})`}>
            <circle r="36" fill={rootColor.fill} stroke={rootColor.stroke} strokeWidth="2" style={{ filter: `drop-shadow(0 0 12px ${rootColor.glow})` }} />
            <circle r="44" fill="none" stroke={rootColor.stroke} strokeOpacity="0.25" strokeWidth="1" />
            <text textAnchor="middle" y="-2" fontSize="11" fontFamily="ui-monospace, monospace" fill="#e8efff" fontWeight="700">
              {decision.batchId.split("-").slice(-2).join("-")}
            </text>
            <text textAnchor="middle" y="12" fontSize="9" fill="#9aa6c2">
              score {decision.overallScore.toFixed(1)}
            </text>
          </g>

          {/* GROUP nodes */}
          {groupCenters.map((g) => {
            const sc = STATUS_COLOR[g.status];
            const meta = GROUP_META[g.key];
            return (
              <g key={g.key} transform={`translate(${meta.x}, ${g.cy})`}>
                <rect
                  x="-50"
                  y="-18"
                  width="100"
                  height="36"
                  rx="10"
                  fill={sc.fill}
                  stroke={sc.stroke}
                  strokeWidth="1.4"
                  style={{ filter: `drop-shadow(0 0 8px ${sc.glow})` }}
                />
                <text x="-32" y="5" fontSize="16">
                  {meta.emoji}
                </text>
                <text x="-12" y="-2" fontSize="11" fill="#e8efff" fontWeight="600">
                  {g.key}
                </text>
                <text x="-12" y="11" fontSize="8.5" fill="#9aa6c2" fontFamily="ui-monospace, monospace">
                  {g.status === "green" ? "ALL PASS" : g.status === "amber" ? "WATCH" : "FAIL"}
                </text>
              </g>
            );
          })}

          {/* LEAF nodes */}
          {leafPositions.map(({ check, cy }) => {
            const sc = STATUS_COLOR[check.status];
            // normalize value into spec band for the mini bar
            const w = check.spec.upper - check.spec.lower;
            const pos = Math.min(100, Math.max(0, ((check.value - check.spec.lower) / w) * 100));
            return (
              <g key={check.id} transform={`translate(${LEAF_X}, ${cy})`}>
                <rect
                  x="0"
                  y="-13"
                  width="240"
                  height="26"
                  rx="6"
                  fill={sc.fill}
                  stroke={sc.stroke}
                  strokeWidth="1.1"
                  strokeOpacity={check.status === "green" ? 0.55 : 0.85}
                  style={check.status !== "green" ? { filter: `drop-shadow(0 0 6px ${sc.glow})` } : {}}
                />
                {/* status dot */}
                <circle cx="11" cy="0" r="4" fill={sc.stroke} style={{ filter: `drop-shadow(0 0 4px ${sc.glow})` }} />
                {check.status !== "green" && (
                  <circle cx="11" cy="0" r="4" fill="none" stroke={sc.stroke} strokeWidth="1" opacity="0.5">
                    <animate attributeName="r" values="4;8;4" dur="1.6s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.6;0;0.6" dur="1.6s" repeatCount="indefinite" />
                  </circle>
                )}
                {/* label */}
                <text x="22" y="-1" fontSize="10.5" fill="#e8efff" fontWeight="500">
                  {check.label}
                </text>
                {/* value */}
                <text x="22" y="9" fontSize="9" fill="#9aa6c2" fontFamily="ui-monospace, monospace">
                  {check.value} {check.unit}{" "}
                  <tspan fill="#6b7891">
                    [{check.spec.lower}, {check.spec.upper}]
                  </tspan>
                </text>
                {/* mini bar */}
                <rect x="155" y="-4" width="78" height="8" rx="2" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.06)" />
                <rect
                  x={155 + (pos * 0.78)}
                  y="-7"
                  width="2"
                  height="14"
                  fill={sc.stroke}
                  style={{ filter: `drop-shadow(0 0 3px ${sc.glow})` }}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Decision footer */}
      <div className="mt-3 flex items-center gap-3 rounded-lg border border-white/[0.05] bg-elev-2/60 p-3">
        <div
          className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-full ring-2",
            dec === "RELEASE" ? "ring-ok shadow-glow-cyan" : dec === "HOLD" ? "ring-gold shadow-glow-gold" : "ring-cyan-neon"
          )}
          style={{
            background:
              dec === "RELEASE"
                ? "rgba(34,227,163,0.18)"
                : dec === "HOLD"
                  ? "rgba(255,184,0,0.18)"
                  : "rgba(0,212,255,0.18)",
          }}
        >
          <RootIcon
            className={cn(
              "h-6 w-6",
              dec === "RELEASE" ? "text-ok" : dec === "HOLD" ? "text-gold" : "text-cyan-neon"
            )}
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-base font-semibold text-ink">
              {dec === "RELEASE" ? "RTRT 决策：实时放行" : dec === "HOLD" ? "RTRT 决策：暂缓放行" : "RTRT 决策：批次运行中"}
            </span>
            <ArrowRight className="h-4 w-4 text-ink-muted" />
            <span className="font-mono text-xs text-ink-muted">
              {dec === "RELEASE"
                ? "12/12 CQA 通过 · 已生成电子审签包"
                : dec === "HOLD"
                  ? "1 关键模型预警 · AI 已建议根因"
                  : "实时通过中 · 预测放行时间已更新"}
            </span>
          </div>
          {decision.rootCauses && decision.rootCauses.length > 0 && (
            <div className="mt-1.5 flex flex-col gap-0.5">
              {decision.rootCauses.map((rc, i) => (
                <div key={i} className="flex items-start gap-1.5 text-[11px] text-gold">
                  <Sparkles className="mt-0.5 h-3 w-3 shrink-0" />
                  <span>{rc}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </GlassPanel>
  );
}

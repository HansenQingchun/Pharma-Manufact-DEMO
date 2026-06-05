"use client";

import * as React from "react";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from "recharts";
import { GoldenBatchRecord, CQA_META } from "@/lib/types";

const AXIS_LABELS: Record<string, string> = {
  assay: "含量",
  moisture: "水分",
  particle_size: "粒度",
  hardness: "硬度",
  dissolution: "溶出",
};

interface Props {
  record: GoldenBatchRecord;
  size?: "sm" | "md" | "lg";
  color?: string;
  showAxis?: boolean;
  compareTo?: GoldenBatchRecord; // overlay second record
}

export function RadarFingerprint({
  record,
  size = "sm",
  color = "#ffb800",
  showAxis = false,
  compareTo,
}: Props) {
  // Build data shape: { axis, A, B? }
  const data = record.fingerprint.map((p) => {
    const otherVal = compareTo?.fingerprint.find((q) => q.cqa === p.cqa)?.value;
    return {
      axis: AXIS_LABELS[p.cqa] ?? CQA_META[p.cqa]?.label ?? p.cqa,
      value: p.value,
      compare: otherVal ?? null,
    };
  });

  const fontSize = size === "lg" ? 11 : size === "md" ? 9 : 8;
  const outerRadius = size === "lg" ? "75%" : size === "md" ? "70%" : "65%";

  return (
    <ResponsiveContainer width="100%" height="100%">
      <RadarChart data={data} outerRadius={outerRadius} margin={{ top: 6, right: 6, bottom: 6, left: 6 }}>
        <PolarGrid stroke="rgba(255,255,255,0.12)" />
        {showAxis && (
          <PolarAngleAxis
            dataKey="axis"
            tick={{ fill: "#9aa6c2", fontSize }}
            stroke="rgba(255,255,255,0.18)"
          />
        )}
        {!showAxis && <PolarAngleAxis dataKey="axis" tick={false} stroke="rgba(255,255,255,0.18)" />}
        <PolarRadiusAxis domain={[0, 100]} tick={false} stroke="rgba(255,255,255,0.06)" axisLine={false} />
        {compareTo && (
          <Radar
            dataKey="compare"
            stroke="#00d4ff"
            fill="#00d4ff"
            fillOpacity={0.18}
            strokeWidth={1.4}
            isAnimationActive={false}
          />
        )}
        <Radar
          dataKey="value"
          stroke={color}
          fill={color}
          fillOpacity={compareTo ? 0.22 : 0.28}
          strokeWidth={1.6}
          isAnimationActive={false}
          style={{ filter: `drop-shadow(0 0 6px ${color}aa)` }}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}

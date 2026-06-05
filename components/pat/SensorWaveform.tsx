"use client";

import * as React from "react";
import { Line, LineChart, ResponsiveContainer, YAxis } from "recharts";
import { Sensor } from "@/lib/types";
import { formatNum } from "@/lib/utils";

const TYPE_COLORS: Record<string, string> = {
  NIR: "#00d4ff",
  Raman: "#b58cff",
  UV: "#22e3a3",
  FBRM: "#ffb800",
  Torque: "#ff8aa0",
  MassFlow: "#7ad5ff",
};

export function SensorWaveform({
  sensor,
  width = 220,
  height = 88,
}: {
  sensor: Sensor;
  width?: number;
  height?: number;
}) {
  const color = TYPE_COLORS[sensor.type] ?? "#00d4ff";
  const data = sensor.history.map((v, i) => ({ i, v }));
  const min = Math.min(...sensor.history);
  const max = Math.max(...sensor.history);
  const pad = (max - min) * 0.15 || max * 0.05 || 0.01;
  return (
    <div style={{ width, height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 4, right: 4, left: 4, bottom: 4 }}>
          <YAxis hide domain={[min - pad, max + pad]} />
          <Line
            type="monotone"
            dataKey="v"
            stroke={color}
            strokeWidth={1.8}
            dot={false}
            isAnimationActive={false}
            style={{ filter: `drop-shadow(0 0 4px ${color}AA)` }}
          />
        </LineChart>
      </ResponsiveContainer>
      <div className="-mt-1 flex items-baseline justify-between px-1 text-[10px] text-ink-dim">
        <span>−60s</span>
        <span className="font-mono text-cyan-neon">
          {formatNum(sensor.realtime, 3)} {sensor.unit}
        </span>
        <span>now</span>
      </div>
    </div>
  );
}

export { TYPE_COLORS };

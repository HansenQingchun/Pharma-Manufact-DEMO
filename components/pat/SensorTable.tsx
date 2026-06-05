"use client";

import * as React from "react";
import { useStore } from "@/lib/store";
import { Sensor, SensorType } from "@/lib/types";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { GlassPanel } from "@/components/shared/GlassPanel";
import { ArrowDown, ArrowUp, ArrowUpDown, Radio } from "lucide-react";
import { cn, formatNum } from "@/lib/utils";
import { TYPE_COLORS } from "./SensorWaveform";

type SortKey = "id" | "type" | "location" | "realtime" | "online" | "calibDueDays";

function compare(a: Sensor, b: Sensor, key: SortKey): number {
  const va = a[key as keyof Sensor] as string | number | boolean;
  const vb = b[key as keyof Sensor] as string | number | boolean;
  if (typeof va === "number" && typeof vb === "number") return va - vb;
  if (typeof va === "boolean" && typeof vb === "boolean")
    return Number(va) - Number(vb);
  return String(va).localeCompare(String(vb));
}

function MicroSpark({ data, color }: { data: number[]; color: string }) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pts = data
    .map((v, i) => `${(i / (data.length - 1)) * 100},${100 - ((v - min) / range) * 100}`)
    .join(" ");
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-6 w-20">
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
        style={{ filter: `drop-shadow(0 0 3px ${color}99)` }}
      />
    </svg>
  );
}

function CalibBadge({ days }: { days: number }) {
  if (days <= 7)
    return (
      <Badge variant="alert" className="font-mono">
        {days}d
      </Badge>
    );
  if (days <= 30)
    return (
      <Badge variant="gold" className="font-mono">
        {days}d
      </Badge>
    );
  return (
    <Badge variant="muted" className="font-mono">
      {days}d
    </Badge>
  );
}

function SortHead({
  label,
  k,
  active,
  dir,
  onClick,
  className,
}: {
  label: string;
  k: SortKey;
  active: SortKey;
  dir: "asc" | "desc";
  onClick: (k: SortKey) => void;
  className?: string;
}) {
  const Icon =
    active !== k ? ArrowUpDown : dir === "asc" ? ArrowUp : ArrowDown;
  return (
    <TableHead className={className}>
      <button
        onClick={() => onClick(k)}
        className="inline-flex items-center gap-1 transition-colors hover:text-cyan-neon"
      >
        {label}
        <Icon className="h-3 w-3" />
      </button>
    </TableHead>
  );
}

export function SensorTable() {
  const { state } = useStore();
  const [sortKey, setSortKey] = React.useState<SortKey>("id");
  const [sortDir, setSortDir] = React.useState<"asc" | "desc">("asc");
  const [typeFilter, setTypeFilter] = React.useState<SensorType | "ALL">("ALL");

  const TYPES: (SensorType | "ALL")[] = [
    "ALL",
    "NIR",
    "Raman",
    "UV",
    "FBRM",
    "Torque",
    "MassFlow",
  ];

  const rows = React.useMemo(() => {
    const filtered =
      typeFilter === "ALL"
        ? state.sensors
        : state.sensors.filter((s) => s.type === typeFilter);
    const sorted = [...filtered].sort((a, b) => compare(a, b, sortKey));
    return sortDir === "asc" ? sorted : sorted.reverse();
  }, [state.sensors, sortKey, sortDir, typeFilter]);

  const onSort = (k: SortKey) => {
    if (k === sortKey) setSortDir(sortDir === "asc" ? "desc" : "asc");
    else {
      setSortKey(k);
      setSortDir("asc");
    }
  };

  return (
    <GlassPanel className="p-5" tone="cyan">
      <div className="flex items-center justify-between gap-4 pb-3">
        <div>
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-ink-muted">
            <Radio className="h-3.5 w-3.5 text-cyan-neon" />
            探头列表 · PAT Probe Inventory
          </div>
          <div className="mt-0.5 text-xs text-ink-dim">
            点击列头排序 · 颜色编码：校准 ≤7d 红 / ≤30d 黄
          </div>
        </div>
        <div className="flex items-center gap-1">
          {TYPES.map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={cn(
                "rounded-md px-2.5 py-1 text-[11px] transition-all",
                typeFilter === t
                  ? "bg-cyan-neon/15 text-cyan-neon border border-cyan-neon/35 shadow-glow-cyan"
                  : "border border-transparent text-ink-muted hover:text-ink hover:bg-white/[0.03]"
              )}
            >
              {t === "ALL" ? "全部" : t}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-white/[0.05] bg-white/[0.015]">
        <Table>
          <TableHeader>
            <TableRow>
              <SortHead label="探头 ID" k="id" active={sortKey} dir={sortDir} onClick={onSort} />
              <SortHead label="类型" k="type" active={sortKey} dir={sortDir} onClick={onSort} />
              <SortHead label="位置" k="location" active={sortKey} dir={sortDir} onClick={onSort} />
              <SortHead label="实时值" k="realtime" active={sortKey} dir={sortDir} onClick={onSort} />
              <TableHead>趋势 (60s)</TableHead>
              <SortHead label="状态" k="online" active={sortKey} dir={sortDir} onClick={onSort} />
              <SortHead
                label="校准到期"
                k="calibDueDays"
                active={sortKey}
                dir={sortDir}
                onClick={onSort}
              />
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((s) => {
              const color = TYPE_COLORS[s.type] ?? "#00d4ff";
              return (
                <TableRow key={s.id}>
                  <TableCell className="font-mono text-cyan-neon">{s.id}</TableCell>
                  <TableCell>
                    <span
                      className="inline-flex items-center gap-1.5 rounded px-1.5 py-0.5 text-[11px]"
                      style={{
                        background: `${color}1f`,
                        color,
                        border: `1px solid ${color}55`,
                      }}
                    >
                      {s.type}
                    </span>
                  </TableCell>
                  <TableCell className="text-xs text-ink-muted">{s.location}</TableCell>
                  <TableCell className="font-mono tabular-nums">
                    {formatNum(s.realtime, 3)}{" "}
                    <span className="text-[10px] text-ink-dim">{s.unit}</span>
                  </TableCell>
                  <TableCell>
                    <MicroSpark data={s.history.slice(-30)} color={color} />
                  </TableCell>
                  <TableCell>
                    {s.online ? (
                      <Badge variant="ok">
                        <span className="dot-online" />
                        ONLINE
                      </Badge>
                    ) : (
                      <Badge variant="alert">
                        <span className="dot-alert" />
                        OFFLINE
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <CalibBadge days={s.calibDueDays} />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </GlassPanel>
  );
}

"use client";

import { Activity, Network, Stamp, Library } from "lucide-react";
import { cn } from "@/lib/utils";

export type TabKey = "overview" | "pat" | "rtrt" | "library";

export const TAB_DEFS: {
  key: TabKey;
  label: string;
  desc: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: "overview", label: "实时驾驶舱", desc: "Overview", Icon: Activity },
  { key: "pat", label: "探头网络", desc: "PAT Sensor Network", Icon: Network },
  { key: "rtrt", label: "实时放行", desc: "Real-Time Release", Icon: Stamp },
  { key: "library", label: "黄金批次库", desc: "Golden Batch Library", Icon: Library },
];

export function SideNav({
  active,
  onChange,
}: {
  active: TabKey;
  onChange: (k: TabKey) => void;
}) {
  return (
    <nav className="flex flex-col gap-1 p-2">
      {TAB_DEFS.map((t) => {
        const Active = t.key === active;
        const Icon = t.Icon;
        return (
          <button
            key={t.key}
            onClick={() => onChange(t.key)}
            className={cn(
              "group relative flex items-center gap-3 rounded-lg px-3 py-3 text-left transition-all",
              Active
                ? "bg-cyan-neon/12 text-cyan-neon shadow-glow-cyan"
                : "text-ink-muted hover:bg-white/[0.03] hover:text-ink"
            )}
          >
            {Active && (
              <span className="absolute left-0 top-1/2 h-7 w-[3px] -translate-y-1/2 rounded-r bg-cyan-neon shadow-[0_0_12px_rgba(0,212,255,0.7)]" />
            )}
            <Icon
              className={cn(
                "h-5 w-5 shrink-0",
                Active ? "text-cyan-neon" : "text-ink-muted group-hover:text-cyan-neon"
              )}
            />
            <div className="min-w-0">
              <div className="text-sm font-semibold leading-tight">{t.label}</div>
              <div className="text-[10px] uppercase tracking-wider text-ink-dim">
                {t.desc}
              </div>
            </div>
          </button>
        );
      })}
    </nav>
  );
}

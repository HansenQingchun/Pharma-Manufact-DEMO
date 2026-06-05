import * as React from "react";
import { cn } from "@/lib/utils";

interface GlassPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: "cyan" | "gold" | "alert" | "ok" | "none";
  strong?: boolean;
}

export function GlassPanel({
  className,
  tone = "none",
  strong = false,
  children,
  ...props
}: GlassPanelProps) {
  const toneCls =
    tone === "cyan"
      ? "ring-1 ring-cyan-neon/25 shadow-glow-cyan"
      : tone === "gold"
        ? "ring-1 ring-gold/35 shadow-glow-gold"
        : tone === "alert"
          ? "ring-1 ring-alert/40 shadow-glow-red"
          : tone === "ok"
            ? "ring-1 ring-ok/35 shadow-[0_0_24px_rgba(34,227,163,0.22)]"
            : "";
  return (
    <div
      className={cn(
        strong ? "glass-strong" : "glass",
        "rounded-xl relative overflow-hidden",
        toneCls,
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function PanelHeader({
  title,
  subtitle,
  right,
  className,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  right?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start justify-between gap-4 p-5 pb-3", className)}>
      <div>
        <div className="text-[11px] uppercase tracking-[0.18em] text-ink-muted">
          {title}
        </div>
        {subtitle && (
          <div className="mt-0.5 text-xs text-ink-dim">{subtitle}</div>
        )}
      </div>
      {right}
    </div>
  );
}

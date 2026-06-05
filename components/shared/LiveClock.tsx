"use client";

import * as React from "react";

export function LiveClock() {
  const [now, setNow] = React.useState<Date | null>(null);
  React.useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  if (!now) return <span className="font-mono text-sm text-ink-muted">--:--:--</span>;
  const pad = (n: number) => n.toString().padStart(2, "0");
  return (
    <span className="font-mono text-sm tabular-nums text-cyan-neon glow-text-cyan">
      {pad(now.getHours())}:{pad(now.getMinutes())}:{pad(now.getSeconds())}
    </span>
  );
}

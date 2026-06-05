"use client";

import { Badge } from "@/components/ui/badge";

export function TabPlaceholder({
  title,
  desc,
  step,
}: {
  title: string;
  desc: string;
  step: string;
}) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-12 text-center">
      <Badge variant="gold" className="uppercase tracking-widest">
        🚧 {step}
      </Badge>
      <h2 className="text-3xl font-semibold text-ink">{title}</h2>
      <p className="max-w-xl text-sm text-ink-muted">{desc}</p>
      <div className="mt-4 grid w-full max-w-3xl grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="glass relative h-24 overflow-hidden rounded-lg"
          >
            <div className="shimmer absolute inset-0" />
          </div>
        ))}
      </div>
    </div>
  );
}

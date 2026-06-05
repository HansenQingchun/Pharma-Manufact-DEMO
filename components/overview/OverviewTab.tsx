"use client";

import { KPICards } from "./KPICards";
import { GoldenBatchChart } from "./GoldenBatchChart";
import { AIRecommendPanel } from "./AIRecommendPanel";

export function OverviewTab() {
  return (
    <div className="flex h-full flex-col gap-4">
      <KPICards />
      <div className="grid flex-1 grid-cols-1 gap-4 xl:grid-cols-[1.7fr_1fr]">
        <GoldenBatchChart />
        <AIRecommendPanel />
      </div>
    </div>
  );
}

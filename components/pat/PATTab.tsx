"use client";

import { LineDiagram } from "./LineDiagram";
import { SensorTable } from "./SensorTable";

export function PATTab() {
  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto pr-1">
      <LineDiagram />
      <SensorTable />
    </div>
  );
}

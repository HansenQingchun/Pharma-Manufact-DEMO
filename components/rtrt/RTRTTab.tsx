"use client";

import * as React from "react";
import { useStore } from "@/lib/store";
import { BatchStatusCards } from "./BatchStatusCards";
import { DecisionTree } from "./DecisionTree";
import { ModeCompareBar } from "./ModeCompareBar";
import { FOCUS_BATCH_ID } from "@/lib/mock-data";

export function RTRTTab() {
  const { state } = useStore();
  const [selectedBatchId, setSelectedBatchId] = React.useState<string>(FOCUS_BATCH_ID);

  // If selected batch disappears (defensive), fallback to first
  React.useEffect(() => {
    if (!state.batches.find((b) => b.id === selectedBatchId) && state.batches[0]) {
      setSelectedBatchId(state.batches[0].id);
    }
  }, [state.batches, selectedBatchId]);

  return (
    <div className="flex h-full flex-col gap-3 overflow-y-auto pr-1">
      {/* top: batches + decision tree */}
      <div className="grid flex-1 min-h-0 grid-cols-[minmax(320px,360px)_1fr] gap-3">
        <BatchStatusCards selectedBatchId={selectedBatchId} onSelect={setSelectedBatchId} />
        <DecisionTree batchId={selectedBatchId} />
      </div>
      {/* bottom: mode compare */}
      <ModeCompareBar />
    </div>
  );
}

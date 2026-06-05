"use client";

import * as React from "react";
import { Sparkles, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function PresenterButton({
  className,
  onActivate,
}: {
  className?: string;
  onActivate?: () => void;
}) {
  const { state, startPresenter, stopPresenter } = useStore();
  const active = state.presenterActive;
  return (
    <Button
      onClick={() => {
        if (active) stopPresenter();
        else {
          onActivate?.();
          startPresenter();
        }
      }}
      variant={active ? "danger" : "primary"}
      size="lg"
      className={cn("relative", className)}
    >
      {active ? (
        <>
          <Square className="h-4 w-4 fill-current" />
          停止演讲模式 · {state.presenterElapsedSec.toFixed(0)}s / 60s
        </>
      ) : (
        <>
          <Sparkles className="h-4 w-4" />
          演讲模式 · 60s 引导
        </>
      )}
      {active && (
        <span className="pointer-events-none absolute inset-0 -z-10 animate-pulse rounded-md bg-alert/20" />
      )}
    </Button>
  );
}

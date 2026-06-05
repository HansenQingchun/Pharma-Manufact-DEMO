"use client";

import * as React from "react";
import { SideNav, TabKey, TAB_DEFS } from "@/components/shared/SideNav";
import { LiveClock } from "@/components/shared/LiveClock";
import { PresenterButton } from "@/components/presenter/PresenterButton";
import { NarrationBar } from "@/components/presenter/NarrationBar";
import { OverviewTab } from "@/components/overview/OverviewTab";
import { PATTab } from "@/components/pat/PATTab";
import { RTRTTab } from "@/components/rtrt/RTRTTab";
import { LibraryTab } from "@/components/library/LibraryTab";
import { Badge } from "@/components/ui/badge";
import { Cpu, Radio } from "lucide-react";

export default function HomePage() {
  const [active, setActive] = React.useState<TabKey>("overview");
  const def = TAB_DEFS.find((t) => t.key === active)!;

  // Honor URL hash for deep-linking / screenshots (#tab=pat, #tab=rtrt, #tab=library)
  React.useEffect(() => {
    const apply = () => {
      const h = window.location.hash;
      const m = h.match(/tab=(overview|pat|rtrt|library)/);
      if (m) setActive(m[1] as TabKey);
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, []);

  // Keep hash in sync when user clicks nav
  const onTabChange = (k: TabKey) => {
    setActive(k);
    if (typeof window !== "undefined") {
      const nextHash = `#tab=${k}`;
      if (window.location.hash !== nextHash) {
        history.replaceState(null, "", nextHash);
      }
    }
  };

  return (
    <div className="relative flex h-screen w-screen flex-col overflow-hidden bg-bg">
      {/* faint tech grid backdrop */}
      <div className="pointer-events-none absolute inset-0 bg-tech-grid opacity-40" />
      <div className="pointer-events-none absolute inset-0 bg-radial-cyan" />

      {/* ===== Top brand bar ===== */}
      <header className="relative z-10 flex h-16 shrink-0 items-center justify-between border-b border-white/[0.05] glass-strong px-5">
        <div className="flex items-center gap-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-md border border-cyan-neon/40 bg-cyan-neon/10 shadow-glow-cyan">
            <Cpu className="h-5 w-5 text-cyan-neon" />
          </div>
          <div>
            <div className="text-base font-semibold tracking-wide text-ink">
              PharmaCM <span className="glow-text-cyan">RTRT</span> Console
            </div>
            <div className="text-[10px] uppercase tracking-[0.22em] text-ink-dim">
              Continuous Manufacturing · PAT · AI 实时放行控制台
            </div>
          </div>
          <div className="ml-4 hidden items-center gap-2 md:flex">
            <Badge variant="ok">
              <span className="dot-online" /> 3 lines online
            </Badge>
            <Badge variant="default">
              <Radio className="h-3 w-3" /> 8 探头 · 1Hz
            </Badge>
            <Badge variant="gold">RFT 96.2% (vs 78%)</Badge>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden flex-col items-end md:flex">
            <span className="text-[10px] uppercase tracking-widest text-ink-dim">SITE TIME</span>
            <LiveClock />
          </div>
          <PresenterButton onActivate={() => onTabChange("overview")} />
        </div>
      </header>

      {/* ===== Body ===== */}
      <div className="relative z-10 flex min-h-0 flex-1">
        {/* left nav */}
        <aside className="w-[224px] shrink-0 border-r border-white/[0.04] glass-strong">
          <SideNav active={active} onChange={onTabChange} />
          <div className="mt-4 px-4 text-[10px] uppercase tracking-widest text-ink-dim">
            Footprint
          </div>
          <div className="space-y-1 px-4 pb-4 pt-1 text-[11px] text-ink-muted">
            <div>📦 8 days → 4 min release</div>
            <div>📈 RFT +18.2pp</div>
            <div>🔍 偏差调查工时 −60%</div>
          </div>
        </aside>

        {/* main content */}
        <main className="relative flex min-w-0 flex-1 flex-col p-5">
          {/* breadcrumb / tab title */}
          <div className="mb-4 flex items-center justify-between">
            <div>
              <div className="text-[10px] uppercase tracking-[0.22em] text-ink-dim">
                {def.desc}
              </div>
              <h1 className="text-2xl font-semibold text-ink">{def.label}</h1>
            </div>
          </div>

          <div className="min-h-0 flex-1">
            {active === "overview" && <OverviewTab />}
            {active === "pat" && <PATTab />}
            {active === "rtrt" && <RTRTTab />}
            {active === "library" && <LibraryTab />}
          </div>
        </main>
      </div>

      <NarrationBar />
    </div>
  );
}

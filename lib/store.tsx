"use client";

import * as React from "react";
import {
  AIRecommendation,
  Batch,
  CQA,
  CQA_LIST,
  Sensor,
} from "./types";
import {
  POINT_INTERVAL_MS,
  PROCESS_DURATION,
  buildInitialCurrentSeries,
  sampleCurrentBatch,
} from "./golden-batch";
import {
  INITIAL_BATCHES,
  INITIAL_SENSORS,
} from "./mock-data";
import { makeRecommendation, sampleSeverity } from "./ai-recommender";

// ============================================================
// Real-time data store (Context + useReducer).
// One tick = POINT_INTERVAL_MS (500ms) advances `processTime`
// by `speed` minutes.  speed=1 → 120min batch traverses in 60s.
// ============================================================

type CQASeriesPoint = { t: number; current: number; deviation: number };

type State = {
  // focus batch
  processTime: number; // 0..PROCESS_DURATION
  running: boolean;
  speed: number; // process-minutes per tick
  selectedCQA: CQA;
  currentSeries: Record<CQA, CQASeriesPoint[]>;

  // deviation injection
  deviationActive: boolean;
  deviationEndT: number; // process-time at which to stop injecting

  // recommendations
  recommendations: AIRecommendation[]; // newest first
  nextRecoT: number; // process-time at which next reco should fire

  // KPIs
  totalDataPoints: number;
  rft: number; // %

  // batches & sensors
  batches: Batch[];
  sensors: Sensor[];

  // presenter mode
  presenterActive: boolean;
  presenterStartTs: number; // wall-clock ms
  presenterElapsedSec: number;
};

type Action =
  | { type: "tick"; nowMs: number }
  | { type: "togglePlay" }
  | { type: "setCQA"; cqa: CQA }
  | { type: "injectDeviation"; durationMin?: number }
  | { type: "clearDeviation" }
  | { type: "addReco"; reco: AIRecommendation }
  | { type: "setRecoStatus"; id: string; status: AIRecommendation["status"] }
  | { type: "startPresenter"; nowMs: number }
  | { type: "stopPresenter" }
  | { type: "presenterTick"; nowMs: number };

function emptySeries(): Record<CQA, CQASeriesPoint[]> {
  return {
    assay: [],
    moisture: [],
    particle_size: [],
    hardness: [],
    dissolution: [],
  };
}

function initialState(): State {
  // Start focus batch at t=0 with an empty series — it will "draw in" live.
  // To make the first impression non-empty we seed up to t=24min.
  const initialT = 24;
  const series = emptySeries();
  for (const c of CQA_LIST) {
    series[c] = buildInitialCurrentSeries(c, initialT);
  }
  return {
    processTime: initialT,
    running: true,
    speed: 1,
    selectedCQA: "assay",
    currentSeries: series,
    deviationActive: false,
    deviationEndT: -1,
    recommendations: [],
    nextRecoT: initialT + 6 + Math.random() * 8,
    totalDataPoints: 1_247_392,
    rft: 96.2,
    batches: INITIAL_BATCHES,
    sensors: INITIAL_SENSORS,
    presenterActive: false,
    presenterStartTs: 0,
    presenterElapsedSec: 0,
  };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "tick": {
      if (!state.running) return state;
      const newT = state.processTime + state.speed;
      // wrap when reaching end → restart smoothly (demo loop)
      if (newT >= PROCESS_DURATION) {
        const series = emptySeries();
        for (const c of CQA_LIST) {
          series[c] = buildInitialCurrentSeries(c, 0);
        }
        return {
          ...state,
          processTime: 0,
          currentSeries: series,
          deviationActive: false,
          deviationEndT: -1,
          nextRecoT: 6 + Math.random() * 8,
        };
      }
      // generate one sample per CQA at newT
      const series: Record<CQA, CQASeriesPoint[]> = { ...state.currentSeries };
      const devActive =
        state.deviationActive && newT <= state.deviationEndT && newT >= 0;
      for (const c of CQA_LIST) {
        const dp = sampleCurrentBatch(c, newT, {
          seed: newT + c.charCodeAt(0),
          deviationActive: devActive && (c === "assay" || c === "hardness"),
          deviationSign: 1,
        });
        series[c] = [
          ...series[c],
          { t: newT, current: dp.value, deviation: dp.deviation },
        ];
      }
      // auto-close deviation
      const stillDev = devActive;
      // schedule next reco
      let newRecos = state.recommendations;
      let nextT = state.nextRecoT;
      if (newT >= state.nextRecoT) {
        const reco = makeRecommendation(newT, sampleSeverity());
        newRecos = [reco, ...state.recommendations].slice(0, 40);
        nextT = newT + 6 + Math.random() * 9; // 6-15 process-min later
      }
      // KPI: bump data point counter
      const totalDataPoints = state.totalDataPoints + 80 + Math.floor(Math.random() * 50);

      // Evolve sensor readings (small random walk, keep history capped at 60 points)
      const sensors = state.sensors.map((s) => {
        const drift = (Math.random() - 0.5) * 0.03 * s.realtime;
        // very rare brief offline glitch
        const online = Math.random() > 0.002 ? true : s.online;
        const next = Math.max(0, s.realtime + drift);
        const history = [...s.history, next].slice(-60);
        return { ...s, realtime: next, online, history };
      });

      return {
        ...state,
        processTime: newT,
        currentSeries: series,
        deviationActive: stillDev,
        recommendations: newRecos,
        nextRecoT: nextT,
        totalDataPoints,
        sensors,
        // small jitter on RFT to feel alive
        rft: clamp(state.rft + (Math.random() - 0.5) * 0.05, 95.6, 96.8),
      };
    }
    case "togglePlay":
      return { ...state, running: !state.running };
    case "setCQA":
      return { ...state, selectedCQA: action.cqa };
    case "injectDeviation": {
      const dur = action.durationMin ?? 6;
      const reco = makeRecommendation(state.processTime, "critical");
      return {
        ...state,
        deviationActive: true,
        deviationEndT: state.processTime + dur,
        recommendations: [reco, ...state.recommendations].slice(0, 40),
      };
    }
    case "clearDeviation":
      return { ...state, deviationActive: false, deviationEndT: -1 };
    case "addReco":
      return {
        ...state,
        recommendations: [action.reco, ...state.recommendations].slice(0, 40),
      };
    case "setRecoStatus": {
      const recs = state.recommendations.map((r) =>
        r.id === action.id ? { ...r, status: action.status } : r
      );
      // accepting a recommendation immediately pulls the line back into spec
      if (action.status === "accepted") {
        return { ...state, recommendations: recs, deviationActive: false, deviationEndT: -1 };
      }
      return { ...state, recommendations: recs };
    }
    case "startPresenter":
      return {
        ...state,
        presenterActive: true,
        presenterStartTs: action.nowMs,
        presenterElapsedSec: 0,
      };
    case "stopPresenter":
      return {
        ...state,
        presenterActive: false,
        presenterStartTs: 0,
        presenterElapsedSec: 0,
      };
    case "presenterTick": {
      if (!state.presenterActive) return state;
      const sec = (action.nowMs - state.presenterStartTs) / 1000;
      return { ...state, presenterElapsedSec: sec };
    }
    default:
      return state;
  }
}

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

// ============================================================
// Context
// ============================================================

type StoreCtx = {
  state: State;
  dispatch: React.Dispatch<Action>;
  acceptReco: (id: string) => void;
  ignoreReco: (id: string) => void;
  investigateReco: (id: string) => void;
  injectDeviation: (durationMin?: number) => void;
  startPresenter: () => void;
  stopPresenter: () => void;
  togglePlay: () => void;
  setCQA: (c: CQA) => void;
};

const Ctx = React.createContext<StoreCtx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = React.useReducer(reducer, undefined, initialState);

  // Realtime tick — 500ms cadence advances process time
  React.useEffect(() => {
    const id = setInterval(() => {
      dispatch({ type: "tick", nowMs: Date.now() });
    }, POINT_INTERVAL_MS);
    return () => clearInterval(id);
  }, []);

  // Presenter mode wall-clock tick + scripted events
  React.useEffect(() => {
    if (!state.presenterActive) return;
    const t0 = state.presenterStartTs;
    const fired = new Set<string>();
    const id = setInterval(() => {
      const now = Date.now();
      const sec = (now - t0) / 1000;
      dispatch({ type: "presenterTick", nowMs: now });
      // scripted events
      if (sec >= 15 && !fired.has("inject")) {
        fired.add("inject");
        dispatch({ type: "injectDeviation", durationMin: 8 });
      }
      if (sec >= 60) {
        dispatch({ type: "stopPresenter" });
      }
    }, 200);
    return () => clearInterval(id);
  }, [state.presenterActive, state.presenterStartTs]);

  const api = React.useMemo<StoreCtx>(
    () => ({
      state,
      dispatch,
      acceptReco: (id) => dispatch({ type: "setRecoStatus", id, status: "accepted" }),
      ignoreReco: (id) => dispatch({ type: "setRecoStatus", id, status: "ignored" }),
      investigateReco: (id) =>
        dispatch({ type: "setRecoStatus", id, status: "investigating" }),
      injectDeviation: (d) => dispatch({ type: "injectDeviation", durationMin: d }),
      startPresenter: () => dispatch({ type: "startPresenter", nowMs: Date.now() }),
      stopPresenter: () => dispatch({ type: "stopPresenter" }),
      togglePlay: () => dispatch({ type: "togglePlay" }),
      setCQA: (c) => dispatch({ type: "setCQA", cqa: c }),
    }),
    [state]
  );

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useStore() {
  const ctx = React.useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}

export type { State as StoreState };

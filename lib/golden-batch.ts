import { CQA, CQA_LIST, CQA_META, PATDataPoint } from "./types";

// ============================================================
// Golden batch trajectory generator.
// All values are normalized 0..1 around target=0.5.
// Each CQA has its own deterministic sigmoid+sinusoidal shape so
// the curves look industrial yet visually distinct.
// ============================================================

export const PROCESS_DURATION = 120; // minutes
export const POINTS_PER_MIN = 1; // one logical sample per minute on the chart
export const POINT_INTERVAL_MS = 500; // realtime tick interval

// shape parameters per CQA: where the sigmoid centers, slope, oscillation amp/freq
const SHAPES: Record<
  CQA,
  { center: number; slope: number; amp: number; freq: number; bias: number }
> = {
  assay: { center: 35, slope: 0.18, amp: 0.025, freq: 0.07, bias: 0.5 },
  moisture: { center: 55, slope: -0.12, amp: 0.03, freq: 0.05, bias: 0.55 },
  particle_size: { center: 45, slope: 0.16, amp: 0.04, freq: 0.06, bias: 0.5 },
  hardness: { center: 65, slope: 0.2, amp: 0.02, freq: 0.08, bias: 0.5 },
  dissolution: { center: 75, slope: 0.22, amp: 0.018, freq: 0.04, bias: 0.5 },
};

/** Smooth sigmoid baseline + sinusoidal industrial wobble. */
export function goldenValueAt(cqa: CQA, t: number): number {
  const s = SHAPES[cqa];
  const sig = 1 / (1 + Math.exp(-s.slope * (t - s.center)));
  // baseline goes from bias-0.18 → bias+0.18 over the run
  const baseline = s.bias - 0.18 + sig * 0.36;
  // gentle wobble that decreases over time (process stabilizes)
  const wobble = s.amp * Math.sin(s.freq * t) * (1 - t / (PROCESS_DURATION * 1.4));
  const v = baseline + wobble;
  return clamp01(v);
}

/** Sigma band width around the golden trajectory (varies along time). */
export function sigmaAt(cqa: CQA, t: number): number {
  // wider band early & late, tighter in the middle (steady state)
  const distFromCenter = Math.abs(t - 60) / 60; // 0 at middle, 1 at edges
  return 0.022 + distFromCenter * 0.018; // 0.022..0.04 normalized
}

/** Convert normalized 0..1 value to raw spec-domain value. */
export function toRaw(cqa: CQA, normalized: number): number {
  const m = CQA_META[cqa];
  // map 0..1 → [lower-0.5*(upper-lower) , upper+0.5*(upper-lower)] but actually
  // we want target at 0.5; lower & upper at ~0.25 and ~0.75.
  const range = m.rawUpper - m.rawLower;
  return m.rawLower + (normalized - 0.25) * (range / 0.5);
}

/** Get normalized lower/upper spec boundaries (so red lines on chart). */
export function specBand(_cqa: CQA): { lower: number; upper: number; target: number } {
  void _cqa;
  return { lower: 0.25, upper: 0.75, target: 0.5 };
}

/** Pre-compute full golden trajectory for charting (one point per minute). */
export function buildGoldenSeries(cqa: CQA) {
  const arr: { t: number; golden: number; sigmaUp: number; sigmaDown: number }[] =
    [];
  for (let t = 0; t <= PROCESS_DURATION; t++) {
    const g = goldenValueAt(cqa, t);
    const s = sigmaAt(cqa, t);
    arr.push({ t, golden: g, sigmaUp: g + 2 * s, sigmaDown: g - 2 * s });
  }
  return arr;
}

/** Generate a historical mean series — slightly worse than golden, with offset. */
export function buildHistoricalMeanSeries(cqa: CQA) {
  return buildGoldenSeries(cqa).map((p) => ({
    t: p.t,
    historical: clamp01(p.golden - 0.015 + 0.01 * Math.sin(p.t / 9)),
  }));
}

/** Compute a single current-batch sample with optional deviation injection. */
export function sampleCurrentBatch(
  cqa: CQA,
  t: number,
  opts: {
    seed?: number;
    deviationActive?: boolean; // if true, push value 2.2-2.8σ away
    deviationSign?: 1 | -1;
  } = {}
): PATDataPoint {
  const g = goldenValueAt(cqa, t);
  const s = sigmaAt(cqa, t);
  // base noise ~ N(0, 0.5σ)
  const noise = gaussian((opts.seed ?? 0) + t) * (s * 0.55);
  let v = g + noise;
  if (opts.deviationActive) {
    const sign = opts.deviationSign ?? 1;
    v = g + sign * s * (2.2 + Math.abs(noise) * 4);
  }
  v = clamp01(v);
  const sigma = (v - g) / s;
  return {
    batchId: "B-CURRENT",
    timestamp: Date.now(),
    processTime: t,
    cqa,
    value: v,
    rawValue: toRaw(cqa, v),
    spec: specBand(cqa),
    goldenBatchValue: g,
    deviation: sigma,
  };
}

/** Pre-build a full current-batch series up to a given t (used as initial state). */
export function buildInitialCurrentSeries(cqa: CQA, uptoT: number) {
  const arr: { t: number; current: number; deviation: number }[] = [];
  for (let t = 0; t <= uptoT; t++) {
    const dp = sampleCurrentBatch(cqa, t, { seed: t });
    arr.push({ t, current: dp.value, deviation: dp.deviation });
  }
  return arr;
}

/** Pseudo-gaussian via Box–Muller, seeded for stability. */
function gaussian(seed: number): number {
  const u1 = Math.max(1e-9, fract(Math.sin(seed * 12.9898) * 43758.5453));
  const u2 = Math.max(1e-9, fract(Math.sin(seed * 78.233) * 96321.1234));
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}
function fract(x: number) {
  return x - Math.floor(x);
}
export function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

// ============================================================
// DTW distance (simple, downsampled — for "similarity search").
// ============================================================
export function dtwDistance(a: number[], b: number[]): number {
  const n = a.length;
  const m = b.length;
  const INF = Number.POSITIVE_INFINITY;
  const d: number[][] = Array.from({ length: n + 1 }, () =>
    new Array(m + 1).fill(INF)
  );
  d[0][0] = 0;
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const cost = Math.abs(a[i - 1] - b[j - 1]);
      d[i][j] = cost + Math.min(d[i - 1][j], d[i][j - 1], d[i - 1][j - 1]);
    }
  }
  return d[n][m] / (n + m); // normalized
}

/** Quick fingerprint for radar chart (0..100) per CQA. */
export function fingerprintFor(cqa: CQA): number {
  // arbitrary but consistent: average golden value mapped to 0..100
  const series = buildGoldenSeries(cqa);
  const mean = series.reduce((s, p) => s + p.golden, 0) / series.length;
  return Math.round(60 + mean * 40); // 60..100 range
}

export { CQA_LIST };

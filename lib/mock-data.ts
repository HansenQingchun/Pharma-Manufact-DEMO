import {
  Batch,
  GoldenBatchRecord,
  NarrationCue,
  Sensor,
  SensorType,
} from "./types";
import { fingerprintFor } from "./golden-batch";

// ============================================================
// Initial batch list (3 lines running concurrently).
// ============================================================
export const INITIAL_BATCHES: Batch[] = [
  {
    id: "B-2026-0521-A",
    product: "Metformin XR 500mg",
    line: "Line-01",
    startedAt: Date.now() - 92 * 60_000,
    status: "running",
    processTime: 92,
    progressPct: 76.6,
    qualityScore: 98.4,
    predictedReleaseAt: Date.now() + 28 * 60_000,
  },
  {
    id: "B-2026-0521-B",
    product: "Atorvastatin 20mg",
    line: "Line-02",
    startedAt: Date.now() - 58 * 60_000,
    status: "on_hold",
    processTime: 58,
    progressPct: 48.3,
    qualityScore: 86.2,
    note: "含量边缘，AI 建议补一次离线 HPLC 复核",
  },
  {
    id: "B-2026-0521-C",
    product: "Levothyroxine 50μg",
    line: "Line-03",
    startedAt: Date.now() - 80 * 60_000,
    status: "running",
    processTime: 80,
    progressPct: 66.7,
    qualityScore: 95.1,
    predictedReleaseAt: Date.now() + 40 * 60_000,
  },
];

// The batch we visualize on the Overview Golden Batch chart.
export const FOCUS_BATCH_ID = "B-2026-0521-A";

// ============================================================
// Sensor network — 8 PAT probes on Line-01.
// stage: 1=原料 2=给料 3=干法制粒 4=压片 5=包衣 6=检测 7=放行
// ============================================================
export const INITIAL_SENSORS: Sensor[] = [
  s("NIR-101", "NIR", "原料 IBC #1 入口", 1, 0.612, "AU", 42),
  s("NIR-204", "NIR", "干法制粒出口", 3, 0.488, "AU", 18),
  s("RAM-301", "Raman", "压片前预混料仓", 3, 0.541, "cm⁻¹", 73),
  s("RAM-505", "Raman", "包衣腔 in-situ", 5, 0.498, "cm⁻¹", 9),
  s("UV-602", "UV", "片剂检测窗口", 6, 0.503, "AU", 31),
  s("FBRM-205", "FBRM", "干法制粒粒度", 3, 122.4, "μm", 56),
  s("TORQ-401", "Torque", "压片机主压扭矩", 4, 18.7, "Nm", 4),
  s("MF-201", "MassFlow", "强制喂料器", 2, 4.62, "kg/min", 65),
];

function s(
  id: string,
  type: SensorType,
  location: string,
  stage: number,
  realtime: number,
  unit: string,
  calibDueDays: number
): Sensor {
  const history: number[] = [];
  for (let i = 0; i < 60; i++) {
    history.push(realtime * (1 + (Math.random() - 0.5) * 0.06));
  }
  return {
    id,
    type,
    location,
    stage,
    online: true,
    realtime,
    unit,
    calibDueDays,
    history,
  };
}

// ============================================================
// Golden Batch Library — 6 records.
// ============================================================
export const GOLDEN_LIBRARY: GoldenBatchRecord[] = [
  g("GB-MFX-2025-11", "Metformin XR 500mg", "MFX-2025-11-088", 97.4, "2025-11-08"),
  g("GB-ATV-2025-09", "Atorvastatin 20mg", "ATV-2025-09-042", 95.8, "2025-09-21"),
  g("GB-LVT-2026-02", "Levothyroxine 50μg", "LVT-2026-02-014", 96.2, "2026-02-04"),
  g("GB-PRD-2025-12", "Prednisolone 5mg", "PRD-2025-12-006", 94.6, "2025-12-15"),
  g("GB-SLD-2026-01", "Sildenafil 50mg", "SLD-2026-01-027", 96.9, "2026-01-19"),
  g("GB-AMX-2025-10", "Amoxicillin 250mg", "AMX-2025-10-061", 93.2, "2025-10-30"),
];

function g(
  id: string,
  product: string,
  batchNo: string,
  rft: number,
  date: string
): GoldenBatchRecord {
  return {
    id,
    product,
    batchNo,
    rft,
    producedAt: date,
    fingerprint: [
      { cqa: "assay", value: fingerprintFor("assay") + jitter(id, 1) },
      { cqa: "moisture", value: fingerprintFor("moisture") + jitter(id, 2) },
      { cqa: "particle_size", value: fingerprintFor("particle_size") + jitter(id, 3) },
      { cqa: "hardness", value: fingerprintFor("hardness") + jitter(id, 4) },
      { cqa: "dissolution", value: fingerprintFor("dissolution") + jitter(id, 5) },
    ],
    notes: undefined,
  };
}

function jitter(seed: string, k: number) {
  let sum = 0;
  for (let i = 0; i < seed.length; i++) sum += seed.charCodeAt(i);
  const h = sum + k * 31;
  return Math.round(((h * 9301 + 49297) % 233280) / 233280 * 18 - 9);
}

// ============================================================
// Default narration script for presenter mode (60s).
// Callers can pass a different one through props.
// ============================================================
export const DEFAULT_NARRATION: NarrationCue[] = [
  { time: 0, text: "这是 Line-01 上正在生产的 Metformin XR 批次，蓝色为实时 PAT 轨迹，金色为黄金批次指纹。" },
  { time: 8, text: "在批次模式下，这条曲线要等离线 QC 5-14 天才知道结果；现在我们每 500ms 就能看到它。" },
  { time: 16, text: "注意 t=47min 这里，AI 检测到含量斜率高于黄金批次 1.8σ —— 在偏差真正发生之前。" },
  { time: 24, text: "AI 直接给出根因：料斗 #2 进料速度漂移，建议下调 3%，置信度 87%。" },
  { time: 32, text: "我们点击「接受建议」—— PID 闭环 5 秒内把曲线拉回黄金带内。" },
  { time: 42, text: "在传统模式下，这就是一次偏差调查 (deviation investigation)，至少 3 天工时。" },
  { time: 50, text: "切到放行决策面板：所有 12 个 CQA 节点全绿 —— RTRT 实时放行，从 8 天降到 4 分钟。" },
  { time: 58, text: "RFT 从 78% 提升到 96.2%，库存周转 +40%，这就是连续制造 + AI 的复利。" },
];

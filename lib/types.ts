// ============================================================
// Core data contract for the CM + PAT real-time release demo.
// ============================================================

export type CQA =
  | "assay" // 含量 mg/tablet
  | "moisture" // 水分 %
  | "particle_size" // 粒度 μm
  | "hardness" // 硬度 N
  | "dissolution"; // 溶出 %

export const CQA_META: Record<
  CQA,
  {
    label: string;
    unit: string;
    rawTarget: number;
    rawLower: number;
    rawUpper: number;
    color: string;
  }
> = {
  assay: {
    label: "含量",
    unit: "mg/片",
    rawTarget: 500,
    rawLower: 475,
    rawUpper: 525,
    color: "#00d4ff",
  },
  moisture: {
    label: "水分",
    unit: "%",
    rawTarget: 2.5,
    rawLower: 1.5,
    rawUpper: 3.5,
    color: "#22e3a3",
  },
  particle_size: {
    label: "粒度 D50",
    unit: "μm",
    rawTarget: 120,
    rawLower: 90,
    rawUpper: 150,
    color: "#b58cff",
  },
  hardness: {
    label: "硬度",
    unit: "N",
    rawTarget: 90,
    rawLower: 70,
    rawUpper: 110,
    color: "#ffb800",
  },
  dissolution: {
    label: "溶出 30min",
    unit: "%",
    rawTarget: 85,
    rawLower: 75,
    rawUpper: 95,
    color: "#ff8aa0",
  },
};

export const CQA_LIST: CQA[] = [
  "assay",
  "moisture",
  "particle_size",
  "hardness",
  "dissolution",
];

export type PATDataPoint = {
  batchId: string;
  timestamp: number; // unix ms
  processTime: number; // 工艺时间 0-120 min
  cqa: CQA;
  value: number; // 归一化 0-1
  rawValue: number; // 真实量纲
  spec: { lower: number; upper: number; target: number };
  goldenBatchValue: number; // 同 processTime 下黄金批次归一化值
  deviation: number; // σ 数
};

export type Severity = "info" | "warning" | "critical";

export type AIRecommendation = {
  id: string;
  timestamp: number;
  severity: Severity;
  cqa: CQA;
  processTime: number;
  message: string;
  rootCause: string;
  action: string;
  confidence: number; // 0-1
  status: "new" | "accepted" | "ignored" | "investigating";
};

export type BatchStatus = "running" | "released" | "on_hold" | "completed";

export type Batch = {
  id: string;
  product: string;
  line: string;
  startedAt: number;
  status: BatchStatus;
  processTime: number; // 当前工艺时间 min
  progressPct: number; // 0-100
  qualityScore: number; // 0-100
  predictedReleaseAt?: number;
  releasedAt?: number;
  note?: string;
};

export type SensorType =
  | "NIR"
  | "Raman"
  | "UV"
  | "FBRM"
  | "Torque"
  | "MassFlow";

export type Sensor = {
  id: string;
  type: SensorType;
  location: string; // 工序
  stage: number; // 1..7 在产线 SVG 上的位置
  online: boolean;
  realtime: number; // 当前实时值
  unit: string;
  calibDueDays: number;
  history: number[]; // 最近 60 个点
};

export type GoldenBatchRecord = {
  id: string;
  product: string;
  batchNo: string;
  rft: number; // 0-100
  producedAt: string; // 日期字符串
  fingerprint: {
    cqa: CQA;
    value: number; // 0-100 归一化用于雷达图
  }[];
  notes?: string;
};

export type NarrationCue = { time: number; text: string };

// Static decision-tree dataset for the RTRT tab.
// Each batch has 12 CQA checks → green / amber / red.

export type DecisionStatus = "green" | "amber" | "red";

export type CQACheck = {
  id: string;
  group: "含量" | "物理" | "均匀度" | "溶出" | "模型";
  label: string;
  value: number;
  unit: string;
  spec: { lower: number; upper: number };
  target: number;
  status: DecisionStatus;
};

export type BatchDecision = {
  batchId: string;
  product: string;
  overallScore: number;
  releaseDecision: "RELEASE" | "HOLD" | "PENDING";
  checks: CQACheck[];
  rootCauses?: string[];
};

export const BATCH_DECISIONS: Record<string, BatchDecision> = {
  "B-2026-0521-A": {
    batchId: "B-2026-0521-A",
    product: "Metformin XR 500mg",
    overallScore: 98.4,
    releaseDecision: "RELEASE",
    checks: [
      { id: "assay-mean", group: "含量", label: "含量均值", value: 501.2, unit: "mg/片", spec: { lower: 475, upper: 525 }, target: 500, status: "green" },
      { id: "assay-rsd", group: "含量", label: "含量 RSD", value: 0.42, unit: "%", spec: { lower: 0, upper: 2.0 }, target: 0.5, status: "green" },
      { id: "cu", group: "均匀度", label: "含量均匀度 AV", value: 4.8, unit: "L1", spec: { lower: 0, upper: 15 }, target: 5, status: "green" },
      { id: "moisture", group: "物理", label: "水分", value: 2.41, unit: "%", spec: { lower: 1.5, upper: 3.5 }, target: 2.5, status: "green" },
      { id: "d50", group: "物理", label: "粒度 D50", value: 118.4, unit: "μm", spec: { lower: 90, upper: 150 }, target: 120, status: "green" },
      { id: "d90", group: "物理", label: "粒度 D90", value: 248.1, unit: "μm", spec: { lower: 200, upper: 300 }, target: 250, status: "green" },
      { id: "hardness", group: "物理", label: "硬度均值", value: 92.3, unit: "N", spec: { lower: 70, upper: 110 }, target: 90, status: "green" },
      { id: "friability", group: "物理", label: "脆碎度", value: 0.21, unit: "%", spec: { lower: 0, upper: 1.0 }, target: 0.3, status: "green" },
      { id: "wt-rsd", group: "均匀度", label: "片重 RSD", value: 0.68, unit: "%", spec: { lower: 0, upper: 2.0 }, target: 0.8, status: "green" },
      { id: "dissolution", group: "溶出", label: "溶出 Q30", value: 87.2, unit: "%", spec: { lower: 75, upper: 100 }, target: 85, status: "green" },
      { id: "pls-t2", group: "模型", label: "NIR PLS T²", value: 4.7, unit: "σ²", spec: { lower: 0, upper: 9.5 }, target: 5, status: "green" },
      { id: "q-res", group: "模型", label: "NIR Q-Residual", value: 0.018, unit: "AU²", spec: { lower: 0, upper: 0.04 }, target: 0.02, status: "green" },
    ],
  },
  "B-2026-0521-B": {
    batchId: "B-2026-0521-B",
    product: "Atorvastatin 20mg",
    overallScore: 86.2,
    releaseDecision: "HOLD",
    rootCauses: [
      "含量趋势上移：原料 R-2026-117 NIR 残差升高，PLS T² 进入告警区",
      "AI 建议：补一次 HPLC 离线复核 + 重新评估 NIR 模型",
    ],
    checks: [
      { id: "assay-mean", group: "含量", label: "含量均值", value: 522.1, unit: "mg/片", spec: { lower: 475, upper: 525 }, target: 500, status: "amber" },
      { id: "assay-rsd", group: "含量", label: "含量 RSD", value: 1.42, unit: "%", spec: { lower: 0, upper: 2.0 }, target: 0.5, status: "amber" },
      { id: "cu", group: "均匀度", label: "含量均匀度 AV", value: 12.4, unit: "L1", spec: { lower: 0, upper: 15 }, target: 5, status: "amber" },
      { id: "moisture", group: "物理", label: "水分", value: 2.62, unit: "%", spec: { lower: 1.5, upper: 3.5 }, target: 2.5, status: "green" },
      { id: "d50", group: "物理", label: "粒度 D50", value: 124.1, unit: "μm", spec: { lower: 90, upper: 150 }, target: 120, status: "green" },
      { id: "d90", group: "物理", label: "粒度 D90", value: 261.7, unit: "μm", spec: { lower: 200, upper: 300 }, target: 250, status: "green" },
      { id: "hardness", group: "物理", label: "硬度均值", value: 88.5, unit: "N", spec: { lower: 70, upper: 110 }, target: 90, status: "green" },
      { id: "friability", group: "物理", label: "脆碎度", value: 0.34, unit: "%", spec: { lower: 0, upper: 1.0 }, target: 0.3, status: "green" },
      { id: "wt-rsd", group: "均匀度", label: "片重 RSD", value: 0.94, unit: "%", spec: { lower: 0, upper: 2.0 }, target: 0.8, status: "green" },
      { id: "dissolution", group: "溶出", label: "溶出 Q30", value: 82.6, unit: "%", spec: { lower: 75, upper: 100 }, target: 85, status: "green" },
      { id: "pls-t2", group: "模型", label: "NIR PLS T²", value: 11.8, unit: "σ²", spec: { lower: 0, upper: 9.5 }, target: 5, status: "red" },
      { id: "q-res", group: "模型", label: "NIR Q-Residual", value: 0.027, unit: "AU²", spec: { lower: 0, upper: 0.04 }, target: 0.02, status: "amber" },
    ],
  },
  "B-2026-0521-C": {
    batchId: "B-2026-0521-C",
    product: "Levothyroxine 50μg",
    overallScore: 95.1,
    releaseDecision: "PENDING",
    checks: [
      { id: "assay-mean", group: "含量", label: "含量均值", value: 50.4, unit: "μg/片", spec: { lower: 47.5, upper: 52.5 }, target: 50, status: "green" },
      { id: "assay-rsd", group: "含量", label: "含量 RSD", value: 0.81, unit: "%", spec: { lower: 0, upper: 2.0 }, target: 0.5, status: "green" },
      { id: "cu", group: "均匀度", label: "含量均匀度 AV", value: 6.2, unit: "L1", spec: { lower: 0, upper: 15 }, target: 5, status: "green" },
      { id: "moisture", group: "物理", label: "水分", value: 2.18, unit: "%", spec: { lower: 1.5, upper: 3.5 }, target: 2.5, status: "green" },
      { id: "d50", group: "物理", label: "粒度 D50", value: 110.2, unit: "μm", spec: { lower: 90, upper: 150 }, target: 120, status: "green" },
      { id: "d90", group: "物理", label: "粒度 D90", value: 232.4, unit: "μm", spec: { lower: 200, upper: 300 }, target: 250, status: "green" },
      { id: "hardness", group: "物理", label: "硬度均值", value: 84.1, unit: "N", spec: { lower: 70, upper: 110 }, target: 90, status: "green" },
      { id: "friability", group: "物理", label: "脆碎度", value: 0.28, unit: "%", spec: { lower: 0, upper: 1.0 }, target: 0.3, status: "green" },
      { id: "wt-rsd", group: "均匀度", label: "片重 RSD", value: 0.74, unit: "%", spec: { lower: 0, upper: 2.0 }, target: 0.8, status: "green" },
      { id: "dissolution", group: "溶出", label: "溶出 Q30", value: 86.9, unit: "%", spec: { lower: 75, upper: 100 }, target: 85, status: "green" },
      { id: "pls-t2", group: "模型", label: "NIR PLS T²", value: 6.1, unit: "σ²", spec: { lower: 0, upper: 9.5 }, target: 5, status: "amber" },
      { id: "q-res", group: "模型", label: "NIR Q-Residual", value: 0.019, unit: "AU²", spec: { lower: 0, upper: 0.04 }, target: 0.02, status: "green" },
    ],
  },
};

// ============================================================
// Batch vs CM+AI release timeline (for bar chart comparison)
// ============================================================
export const RELEASE_TIMELINE = {
  batch: [
    { stage: "取样", durationMin: 60, color: "#6b7891" },
    { stage: "等待离线QC", durationMin: 60 * 24 * 3, color: "#8a96ad" },
    { stage: "HPLC检测", durationMin: 60 * 18, color: "#a0aac2" },
    { stage: "数据复核", durationMin: 60 * 24, color: "#b6c1d8" },
    { stage: "QA放行", durationMin: 60 * 24 * 3, color: "#ccd5ec" },
  ],
  cm: [
    { stage: "PAT 采集", durationMin: 1, color: "#00d4ff" },
    { stage: "RTRT 模型预测", durationMin: 0.5, color: "#22e3a3" },
    { stage: "AI 决策", durationMin: 1, color: "#ffb800" },
    { stage: "电子审签", durationMin: 1.5, color: "#a0e8ff" },
  ],
};

export const BATCH_TOTAL_MIN =
  RELEASE_TIMELINE.batch.reduce((s, x) => s + x.durationMin, 0); // = 8 days
export const CM_TOTAL_MIN =
  RELEASE_TIMELINE.cm.reduce((s, x) => s + x.durationMin, 0); // = 4 min

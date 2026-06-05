import { AIRecommendation, CQA, CQA_META, Severity } from "./types";

// ============================================================
// Static pool of plausible AI recommendations.
// At runtime the store rotates / mutates these and ties them to
// the current process time of the running batch.
// ============================================================

type RecoTemplate = {
  severity: Severity;
  cqa: CQA;
  message: (t: number) => string;
  rootCause: string;
  action: string;
  confidence: number;
};

export const RECO_POOL: RecoTemplate[] = [
  {
    severity: "warning",
    cqa: "assay",
    message: (t) =>
      `t=${t}min 含量上升斜率高于黄金批次 1.8σ，存在过量风险`,
    rootCause: "料斗 #2 进料速度漂移；称量传感器零点未补偿",
    action: "建议料斗 #2 进料速度 −3%；下批前重新零点校正 WT-201",
    confidence: 0.87,
  },
  {
    severity: "critical",
    cqa: "assay",
    message: (t) => `t=${t}min 含量偏离 +2.4σ，已触出黄金带上限`,
    rootCause: "NIR 模型对原料批次 R-2026-117 的预测残差升高（PCA T² 越限）",
    action: "立即切换到 PLS-V2 备用模型；同步通知 QC 取样复核",
    confidence: 0.92,
  },
  {
    severity: "warning",
    cqa: "moisture",
    message: (t) => `t=${t}min 水分轨迹下行偏离 −1.6σ`,
    rootCause: "干燥段出风温度高于配方设定 1.8℃",
    action: "FT-302 设定下调至 62℃；保持后续 10 分钟监控",
    confidence: 0.81,
  },
  {
    severity: "info",
    cqa: "particle_size",
    message: (t) => `t=${t}min D50 趋势与历史最佳批次重合度 96%`,
    rootCause: "—",
    action: "维持当前压辊压力与喂料速度",
    confidence: 0.95,
  },
  {
    severity: "critical",
    cqa: "hardness",
    message: (t) => `t=${t}min 片重 RSD 突变，预测硬度 −2.6σ`,
    rootCause: "强制喂料器 (force feeder) 转速波动；压片机偏心",
    action: "降低主压压力 5%；启动自动片重反馈环 PID-T03",
    confidence: 0.89,
  },
  {
    severity: "warning",
    cqa: "dissolution",
    message: (t) => `t=${t}min Raman 指纹峰位移示崩解剂分布不均`,
    rootCause: "混合工序前段 CV > 4%（目标 < 2%）",
    action: "延长预混时长 30s；考虑次批次启用在线 NIR 闭环混合监控",
    confidence: 0.78,
  },
  {
    severity: "info",
    cqa: "assay",
    message: (t) => `t=${t}min RTRT 综合质量评分 98.4，符合实时放行条件`,
    rootCause: "—",
    action: "继续运行；QA 可在 5 分钟内完成电子审签",
    confidence: 0.97,
  },
  {
    severity: "warning",
    cqa: "particle_size",
    message: (t) => `t=${t}min FBRM 计数下降 12%，疑似筛网局部堵塞`,
    rootCause: "FBRM #1 测量窗口结块；进料颗粒过粗",
    action: "5 分钟内安排在线吹扫；如复现，提前更换筛网组件",
    confidence: 0.74,
  },
];

let SEQ = 0;
function nextId() {
  SEQ += 1;
  return `R-${Date.now().toString(36)}-${SEQ}`;
}

export function makeRecommendation(
  t: number,
  forceSeverity?: Severity
): AIRecommendation {
  const pool = forceSeverity
    ? RECO_POOL.filter((r) => r.severity === forceSeverity)
    : RECO_POOL;
  const tpl = pool[Math.floor(Math.random() * pool.length)];
  return {
    id: nextId(),
    timestamp: Date.now(),
    severity: tpl.severity,
    cqa: tpl.cqa,
    processTime: t,
    message: tpl.message(Math.round(t)),
    rootCause: tpl.rootCause,
    action: tpl.action,
    confidence: tpl.confidence,
    status: "new",
  };
}

/** Sample severity weighted: 30% critical / 50% warning / 20% info. */
export function sampleSeverity(): Severity {
  const r = Math.random();
  if (r < 0.3) return "critical";
  if (r < 0.8) return "warning";
  return "info";
}

export function severityMeta(s: Severity) {
  if (s === "critical")
    return {
      label: "严重",
      tone: "text-alert",
      bg: "bg-alert/15",
      border: "border-alert/50",
      glow: "shadow-glow-red",
    };
  if (s === "warning")
    return {
      label: "预警",
      tone: "text-gold",
      bg: "bg-gold/15",
      border: "border-gold/40",
      glow: "shadow-glow-gold",
    };
  return {
    label: "提示",
    tone: "text-cyan-neon",
    bg: "bg-cyan-neon/10",
    border: "border-cyan-neon/35",
    glow: "shadow-glow-cyan",
  };
}

export function cqaLabel(c: CQA) {
  return CQA_META[c].label;
}

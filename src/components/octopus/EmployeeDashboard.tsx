import { AlertTriangle, CalendarDays, Check, DollarSign, Percent, Settings, ShoppingBag, Sparkles, TrendingDown, TrendingUp, Users, X } from "lucide-react";
import { MouseEvent, useEffect, useMemo, useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CountUpText, MotionSection, RemotionStage } from "./remotionMotion";
import { DashboardMotionProps, useDashboardMotion } from "./remotionTimeline";
import {
  EMPLOYEE_DATA_SOURCE_EVENT,
  EmployeeDataSourceId,
  getStoredEmployeeDataSource,
} from "./dataSources";

const kpis = [
  { label: "今日成交额", value: "¥ 1,284,650", delta: "+12.4%", up: true, icon: DollarSign, grad: "bg-gradient-kpi-1" },
  { label: "订单数", value: "8,247", delta: "+8.1%", up: true, icon: ShoppingBag, grad: "bg-gradient-kpi-2" },
  { label: "访客数", value: "62,830", delta: "+3.6%", up: true, icon: Users, grad: "bg-gradient-kpi-3" },
  { label: "退款金额", value: "¥ 42,680", delta: "+5.8%", up: false, icon: AlertTriangle, grad: "bg-gradient-kpi-4" },
  { label: "真实利润", value: "¥ 174,872", delta: "+9.6%", up: true, icon: Percent, grad: "bg-gradient-kpi-1" },
];

type KpiItem = (typeof kpis)[number];

const riskKpis: KpiItem[] = [
  { label: "今日成交额", value: "¥ 1,106,380", delta: "+18.7%", up: true, icon: DollarSign, grad: "bg-gradient-kpi-1" },
  { label: "订单数", value: "7,932", delta: "+5.4%", up: true, icon: ShoppingBag, grad: "bg-gradient-kpi-2" },
  { label: "访客数", value: "69,420", delta: "+11.8%", up: true, icon: Users, grad: "bg-gradient-kpi-3" },
  { label: "退款金额", value: "¥ 142,860", delta: "+46.2%", up: false, icon: AlertTriangle, grad: "bg-gradient-kpi-4" },
  { label: "真实利润", value: "¥ 38,740", delta: "-61.8%", up: false, icon: Percent, grad: "bg-gradient-kpi-4" },
];

const getSourceKpis = (source: EmployeeDataSourceId) => (source === "risk" ? riskKpis : kpis);

type PlatformData = {
  platform: string;
  value: string;
  orders: number;
  conversion: string;
  refundRate: string;
  traffic: number;
  delta: string;
  netRate?: string;
  deductedCost?: string;
  riskSignal?: string;
};

type AdMetric = {
  id: string;
  title: string;
  subtitle: string;
  value: string;
  delta: string;
  tone: "primary" | "success" | "warning";
  icon: typeof DollarSign;
  details: { label: string; value: string }[];
};

type AdPlatformStat = {
  platform: string;
  primaryLabel: string;
  primaryValue: string;
  secondaryLabel: string;
  secondaryValue: string;
  roi: string;
  trend: string;
};

type RoiThresholds = Record<string, number>;

const platformNames = ["淘宝", "京东", "抖音", "拼多多"];

const platformLogos: Record<string, string> = {
  淘宝: "/pingtai/taobao.png",
  天猫: "/pingtai/tmall.png",
  京东: "/pingtai/jd.png",
  抖音: "/pingtai/douyin.png",
  拼多多: "/pingtai/pdd.png",
  快手: "/pingtai/kuaishou.png",
  视频号: "/pingtai/shipinhao.png",
  小红书: "/pingtai/xiaohongshu.png",
};

const demoPlatformIds: Record<string, string> = {
  淘宝: "taobao",
  京东: "jd",
  抖音: "douyin",
  拼多多: "pdd",
};

const platformPieColors = ["#2f80ed", "#10b981", "#8b5cf6", "#f59e0b"];

const roiMonitorRules = [
  { platform: "淘宝", threshold: 3.6, current: 4.02, action: "低于阈值降预算 8%" },
  { platform: "京东", threshold: 3.4, current: 3.99, action: "低于阈值转观察" },
  { platform: "抖音", threshold: 4.5, current: 5.73, action: "高于阈值可放量" },
  { platform: "拼多多", threshold: 2.8, current: 2.41, action: "低于阈值停补贴" },
];

const defaultRoiThresholds = roiMonitorRules.reduce<RoiThresholds>((thresholds, rule) => {
  thresholds[rule.platform] = rule.threshold;
  return thresholds;
}, {});

const parseKpiValue = (value: string) => {
  const sign = value.includes("-") ? -1 : 1;
  const match = value.match(/[\d,]+(?:\.\d+)?/);
  return match ? sign * Number(match[0].replace(/,/g, "")) : 0;
};

const formatKpiValue = (value: number, template: string) => {
  const match = template.match(/[\d,]+(?:\.\d+)?/);
  if (!match) return template;

  const numericText = match[0];
  const decimals = numericText.includes(".") ? numericText.split(".")[1].length : 0;
  const absoluteValue = Math.abs(value);
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(absoluteValue);
  const sign = value < 0 ? "-" : "";

  return `${sign}${template.slice(0, match.index)}${formatted}${template.slice((match.index ?? 0) + numericText.length)}`;
};

const formatCompactCurrency = (value: number) =>
  `${value < 0 ? "-" : ""}¥ ${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(Math.abs(value))}`;

const formatTightCurrency = (value: number) =>
  `${value < 0 ? "-" : ""}¥${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(Math.abs(value))}`;

const realProfitPlatformBaselines: Record<
  EmployeeDataSourceId,
  Array<{
    platform: string;
    profit: number;
    netRate: string;
    deductedCost: number;
    riskSignal: string;
    refundRate: string;
    delta: string;
  }>
> = {
  healthy: [
    { platform: "淘宝", profit: 72640, netRate: "15.1%", deductedCost: 408320, riskSignal: "利润稳定", refundRate: "2.4%", delta: "+7.9%" },
    { platform: "京东", profit: 46980, netRate: "14.2%", deductedCost: 283760, riskSignal: "履约稳定", refundRate: "2.7%", delta: "+9.0%" },
    { platform: "抖音", profit: 33680, netRate: "12.8%", deductedCost: 229460, riskSignal: "投放偏高", refundRate: "5.6%", delta: "+10.4%" },
    { platform: "拼多多", profit: 21572, netRate: "8.4%", deductedCost: 235240, riskSignal: "退款侵蚀", refundRate: "7.2%", delta: "+5.2%" },
  ],
  risk: [
    { platform: "淘宝", profit: 24380, netRate: "7.2%", deductedCost: 314220, riskSignal: "折扣过深", refundRate: "6.8%", delta: "-24.8%" },
    { platform: "京东", profit: 18940, netRate: "6.5%", deductedCost: 272680, riskSignal: "履约偏高", refundRate: "7.6%", delta: "-31.4%" },
    { platform: "抖音", profit: 9640, netRate: "2.8%", deductedCost: 334740, riskSignal: "投放失守", refundRate: "12.8%", delta: "-48.9%" },
    { platform: "拼多多", profit: -14220, netRate: "-3.6%", deductedCost: 408620, riskSignal: "退款倒挂", refundRate: "22.4%", delta: "-76.2%" },
  ],
};

const DAY_STATE_KEY = "octopus-ai-employee-daily-state-v1";

type DateRange = "today" | "7d" | "30d";

const rangeOptions: { label: string; value: DateRange }[] = [
  { label: "今日", value: "today" },
  { label: "近 7 天", value: "7d" },
  { label: "近 30 天", value: "30d" },
];

const rangeLabel: Record<DateRange, string> = {
  today: "今日",
  "7d": "近7天",
  "30d": "近30天",
};

const getRangeScale = (range: DateRange, date = new Date()) => {
  if (range === "today") return getDayProgress(date);
  if (range === "7d") return 6.72;
  return 27.6;
};

const getDayKey = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getDashboardDate = (dayKey: string, clock = new Date()) => {
  const [year, month, day] = dayKey.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  if (dayKey === getDayKey(clock)) {
    date.setHours(clock.getHours(), clock.getMinutes(), clock.getSeconds(), clock.getMilliseconds());
  } else {
    date.setHours(20, 30, 0, 0);
  }

  return date;
};

const getDayProgress = (date = new Date()) => {
  const minutes = date.getHours() * 60 + date.getMinutes() + date.getSeconds() / 60;
  const points = [
    [0, 0],
    [360, 0.035],
    [540, 0.14],
    [720, 0.31],
    [900, 0.49],
    [1080, 0.72],
    [1260, 0.91],
    [1440, 1],
  ];

  for (let index = 1; index < points.length; index += 1) {
    const [endMinute, endValue] = points[index];
    const [startMinute, startValue] = points[index - 1];

    if (minutes <= endMinute) {
      const raw = (minutes - startMinute) / (endMinute - startMinute);
      const eased = raw * raw * (3 - 2 * raw);
      return startValue + (endValue - startValue) * eased;
    }
  }

  return 1;
};

const getDailySession = () => {
  if (typeof window === "undefined") {
    return { dayKey: getDayKey(), tick: 0 };
  }

  const dayKey = getDayKey();

  try {
    const saved = window.localStorage.getItem(DAY_STATE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as { dayKey?: string; tick?: number };
      if (parsed.dayKey === dayKey) {
        return { dayKey, tick: Math.max(0, parsed.tick ?? 0) };
      }
    }
  } catch {
    // Ignore stale or malformed local storage and start a clean day.
  }

  const fresh = { dayKey, tick: 0 };
  try {
    window.localStorage.setItem(DAY_STATE_KEY, JSON.stringify(fresh));
  } catch {
    // The dashboard can still run with in-memory data if storage is blocked.
  }
  return fresh;
};

const saveDailySession = (dayKey: string, tick: number) => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DAY_STATE_KEY, JSON.stringify({ dayKey, tick }));
  } catch {
    // Storage is only used for continuity within the same day.
  }
};

const realisticPulse = (tick: number, index: number, amount = 1) =>
  Math.sin(tick * 0.47 + index * 1.17) * amount + Math.cos(tick * 0.21 + index * 0.7) * amount * 0.45;

const growKpis = (items: typeof kpis, tick: number, date = new Date(), range: DateRange = "today") => {
  const rangeScale = getRangeScale(range, date);
  const displayPrefix = rangeLabel[range];

  return items.map((kpi, index) => {
    const base = parseKpiValue(items[index].value);
    const isPercent = kpi.value.includes("%");
    const isRefundAmount = kpi.label.includes("退款");
    const isRealProfit = kpi.label.includes("真实利润");
    const label =
      index === 0
        ? `${displayPrefix}成交额`
        : isRefundAmount
          ? `${displayPrefix}退款金额`
          : kpi.label;

    if (isPercent) {
      const drift = realisticPulse(tick, index, 0.08);
      const hourBias = (Math.min(1, rangeScale) - 0.5) * 0.18;
      const next = Math.max(1.8, Math.min(5.2, base + drift + hourBias));

      return {
        ...kpi,
        label,
        value: formatKpiValue(next, kpi.value),
      };
    }

    const targetLift = isRealProfit && !kpi.up ? 0.94 : isRealProfit ? 1.12 : [1.08, 1.05, 1.04, 1.06, 1.12][index] ?? 1.04;
    const liveNoiseRatio = realisticPulse(tick, index, isRefundAmount ? 0.0006 : isRealProfit ? 0.0005 : 0.0004);
    const midnightFloor = 0;
    const next = midnightFloor + base * targetLift * rangeScale * (1 + liveNoiseRatio);

    return {
      ...kpi,
      label,
      value: formatKpiValue(Math.max(0, next), kpi.value),
    };
  });
};

const getPlatformDetails = (kpi: KpiItem, tick: number, range: DateRange, source: EmployeeDataSourceId): PlatformData[] => {
  const baseValue = parseKpiValue(kpi.value) || 100;
  const weights = [0.35, 0.27, 0.23, 0.15];
  const scale = getRangeScale(range);
  const progress = range === "today" ? scale : 1;
  const isRealProfit = kpi.label.includes("真实利润");

  if (isRealProfit) {
    const baseline = realProfitPlatformBaselines[source];
    const baselineTotal = baseline.reduce((sum, item) => sum + item.profit, 0) || 1;
    const liveRatio = baseValue / baselineTotal;

    return baseline.map((item, index) => ({
      platform: item.platform,
      value: formatKpiValue(item.profit * liveRatio, kpi.value),
      orders: Math.round((7200 + baseValue * (0.014 + index * 0.005)) * (0.08 + progress * 0.92)),
      conversion: `${(4.6 + index * 0.42 + realisticPulse(tick, index + 8, 0.08)).toFixed(2)}%`,
      refundRate: item.refundRate,
      traffic: Math.round((39000 + baseValue * (0.06 + index * 0.014)) * (0.1 + progress * 0.9)),
      delta: item.delta,
      netRate: item.netRate,
      deductedCost: `-${formatCompactCurrency(item.deductedCost * liveRatio)}`,
      riskSignal: item.riskSignal,
    }));
  }

  return platformNames.map((platform, index) => {
    const platformValue = baseValue * weights[index] * (1 + realisticPulse(tick, index, 0.006) + index * 0.012);
    return {
      platform,
      value: formatKpiValue(platformValue, kpi.value),
      orders: Math.round((6800 + baseValue * (0.018 + index * 0.006)) * (0.08 + progress * 0.92)),
      conversion: `${(4.2 + index * 0.48 + realisticPulse(tick, index + 8, 0.12)).toFixed(2)}%`,
      refundRate: `${(2.1 + index * 0.31 + realisticPulse(tick, index + 12, 0.08)).toFixed(2)}%`,
      traffic: Math.round((42000 + baseValue * (0.08 + index * 0.018)) * (0.1 + progress * 0.9)),
      delta: `+${(7.8 + index * 1.6 + realisticPulse(tick, index + 16, 0.45)).toFixed(1)}%`,
    };
  });
};

const getHalfHourGrowthData = (kpi: KpiItem, tick: number) => {
  const current = parseKpiValue(kpi.value) || 100;
  const isPercent = kpi.value.includes("%");
  const isRefund = kpi.label.includes("退款");
  const isConversion = kpi.label.includes("转化");
  const isRevenue = kpi.label.includes("成交");
  const isOrder = kpi.label.includes("订单");
  const labels = ["3小时前", "2.5小时前", "2小时前", "1.5小时前", "1小时前", "30分钟前", "当前"];

  return labels.map((time, index) => {
    const wave = Math.sin((index * 0.86 + tick * 0.42) * (isRefund ? 1.24 : isConversion ? 1.08 : 0.9));
    const secondaryWave = Math.cos((index * 1.35 + tick * 0.58) * (isRevenue ? 0.78 : 1.02));
    const noise = stableNoise(index + tick * 1.7, kpi.label.length + 5) - 0.5;
    const base =
      isPercent
        ? isConversion
          ? 0.34
          : 0.18
        : current * (isRevenue ? 0.072 : isOrder ? 0.048 : isRefund ? 0.12 : 0.052);
    const volatility =
      isPercent
        ? isConversion
          ? 0.2
          : 0.12
        : current * (isRevenue ? 0.024 : isOrder ? 0.018 : isRefund ? 0.045 : 0.02);
    const directionBias = kpi.up ? base * 0.82 : isRefund ? base * 1.08 : base * 0.42;
    const rawValue = directionBias + wave * volatility + secondaryWave * volatility * 0.45 + noise * volatility * 0.7;
    const value = isPercent ? rawValue : Math.max(0, rawValue);

    return {
      time,
      value: Number(value.toFixed(isPercent ? 2 : 0)),
    };
  });
};

const formatTrendDeltaValue = (value: number, kpi: KpiItem) => {
  const sign = value >= 0 ? "+" : "-";
  const absoluteValue = Math.abs(value);

  if (kpi.value.includes("%")) {
    return `${sign}${absoluteValue.toFixed(2)}pct`;
  }

  if (kpi.value.includes("¥")) {
    return `${sign}${formatTightCurrency(absoluteValue)}`;
  }

  return `${sign}${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(absoluteValue)}`;
};

const getAiInsight = (kpi: KpiItem, details: PlatformData[]) => {
  const topPlatform = details.reduce<PlatformData | null>((top, item) => {
    if (!top) return item;
    return parseKpiValue(item.value) > parseKpiValue(top.value) ? item : top;
  }, null);
  const fastPlatform = details.reduce<PlatformData | null>((fast, item) => {
    if (!fast) return item;
    return parseKpiValue(item.delta) > parseKpiValue(fast.delta) ? item : fast;
  }, null);

  if (kpi.label.includes("真实利润")) {
    const lossPlatform = details.find((item) => parseKpiValue(item.value) < 0);

    if (lossPlatform) {
      return {
        conclusion: `AI 判断：真实利润口径已识别${lossPlatform.platform}出现倒挂，${topPlatform?.platform ?? "淘宝"}仍是主要利润承接平台。`,
        reason: `${lossPlatform.platform}退款率和售后损耗显著高于其他平台，低价补贴、投放消耗与履约成本叠加后，已经把成交额转化为负利润。`,
        action: `建议立即暂停${lossPlatform.platform}低利 SKU 补贴和新增投流，同时复核抖音低 ROI 计划，把预算迁回淘宝、京东等税后利润稳定渠道。`,
        impact: "预计可先止住亏损平台的利润倒挂，避免成交额增长继续掩盖真实利润下滑。",
      };
    }

    return {
      conclusion: `AI 判断：真实利润主要由${topPlatform?.platform ?? "核心平台"}贡献，${fastPlatform?.platform ?? "增长平台"}利润增速最明显。`,
      reason: "系统已扣除商品成本、投放消耗、平台佣金、税款、履约物流与退款损耗，当前利润增长质量优于成交额表面增速。",
      action: "建议保留高净利平台预算，压缩低毛利 SKU 与高退款计划，优先放大税后利润稳定的商品组合。",
      impact: "预计可帮助老板直接判断卖得多是否真的赚钱，并避免成交额增长掩盖成本侵蚀。",
    };
  }

  return {
    conclusion: `AI 判断：${kpi.label}当前表现由${topPlatform?.platform ?? "核心平台"}贡献最大，${fastPlatform?.platform ?? "增长平台"}增速最明显。`,
    reason: "主要驱动来自主推商品曝光提升和短视频流量承接，平台间增长质量存在差异。",
    action: "建议优先放大高转化平台预算，同时持续观察退款率和库存水位。",
    impact: "预计可帮助运营团队更快定位增长来源与潜在风险。",
  };
};

const stableNoise = (index: number, salt = 0) => {
  const x = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const employeeFocusSequence = [
  "employee-kpi-revenue",
  "employee-kpi-orders",
  "employee-kpi-visitors",
  "employee-kpi-refund",
  "employee-kpi-real-profit",
  "employee-trend",
  "employee-top-products",
  "employee-anomalies",
];

const trend = Array.from({ length: 14 }, (_, index) => ({
  d: `${index + 1}日`,
  v: 60 + Math.round(Math.sin(index / 2) * 20 + stableNoise(index, 3) * 30 + index * 4),
}));

const adRoiTrend = Array.from({ length: 10 }, (_, index) => ({
  day: `${index + 1}日`,
  roi: Number((2.6 + Math.sin(index / 1.8) * 0.38 + stableNoise(index, 12) * 0.32 + index * 0.08).toFixed(2)),
}));

const getAdRoiHourlyTrend = (tick: number) => {
  const hours = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"];

  return hours.map((hour, index) => {
    const wave = Math.sin(index * 0.92 + tick * 0.42) * 0.26;
    const pulse = Math.cos(index * 1.55 + tick * 0.28) * 0.16;
    const lift = index * 0.035 + tick * 0.012;
    const noonDip = index === 4 || index === 5 ? -0.18 : 0;
    const value = 3.45 + wave + pulse + lift + noonDip;

    return {
      hour,
      roi: Number(Math.max(2.75, value).toFixed(2)),
    };
  });
};

const adMetrics: AdMetric[] = [
  {
    id: "ad-spend",
    title: "投放消费",
    subtitle: "今日广告消耗",
    value: "¥ 86,420",
    delta: "+9.6%",
    tone: "warning",
    icon: DollarSign,
    details: [
      { label: "搜索广告", value: "¥ 28,600" },
      { label: "信息流", value: "¥ 34,280" },
      { label: "达人投放", value: "¥ 23,540" },
      { label: "平均点击成本", value: "¥ 1.82" },
    ],
  },
  {
    id: "ad-output",
    title: "投放产出",
    subtitle: "广告成交金额",
    value: "¥ 342,180",
    delta: "+18.4%",
    tone: "success",
    icon: ShoppingBag,
    details: [
      { label: "成交订单", value: "4,286 单" },
      { label: "引导访客", value: "38,920 UV" },
      { label: "加购用户", value: "7,640 人" },
      { label: "成交转化", value: "11.0%" },
    ],
  },
  {
    id: "ad-roi",
    title: "总 ROI",
    subtitle: "投放回报统计",
    value: "3.96",
    delta: "+12.8%",
    tone: "primary",
    icon: Percent,
    details: [
      { label: "最高 ROI 渠道", value: "抖音短视频 4.52" },
      { label: "最低 ROI 渠道", value: "搜索广告 2.84" },
      { label: "建议加预算", value: "高转化素材组" },
      { label: "建议降预算", value: "低点击关键词" },
    ],
  },
];

const getLiveAdMetrics = (tick: number, range: DateRange, source: EmployeeDataSourceId): AdMetric[] => {
  const scale = getRangeScale(range);
  const progress = range === "today" ? scale : 1;
  const isRisk = source === "risk";
  const adSpend = Math.round((isRisk ? 146800 : 86420) * (isRisk ? 1.12 : 1.04) * scale * (1 + realisticPulse(tick, 21, 0.003)));
  const adOutput = Math.round((isRisk ? 282600 : 342180) * (isRisk ? 0.96 : 1.08) * scale * (1 + realisticPulse(tick, 22, 0.0035)));
  const roi = adSpend > 0 ? adOutput / adSpend : 0;
  const spendDelta = (isRisk ? 22.4 : 5.8) + progress * 3.2 + realisticPulse(tick, 23, 0.28);
  const outputDelta = (isRisk ? 3.6 : 8.8) + progress * 6.4 + realisticPulse(tick, 24, 0.34);
  const roiDelta = (isRisk ? -38.6 : 4.2) + progress * (isRisk ? -1.2 : 3.8) + realisticPulse(tick, 25, 0.22);

  return adMetrics.map((metric) => {
    if (metric.id === "ad-spend") {
      return {
        ...metric,
        value: formatCompactCurrency(adSpend),
        delta: `+${spendDelta.toFixed(1)}%`,
        details: [
          { label: "搜索广告", value: formatCompactCurrency(adSpend * 0.31) },
          { label: "信息流", value: formatCompactCurrency(adSpend * (isRisk ? 0.46 : 0.39)) },
          { label: "达人投放", value: formatCompactCurrency(adSpend * (isRisk ? 0.23 : 0.3)) },
          { label: "平均点击成本", value: formatCompactCurrency((isRisk ? 3.42 : 1.82) + tick * 0.02) },
        ],
      };
    }

    if (metric.id === "ad-output") {
      return {
        ...metric,
        value: formatCompactCurrency(adOutput),
        delta: `+${outputDelta.toFixed(1)}%`,
        details: [
          { label: "成交订单", value: `${Math.round(adOutput / 79).toLocaleString()} 单` },
          { label: "引导访客", value: `${Math.round(38920 * (1 + tick * 0.011)).toLocaleString()} UV` },
          { label: "加购用户", value: `${Math.round(7640 * (1 + tick * 0.015)).toLocaleString()} 人` },
          { label: "成交转化", value: `${((isRisk ? 6.9 : 11) + tick * 0.04).toFixed(1)}%` },
        ],
      };
    }

    return {
      ...metric,
      value: roi.toFixed(2),
      delta: `${roiDelta >= 0 ? "+" : ""}${roiDelta.toFixed(1)}%`,
      details: [
        { label: "最高 ROI 渠道", value: isRisk ? `淘宝搜索 ${(2.18 + tick * 0.01).toFixed(2)}` : `抖音短视频 ${(4.52 + tick * 0.03).toFixed(2)}` },
        { label: "最低 ROI 渠道", value: isRisk ? `达人投放 ${(1.16 + tick * 0.01).toFixed(2)}` : `搜索广告 ${(2.84 + tick * 0.01).toFixed(2)}` },
        { label: "建议加预算", value: isRisk ? "暂停新增放量" : "高转化素材组" },
        { label: "建议降预算", value: isRisk ? "高退款素材与低利 SKU" : "低点击关键词" },
      ],
    };
  });
};

const getAdPlatformStats = (metric: AdMetric, tick = 0): AdPlatformStat[] => {
  const spendBase = metric.id === "ad-spend" ? parseKpiValue(metric.value) : 86420 * (1 + tick * 0.009);
  const outputBase = metric.id === "ad-output" ? parseKpiValue(metric.value) : 342180 * (1 + tick * 0.014);
  const totalRoi = metric.id === "ad-roi" ? parseKpiValue(metric.value) : 0;
  const isRiskRoi = metric.id === "ad-roi" && totalRoi > 0 && totalRoi < 3.2;
  const spendWeights = [0.33, 0.25, 0.28, 0.14];
  const outputWeights = [0.29, 0.22, 0.36, 0.13];
  const clickValues = [15820, 11940, 22360, 8460];

  return platformNames.map((platform, index) => {
    const spend = Math.round(spendBase * spendWeights[index] * (1 + Math.sin(tick * 0.45 + index) * 0.018));
    const weightedOutput = Math.round(outputBase * outputWeights[index] * (1 + Math.cos(tick * 0.38 + index) * 0.02));
    const roiMultiplier = isRiskRoi ? [1.14, 0.96, 0.72, 0.58][index] : [1.02, 0.98, 1.16, 0.86][index];
    const roi = metric.id === "ad-roi" ? totalRoi * roiMultiplier : weightedOutput / spend;
    const output = metric.id === "ad-roi" ? Math.round(spend * roi) : weightedOutput;
    const primaryValue =
      metric.id === "ad-spend"
        ? `¥ ${spend.toLocaleString()}`
        : metric.id === "ad-output"
          ? `¥ ${output.toLocaleString()}`
          : roi.toFixed(2);
    const primaryLabel = metric.id === "ad-spend" ? "投放消耗" : metric.id === "ad-output" ? "投放产出" : "平台 ROI";
    const secondaryLabel = metric.id === "ad-spend" ? "点击量" : metric.id === "ad-output" ? "成交订单" : "投产金额";
    const secondaryValue =
      metric.id === "ad-spend"
        ? `${Math.round(clickValues[index] * (1 + tick * 0.008 + index * 0.004)).toLocaleString()} 次`
        : metric.id === "ad-output"
          ? `${Math.round(output / 82).toLocaleString()} 单`
          : `¥ ${output.toLocaleString()}`;

    return {
      platform,
      primaryLabel,
      primaryValue,
      secondaryLabel,
      secondaryValue,
      roi: roi.toFixed(2),
      trend: isRiskRoi ? `-${(18.6 + index * 5.8).toFixed(1)}%` : `+${(8.2 + index * 1.7).toFixed(1)}%`,
    };
  });
};

type TopProfitSku = {
  name: string;
  platform: string;
  gmvRank?: number;
  refundRate30?: string;
  revenue: number;
  productCost: number;
  adCost: number;
  platformFee: number;
  tax: number;
  fulfillment: number;
  refundLoss: number;
  reinspection: number;
  repackaging: number;
  returnFreight: number;
};

const topProfitSkus: TopProfitSku[] = [
  { name: "无线降噪耳机 Pro", platform: "抖音", gmvRank: 1, refundRate30: "2.7%", revenue: 1284.6, productCost: 566.8, adCost: 188.4, platformFee: 72.6, tax: 84.1, fulfillment: 70.2, refundLoss: 58.7, reinspection: 17.2, repackaging: 13.8, returnFreight: 26.4 },
  { name: "智能手表 S9", platform: "淘宝", gmvRank: 2, refundRate30: "3.1%", revenue: 1102.3, productCost: 501.6, adCost: 136.5, platformFee: 61.4, tax: 71.8, fulfillment: 58.2, refundLoss: 47.6, reinspection: 12.9, repackaging: 10.4, returnFreight: 20.1 },
  { name: "便携蓝牙音箱", platform: "京东", gmvRank: 3, refundRate30: "4.8%", revenue: 924.8, productCost: 446.2, adCost: 108.8, platformFee: 52.1, tax: 58.7, fulfillment: 49.4, refundLoss: 42.3, reinspection: 10.8, repackaging: 8.6, returnFreight: 15.4 },
  { name: "人体工学键盘", platform: "淘宝", gmvRank: 5, refundRate30: "3.9%", revenue: 654.9, productCost: 308.5, adCost: 74.2, platformFee: 35.6, tax: 41.5, fulfillment: 36.2, refundLoss: 28.4, reinspection: 8.4, repackaging: 6.7, returnFreight: 12.4 },
  { name: "智能摄像头 Mini", platform: "京东", gmvRank: 6, refundRate30: "6.2%", revenue: 536.5, productCost: 259.8, adCost: 66.4, platformFee: 30.2, tax: 34.9, fulfillment: 31.8, refundLoss: 27.6, reinspection: 7.2, repackaging: 5.9, returnFreight: 10.3 },
  { name: "高速氮化镓充电器", platform: "拼多多", gmvRank: 4, refundRate30: "7.6%", revenue: 812.2, productCost: 475.3, adCost: 92.4, platformFee: 47.8, tax: 52.2, fulfillment: 43.6, refundLoss: 45.7, reinspection: 12.1, repackaging: 9.8, returnFreight: 18.6 },
];

const riskTopProfitSkus: TopProfitSku[] = [
  { name: "高速氮化镓充电器", platform: "拼多多", gmvRank: 1, refundRate30: "40.0%", revenue: 1186.4, productCost: 704.8, adCost: 196.5, platformFee: 78.2, tax: 54.6, fulfillment: 112.4, refundLoss: 164.8, reinspection: 31.2, repackaging: 24.6, returnFreight: 58.3 },
  { name: "智能摄像头 Mini", platform: "京东", gmvRank: 4, refundRate30: "16.2%", revenue: 684.5, productCost: 361.4, adCost: 126.8, platformFee: 41.6, tax: 31.8, fulfillment: 74.2, refundLoss: 91.5, reinspection: 18.4, repackaging: 14.1, returnFreight: 36.2 },
  { name: "便携蓝牙音箱", platform: "抖音", gmvRank: 5, refundRate30: "14.8%", revenue: 762.8, productCost: 389.2, adCost: 184.6, platformFee: 48.1, tax: 35.6, fulfillment: 62.4, refundLoss: 78.7, reinspection: 16.8, repackaging: 12.4, returnFreight: 29.5 },
  { name: "人体工学键盘", platform: "淘宝", gmvRank: 6, refundRate30: "3.9%", revenue: 532.9, productCost: 236.5, adCost: 45.2, platformFee: 24.5, tax: 24.7, fulfillment: 32.8, refundLoss: 17.4, reinspection: 5.4, repackaging: 4.8, returnFreight: 8.6 },
  { name: "智能手表 S9", platform: "淘宝", gmvRank: 3, refundRate30: "3.1%", revenue: 918.3, productCost: 408.2, adCost: 82.7, platformFee: 42.1, tax: 42.8, fulfillment: 55.7, refundLoss: 31.5, reinspection: 8.8, repackaging: 7.2, returnFreight: 14.6 },
  { name: "无线降噪耳机 Pro", platform: "抖音", gmvRank: 2, refundRate30: "2.7%", revenue: 1034.6, productCost: 488.8, adCost: 138.4, platformFee: 56.6, tax: 48.1, fulfillment: 61.2, refundLoss: 39.7, reinspection: 17.2, repackaging: 13.8, returnFreight: 18.4 },
];

const calculateSkuRealProfit = (sku: TopProfitSku) =>
  Number(
    (
      sku.revenue -
      sku.productCost -
      sku.adCost -
      sku.platformFee -
      sku.tax -
      sku.fulfillment -
      sku.refundLoss -
      sku.reinspection -
      sku.repackaging -
      sku.returnFreight
    ).toFixed(1)
  );

type TopProfitRankedSku = TopProfitSku & {
  realProfit: number;
  dayScale: number;
};

const roundWan = (value: number) => Number(value.toFixed(1));
const roundProfitWan = (value: number) => Number(value.toFixed(2));

const scaleRankedSkuToProfit = (item: TopProfitRankedSku, targetProfit: number): TopProfitRankedSku => {
  if (item.realProfit === 0) return item;

  const scale = targetProfit / item.realProfit;
  const scaledSku: TopProfitSku = {
    ...item,
    revenue: roundWan(item.revenue * scale),
    productCost: roundWan(item.productCost * scale),
    adCost: roundWan(item.adCost * scale),
    platformFee: roundWan(item.platformFee * scale),
    tax: roundWan(item.tax * scale),
    fulfillment: roundWan(item.fulfillment * scale),
    refundLoss: roundWan(item.refundLoss * scale),
    reinspection: roundWan(item.reinspection * scale),
    repackaging: roundWan(item.repackaging * scale),
    returnFreight: roundWan(item.returnFreight * scale),
  };

  return {
    ...scaledSku,
    dayScale: item.dayScale * scale,
    realProfit: roundProfitWan(targetProfit),
  };
};

const getDateSeed = (dayKey: string) =>
  dayKey.split("").reduce((sum, char, index) => sum + char.charCodeAt(0) * (index + 3), 0);

const getTopProfitRanking = (dayKey: string, tick: number, totalRealProfitWan: number, source: EmployeeDataSourceId): TopProfitRankedSku[] => {
  const dashboardDate = getDashboardDate(dayKey);
  const dayScale = getDayProgress(dashboardDate);
  const dateSeed = getDateSeed(dayKey);

  const skuSource = source === "risk" ? riskTopProfitSkus : topProfitSkus;
  const rawRanking = skuSource
    .map((sku, index) => {
      const dateBias = ((dateSeed % (index + 7)) - 3) * 0.0035;
      const liveBias = realisticPulse(tick + dateSeed * 0.01, index + 21, 0.012);
      const skuScale = Math.max(0.04, dayScale * (1 + dateBias + liveBias));
      const dailySku: TopProfitSku = {
        ...sku,
        revenue: roundWan(sku.revenue * skuScale),
        productCost: roundWan(sku.productCost * skuScale),
        adCost: roundWan(sku.adCost * skuScale),
        platformFee: roundWan(sku.platformFee * skuScale),
        tax: roundWan(sku.tax * skuScale),
        fulfillment: roundWan(sku.fulfillment * skuScale),
        refundLoss: roundWan(sku.refundLoss * skuScale),
        reinspection: roundWan(sku.reinspection * skuScale),
        repackaging: roundWan(sku.repackaging * skuScale),
        returnFreight: roundWan(sku.returnFreight * skuScale),
      };

      return {
        ...dailySku,
        dayScale: skuScale,
        realProfit: calculateSkuRealProfit(dailySku),
      };
    })
    .sort((a, b) => b.realProfit - a.realProfit);

  if (source === "risk") {
    const profitBase = Math.max(0.8, Math.abs(totalRealProfitWan));
    const positiveTargets = [0.52, 0.38, 0.28].map((ratio) => profitBase * ratio);
    const lossTargets = [0.24, 0.18, 0.13].map((ratio) => -profitBase * ratio);
    const positiveItems = rawRanking.filter((item) => item.realProfit > 0).slice(0, 3);
    const lossItems = rawRanking.filter((item) => item.realProfit < 0).sort((a, b) => a.realProfit - b.realProfit).slice(0, 3);

    return [
      ...positiveItems.map((item, index) => scaleRankedSkuToProfit(item, positiveTargets[index] ?? profitBase * 0.22)),
      ...lossItems.map((item, index) => scaleRankedSkuToProfit(item, lossTargets[index] ?? -profitBase * 0.12)),
    ].sort((a, b) => b.realProfit - a.realProfit);
  }

  const rawTotalProfit = rawRanking.reduce((sum, item) => sum + item.realProfit, 0);
  const targetTopProfit = Math.max(0.8, totalRealProfitWan * 0.82);
  const normalizeScale = rawTotalProfit > 0 ? targetTopProfit / rawTotalProfit : 1;

  return rawRanking
    .map((item) => {
      const normalizedSku: TopProfitSku = {
        ...item,
        revenue: roundWan(item.revenue * normalizeScale),
        productCost: roundWan(item.productCost * normalizeScale),
        adCost: roundWan(item.adCost * normalizeScale),
        platformFee: roundWan(item.platformFee * normalizeScale),
        tax: roundWan(item.tax * normalizeScale),
        fulfillment: roundWan(item.fulfillment * normalizeScale),
        refundLoss: roundWan(item.refundLoss * normalizeScale),
        reinspection: roundWan(item.reinspection * normalizeScale),
        repackaging: roundWan(item.repackaging * normalizeScale),
        returnFreight: roundWan(item.returnFreight * normalizeScale),
      };

      return {
        ...normalizedSku,
        dayScale: item.dayScale * normalizeScale,
        realProfit: calculateSkuRealProfit(normalizedSku),
      };
    })
    .sort((a, b) => b.realProfit - a.realProfit);
};

const anomalies = [
  { title: "退款激增", value: 24, className: "text-destructive" },
  { title: "物流延迟", value: 18, className: "text-warning" },
  { title: "支付失败", value: 9, className: "text-warning" },
  { title: "库存预警", value: 6, className: "text-primary" },
];

const riskAnomalies = [
  { title: "退款激增", value: 87, className: "text-destructive" },
  { title: "低利订单", value: 64, className: "text-destructive" },
  { title: "ROI 失守", value: 31, className: "text-warning" },
  { title: "售后赔付", value: 22, className: "text-warning" },
];

type RefundSkuDetail = {
  rank: number;
  sku: string;
  platform: string;
  gmvRank: number;
  refundCount: number;
  refundRate: string;
  refundRate30: string;
  refundAmount: string;
  reason: string;
  status: "上架中" | "已下架";
  price: number;
};

const refundSkuDetails: RefundSkuDetail[] = [
  { rank: 1, sku: "高速氮化镓充电器", platform: "拼多多", gmvRank: 1, refundCount: 42, refundRate: "40.0%", refundRate30: "40.0%", refundAmount: "48.6 万", reason: "低价活动后规格咨询集中，GMV第一但售后倒挂", status: "上架中", price: 89 },
  { rank: 2, sku: "智能摄像头 Mini", platform: "京东", gmvRank: 4, refundCount: 15, refundRate: "16.2%", refundRate30: "16.2%", refundAmount: "18.4 万", reason: "安装指引不足导致退货", status: "上架中", price: 169 },
  { rank: 3, sku: "便携蓝牙音箱", platform: "京东", gmvRank: 5, refundCount: 12, refundRate: "14.8%", refundRate30: "14.8%", refundAmount: "14.1 万", reason: "音质预期与详情页描述偏差", status: "上架中", price: 199 },
  { rank: 4, sku: "人体工学键盘", platform: "淘宝", gmvRank: 8, refundCount: 3, refundRate: "3.9%", refundRate30: "3.9%", refundAmount: "4.9 万", reason: "键位适配咨询偏多", status: "上架中", price: 259 },
  { rank: 5, sku: "智能手表 S9", platform: "淘宝", gmvRank: 3, refundCount: 2, refundRate: "3.1%", refundRate30: "3.1%", refundAmount: "3.2 万", reason: "会员券叠加后售后咨询增加", status: "上架中", price: 499 },
  { rank: 6, sku: "无线降噪耳机 Pro", platform: "抖音", gmvRank: 2, refundCount: 2, refundRate: "2.7%", refundRate30: "2.7%", refundAmount: "2.6 万", reason: "直播承诺口径需统一", status: "上架中", price: 699 },
];

export const EmployeeDashboard = (motionProps: DashboardMotionProps = {}) => {
  const motion = useDashboardMotion({
    ...motionProps,
    sequence: employeeFocusSequence,
  });
  const isRemotion = typeof motionProps.remotionFrame === "number";
  const dailySession = useMemo(() => getDailySession(), []);
  const [dataSource, setDataSource] = useState<EmployeeDataSourceId>(() => getStoredEmployeeDataSource());
  const sourceKpis = useMemo(() => getSourceKpis(dataSource), [dataSource]);
  const [selectedRange, setSelectedRange] = useState<DateRange>("today");
  const [currentDayKey, setCurrentDayKey] = useState(dailySession.dayKey);
  const [selectedDate, setSelectedDate] = useState(dailySession.dayKey);
  const [liveKpis, setLiveKpis] = useState(() => growKpis(getSourceKpis(getStoredEmployeeDataSource()), dailySession.tick));
  const [dataTick, setDataTick] = useState(dailySession.tick);
  const [selectedKpiIndex, setSelectedKpiIndex] = useState<number | null>(null);
  const [selectedAdMetricId, setSelectedAdMetricId] = useState<string | null>(null);
  const [isProfitQualityOpen, setIsProfitQualityOpen] = useState(false);
  const [isRefundSkuOpen, setIsRefundSkuOpen] = useState(false);
  const [isTopProfitOpen, setIsTopProfitOpen] = useState(false);
  const [roiThresholds, setRoiThresholds] = useState<RoiThresholds>(defaultRoiThresholds);
  const liveAdMetrics = useMemo(() => getLiveAdMetrics(dataTick, selectedRange, dataSource), [dataSource, dataTick, selectedRange]);
  const adRoiHourlyTrend = useMemo(() => getAdRoiHourlyTrend(dataTick), [dataTick]);
  const selectedDayRealProfitWan = useMemo(() => {
    const selectedDayKpis = growKpis(sourceKpis, dataTick, getDashboardDate(selectedDate), "today");
    return parseKpiValue(selectedDayKpis[4].value) / 10000;
  }, [dataTick, selectedDate, sourceKpis]);
  const topProfitRanking = useMemo(
    () => getTopProfitRanking(selectedDate, dataTick, selectedDayRealProfitWan, dataSource),
    [dataSource, dataTick, selectedDate, selectedDayRealProfitWan]
  );
  const bestProfitSkus = useMemo(() => topProfitRanking.slice(0, 3), [topProfitRanking]);
  const lowestProfitSkus = useMemo(() => [...topProfitRanking].sort((a, b) => a.realProfit - b.realProfit).slice(0, 3), [topProfitRanking]);
  const selectedAdMetric = useMemo(
    () => liveAdMetrics.find((metric) => metric.id === selectedAdMetricId) ?? null,
    [liveAdMetrics, selectedAdMetricId]
  );
  const selectedKpi = selectedKpiIndex === null ? null : liveKpis[selectedKpiIndex];
  const selectedKpiDetails = useMemo(
    () => (selectedKpi ? getPlatformDetails(selectedKpi, dataTick, selectedRange, dataSource) : []),
    [dataSource, dataTick, selectedKpi, selectedRange]
  );

  useEffect(() => {
    if (isRemotion) return;

    const refreshDailyData = () => {
      const nextDayKey = getDayKey();
      const activeDate = getDashboardDate(selectedDate);

      if (selectedDate === currentDayKey && nextDayKey !== currentDayKey) {
        setCurrentDayKey(nextDayKey);
        setSelectedDate(nextDayKey);
        setDataTick(0);
        setLiveKpis(growKpis(sourceKpis, 0, new Date(), selectedRange));
        saveDailySession(nextDayKey, 0);
        return;
      }

      setDataTick((currentTick) => {
        const nextTick = (currentTick + 1) % 60;
        setLiveKpis(growKpis(sourceKpis, nextTick, activeDate, selectedRange));
        saveDailySession(nextDayKey, nextTick);
        return nextTick;
      });
    };

    refreshDailyData();
    const timer = window.setInterval(refreshDailyData, 5000);

    return () => window.clearInterval(timer);
  }, [currentDayKey, isRemotion, selectedDate, selectedRange, sourceKpis]);

  useEffect(() => {
    const handleSourceChange = (event: Event) => {
      const nextSource = (event as CustomEvent<EmployeeDataSourceId>).detail;
      const nextKpis = getSourceKpis(nextSource);
      setDataSource(nextSource);
      setSelectedKpiIndex(null);
      setSelectedAdMetricId(null);
      setLiveKpis(growKpis(nextKpis, dataTick, getDashboardDate(selectedDate), selectedRange));
    };

    window.addEventListener(EMPLOYEE_DATA_SOURCE_EVENT, handleSourceChange);
    return () => window.removeEventListener(EMPLOYEE_DATA_SOURCE_EVENT, handleSourceChange);
  }, [dataTick, selectedDate, selectedRange]);

  const sectionProps = {
    activeFocusId: motion.activeFocusId,
    remotionFrame: motionProps.remotionFrame,
    remotionFps: motionProps.remotionFps,
  };
  const applyDateSelection = (nextDate: string) => {
    const normalizedDate = nextDate || getDayKey();
    const nextTick = normalizedDate === getDayKey() ? dataTick : 0;

    setSelectedDate(normalizedDate);
    setDataTick(nextTick);
    setLiveKpis(growKpis(sourceKpis, nextTick, getDashboardDate(normalizedDate), selectedRange));
  };

  return (
    <RemotionStage
      activeFocusId={motion.activeFocusId}
      activeFocusIndex={motion.activeFocusIndex}
      isPresenting={motion.isPresenting}
      motionEnabled={motion.motionEnabled}
    >
      <div className="relative p-5 space-y-4 animate-fade-in dashboard-canvas overflow-hidden">
        <div className="pointer-events-none absolute left-[18%] top-24 h-72 w-[44rem] rounded-full bg-blue-300/10 blur-3xl" />
        <div className="dashboard-idle-grid pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.045]" style={{ backgroundImage: "linear-gradient(90deg, rgba(47,124,255,.18) 1px, transparent 1px), linear-gradient(180deg, rgba(47,124,255,.14) 1px, transparent 1px)", backgroundSize: "48px 48px" }} />
        <div className="dashboard-title-row flex items-end justify-between">
          <div>
            <h1 className="text-[30px] font-bold text-foreground tracking-tight">运营仪表盘</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {selectedDate} · AI 数字员工正在监控 12 项核心指标
            </p>
          </div>
          <div className="dashboard-filter-group flex gap-2">
            {rangeOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  setSelectedRange(option.value);
                  setLiveKpis(growKpis(sourceKpis, dataTick, getDashboardDate(selectedDate), option.value));
                }}
                className={`dashboard-filter-pill px-4 py-2 text-xs rounded-full border transition-all ${
                  selectedRange === option.value
                    ? "idle-active-date is-active bg-gradient-primary text-primary-foreground border-transparent shadow-glow"
                    : "bg-white/70 border-blue-100 text-muted-foreground shadow-soft hover:-translate-y-0.5 hover:text-foreground"
                }`}
              >
                {option.label}
              </button>
            ))}
            <label className="dashboard-date-pill relative flex items-center gap-1.5 rounded-full border border-blue-200/70 bg-white/70 px-3 py-2 text-xs font-medium text-primary shadow-soft transition-all hover:-translate-y-0.5 hover:bg-blue-50/80">
              <CalendarDays className="h-3.5 w-3.5" />
              <input
                type="date"
                value={selectedDate}
                max={getDayKey()}
                className="w-[112px] bg-transparent text-xs font-medium text-primary outline-none [color-scheme:light]"
                onChange={(event) => applyDateSelection(event.currentTarget.value)}
                onInput={(event) => applyDateSelection(event.currentTarget.value)}
                aria-label="选择经营日期"
              />
            </label>
          </div>
        </div>

        <AiDetectionBanner source={dataSource} />

        <div className="space-y-4">
          <div className="core-dashboard-grid grid h-[260px] grid-cols-[1.1fr_0.96fr_0.78fr] gap-5">
            <MotionSection id={employeeFocusSequence[0]} index={1} className="h-full min-h-0" {...sectionProps}>
              <RevenueHeroCard
                kpi={liveKpis[0]}
                ordersKpi={liveKpis[1]}
                refundKpi={liveKpis[3]}
                realProfitKpi={liveKpis[4]}
                source={dataSource}
                active={motion.activeFocusId === employeeFocusSequence[0]}
                onOpen={() => setSelectedKpiIndex(0)}
                remotionFrame={motionProps.remotionFrame}
                fps={motionProps.remotionFps}
              />
            </MotionSection>
            <MotionSection id="employee-sales-pulse" index={2} className="h-full min-h-0" {...sectionProps}>
              <SalesPulseCard revenueKpi={liveKpis[0]} refundKpi={liveKpis[3]} />
            </MotionSection>
            <MotionSection id="employee-profit-quality" index={2} className="h-full min-h-0" {...sectionProps}>
              <ProfitQualityCard revenueKpi={liveKpis[0]} refundKpi={liveKpis[3]} source={dataSource} onOpen={() => setIsProfitQualityOpen(true)} />
            </MotionSection>
          </div>

          <div className="mini-kpi-grid grid grid-cols-4 gap-4">
            {[
              { label: liveKpis[1].label, value: liveKpis[1].value, delta: liveKpis[1].delta, icon: ShoppingBag, tone: "text-primary", hint: dataSource === "risk" ? "订单增长质量偏低" : "订单保持增长" },
              { label: liveKpis[2].label, value: liveKpis[2].value, delta: liveKpis[2].delta, icon: Users, tone: "text-primary", hint: dataSource === "risk" ? "访客转化效率下降" : "访客增长稳定" },
              { label: liveKpis[3].label, value: liveKpis[3].value, delta: liveKpis[3].delta, icon: AlertTriangle, tone: "text-orange-600", hint: dataSource === "risk" ? "退款侵蚀利润" : "退款金额需关注" },
              { label: liveKpis[4].label, value: liveKpis[4].value, delta: liveKpis[4].delta, icon: Percent, tone: dataSource === "risk" ? "text-destructive" : "text-success", hint: dataSource === "risk" ? "真实利润异常偏低" : "利润质量良好" },
            ].map((kpi, index) => {
              const actualIndex = index + 1;
              const Icon = kpi.icon;
              return (
                <MotionSection key={kpi.label} id={employeeFocusSequence[actualIndex]} index={actualIndex + 3} {...sectionProps}>
                  <div
                    className={`ops-mini-kpi glass-card motion-card kpi-card idle-float idle-float-${index + 3} bz-card-hover p-4 relative h-[124px] overflow-hidden ${kpi.label.includes("真实利润") ? "border-primary/30 shadow-glow" : ""}`}
                    onClick={(event: MouseEvent<HTMLDivElement>) => {
                      event.stopPropagation();
                      setSelectedKpiIndex(actualIndex);
                    }}
                  >
                    <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-blue-400 opacity-[0.055] blur-2xl" />
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="live-icon-badge w-8 h-8 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center shadow-soft text-primary">
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className={`status-breath text-xs flex items-center gap-0.5 rounded-full px-2 py-1 font-bold ${index === 2 || (dataSource === "risk" && index === 3) ? "bg-orange-50 text-orange-600" : "bg-success/10 text-success"}`}>
                        {index === 2 || (dataSource === "risk" && index === 3) ? <TrendingDown className="w-3 h-3" /> : <TrendingUp className="w-3 h-3" />}
                        {kpi.delta}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-foreground">{kpi.label}</div>
                    <CountUpText
                      className={`text-[24px] font-bold mt-1 tracking-tight ${kpi.tone}`}
                      value={kpi.value}
                      active={motion.activeFocusId === employeeFocusSequence[actualIndex]}
                      duration={700}
                      remotionFrame={motionProps.remotionFrame}
                      fps={motionProps.remotionFps}
                    />
                    <div className="mt-1.5 flex items-center justify-between gap-3">
                      <span className="text-[11px] text-muted-foreground">{kpi.hint}</span>
                      <svg className="sparkline-idle h-6 w-16 text-primary/55" viewBox="0 0 64 24" aria-hidden="true">
                        <path d="M2 17 C10 12 14 15 21 10 S34 18 42 9 S54 11 62 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                      </svg>
                    </div>
                  </div>
                </MotionSection>
              );
            })}
          </div>
        </div>

        <MotionSection id="employee-trend" index={8} {...sectionProps}>
          <div className="ops-bottom-board glass-card bz-card-hover p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-base font-bold text-foreground">投放数据看板</div>
                <div className="text-[11px] text-muted-foreground">消费、产出与总 ROI 表现</div>
              </div>
              <span className="rounded-full border border-blue-200/70 bg-blue-50/80 px-3 py-1.5 text-[11px] font-bold text-primary shadow-soft">实时投放</span>
            </div>
            <div className="grid grid-cols-[0.78fr_1.22fr] gap-4">
              <div className="grid grid-rows-2 gap-3">
                {liveAdMetrics.slice(0, 2).map((metric) => (
                  <AdMetricCard key={metric.id} metric={metric} onOpen={() => setSelectedAdMetricId(metric.id)} />
                ))}
              </div>
              <AdRoiCard metric={liveAdMetrics[2]} trendData={adRoiHourlyTrend} onOpen={() => setSelectedAdMetricId(liveAdMetrics[2].id)} />
            </div>
          </div>
        </MotionSection>

        <div className="grid grid-cols-2 items-stretch gap-4">
          <MotionSection id="employee-top-products" index={9} className="min-h-[348px]" {...sectionProps}>
            <div
              className="glass-card bz-card-hover h-full cursor-pointer p-4 transition-all hover:-translate-y-0.5 hover:border-primary/30"
              role="button"
              tabIndex={0}
              onClick={() => setIsTopProfitOpen(true)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setIsTopProfitOpen(true);
                }
              }}
            >
              <div className="text-base font-bold text-foreground mb-0.5">SKU 真实利润排行</div>
              <div className="text-[11px] text-muted-foreground mb-2">{selectedDate} 当日口径 · 最高 3 个 / 最低 3 个</div>
              <div className="grid h-[260px] grid-cols-2 gap-2.5">
                <SkuProfitSummaryList title="利润最高 SKU" items={bestProfitSkus} tone="best" />
                <SkuProfitSummaryList title="利润最低 SKU" items={lowestProfitSkus} tone="low" />
              </div>
            </div>
          </MotionSection>

          <MotionSection id="employee-anomalies" index={10} className="min-h-[348px]" {...sectionProps}>
            <div className="glass-card h-full p-5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="text-base font-bold text-foreground">异常订单统计</div>
                  <div className="text-[11px] text-muted-foreground">
                    今日共 {dataSource === "risk" ? 204 : 57} 起 · AI 已自动分类
                  </div>
                </div>
                <AlertTriangle className="w-4 h-4 text-warning" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                {(dataSource === "risk" ? riskAnomalies : anomalies).map((item, index) => (
                  <div
                    key={item.title}
                    className={`motion-card p-3 rounded-xl bg-muted/40 border border-border/60 transition-all ${
                      item.title === "退款激增" ? "cursor-pointer hover:-translate-y-0.5 hover:border-destructive/30 hover:bg-destructive/5" : ""
                    }`}
                    role={item.title === "退款激增" ? "button" : undefined}
                    tabIndex={item.title === "退款激增" ? 0 : undefined}
                    onClick={() => {
                      if (item.title === "退款激增") setIsRefundSkuOpen(true);
                    }}
                    onKeyDown={(event) => {
                      if (item.title !== "退款激增") return;
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        setIsRefundSkuOpen(true);
                      }
                    }}
                    style={{ ["--motion-delay" as string]: `${index * 80}ms` }}
                  >
                    <div className="text-[11px] text-muted-foreground">{item.title}</div>
                    <CountUpText className={`text-2xl font-bold mt-1 ${item.className}`} value={`${item.value}`} active={motion.activeFocusId === "employee-anomalies"} duration={650} />
                  </div>
                ))}
              </div>
              <div className="mt-3 text-[11px] text-muted-foreground p-2.5 rounded-lg bg-accent/40 border border-primary/10">
                建议优先处理“退款激增”，AI 已生成解决方案。
              </div>
            </div>
          </MotionSection>
        </div>

      </div>
      {selectedKpi && (
        <KpiDetailOverlay
          kpi={selectedKpi}
          details={selectedKpiDetails}
          tick={dataTick}
          onClose={() => setSelectedKpiIndex(null)}
        />
      )}
      {selectedAdMetric && (
        <AdMetricDetailOverlay
          metric={selectedAdMetric}
          tick={dataTick}
          roiThresholds={roiThresholds}
          onThresholdChange={(platform, threshold) =>
            setRoiThresholds((current) => ({
              ...current,
              [platform]: threshold,
            }))
          }
          onClose={() => setSelectedAdMetricId(null)}
        />
      )}
      {isProfitQualityOpen && (
        <ProfitQualityDetailOverlay
          revenueKpi={liveKpis[0]}
          refundKpi={liveKpis[3]}
          source={dataSource}
          onClose={() => setIsProfitQualityOpen(false)}
        />
      )}
      {isRefundSkuOpen && <RefundSkuDetailOverlay onClose={() => setIsRefundSkuOpen(false)} />}
      {isTopProfitOpen && (
        <TopProfitDetailOverlay
          ranking={topProfitRanking}
          selectedDate={selectedDate}
          selectedRange={selectedRange}
          onClose={() => setIsTopProfitOpen(false)}
        />
      )}
    </RemotionStage>
  );
};

const RefundSkuDetailOverlay = ({ onClose }: { onClose: () => void }) => {
  const [rows, setRows] = useState(refundSkuDetails);
  const [draftPrices, setDraftPrices] = useState<Record<string, string>>(() =>
    refundSkuDetails.reduce<Record<string, string>>((prices, item) => {
      prices[item.sku] = String(item.price);
      return prices;
    }, {})
  );

  const highRiskCount = rows.filter((item) => item.rank <= 3).length;
  const totalRefundCount = rows.reduce((sum, item) => sum + item.refundCount, 0);
  const toggleStatus = (sku: string) => {
    setRows((current) =>
      current.map((item) =>
        item.sku === sku
          ? {
              ...item,
              status: item.status === "上架中" ? "已下架" : "上架中",
            }
          : item
      )
    );
  };

  const applyPrice = (sku: string) => {
    const parsed = Number(draftPrices[sku]);
    if (!Number.isFinite(parsed) || parsed <= 0) return;

    setRows((current) => current.map((item) => (item.sku === sku ? { ...item, price: Number(parsed.toFixed(2)) } : item)));
  };

  return (
    <div className="kpi-detail-layer" role="dialog" aria-modal="true" aria-label="退款激增 SKU 详情" onClick={onClose}>
      <div className="kpi-detail-backdrop" />
      <div className="kpi-detail-card max-w-[1080px]" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-kpi-4 flex items-center justify-center shadow-glow">
              <AlertTriangle className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <div className="text-xs font-medium text-destructive flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                退款激增处理台
              </div>
              <h2 className="text-2xl font-bold text-foreground mt-1">高退款 SKU 明细</h2>
            </div>
          </div>
          <button
            type="button"
            className="w-9 h-9 rounded-lg border border-border/70 bg-white/80 text-muted-foreground hover:text-foreground hover:border-primary/30 transition-colors flex items-center justify-center"
            aria-label="关闭退款详情"
            onClick={onClose}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-4">
            <div className="text-[11px] text-muted-foreground">退款激增订单</div>
            <div className="mt-1 text-3xl font-bold text-destructive">{totalRefundCount}</div>
          </div>
          <div className="rounded-2xl border border-warning/20 bg-warning/10 p-4">
            <div className="text-[11px] text-muted-foreground">前三名预警 SKU</div>
            <div className="mt-1 text-3xl font-bold text-warning">{highRiskCount}</div>
          </div>
          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
            <div className="text-[11px] text-muted-foreground">可执行动作</div>
            <div className="mt-1 text-lg font-bold text-primary">上下架 / 改价</div>
          </div>
        </div>

        <div className="mt-5 overflow-hidden rounded-2xl border border-border/70 bg-white/85 shadow-soft">
          <div className="grid grid-cols-[48px_1.28fr_0.58fr_0.5fr_0.48fr_0.62fr_0.64fr_1.02fr_0.76fr_1.08fr] items-center gap-3 bg-muted/50 px-4 py-3 text-[11px] font-semibold text-muted-foreground">
            <div>排名</div>
            <div>SKU</div>
            <div>来源平台</div>
            <div>GMV</div>
            <div>退款数</div>
            <div>退款率</div>
            <div>30天退款率</div>
            <div>退款金额</div>
            <div>主要原因</div>
            <div>状态</div>
            <div>操作</div>
          </div>
          <div className="divide-y divide-border/60">
            {rows.map((item) => {
              const isHighRisk = item.rank <= 3;
              return (
                <div
                  key={item.sku}
                  className={`grid grid-cols-[48px_1.28fr_0.58fr_0.5fr_0.48fr_0.62fr_0.64fr_1.02fr_0.76fr_1.08fr] items-center gap-3 px-4 py-3 text-xs ${
                    isHighRisk ? "bg-destructive/5" : "bg-white/60"
                  }`}
                >
                  <div>
                    <span className={`inline-flex h-7 w-7 items-center justify-center rounded-lg font-bold ${isHighRisk ? "bg-destructive text-white" : "bg-muted text-muted-foreground"}`}>
                      {item.rank}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <div className={`truncate font-bold ${isHighRisk ? "text-destructive" : "text-foreground"}`}>{item.sku}</div>
                    {isHighRisk && <div className="mt-0.5 text-[10px] font-semibold text-destructive">红色预警</div>}
                  </div>
                  <div className="font-semibold text-foreground">{item.platform}</div>
                  <div className={`font-bold ${item.gmvRank === 1 ? "text-orange-600" : "text-foreground"}`}>第{item.gmvRank}</div>
                  <div className="font-bold text-destructive">{item.refundCount}</div>
                  <div className={isHighRisk ? "font-bold text-destructive" : "font-semibold text-warning"}>{item.refundRate}</div>
                  <div className={item.refundRate30 === "40.0%" ? "font-black text-destructive" : "font-semibold text-warning"}>{item.refundRate30}</div>
                  <div className="font-semibold text-foreground">{item.refundAmount}</div>
                  <div className="leading-relaxed text-muted-foreground">{item.reason}</div>
                  <div>
                    <span className={`rounded-md px-2 py-1 text-[11px] font-semibold ${item.status === "上架中" ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"}`}>
                      {item.status}
                    </span>
                  </div>
                  <div className="flex min-w-0 items-center gap-2">
                    <button
                      type="button"
                      className={`h-8 shrink-0 rounded-lg px-2.5 text-[11px] font-semibold transition ${
                        item.status === "上架中" ? "bg-destructive/10 text-destructive hover:bg-destructive/15" : "bg-success/10 text-success hover:bg-success/15"
                      }`}
                      onClick={() => toggleStatus(item.sku)}
                    >
                      {item.status === "上架中" ? "下架" : "上架"}
                    </button>
                    <div className="flex min-w-0 flex-1 items-center rounded-lg border border-border/70 bg-white">
                      <span className="pl-2 text-[11px] text-muted-foreground">¥</span>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={draftPrices[item.sku] ?? String(item.price)}
                        className="h-8 min-w-0 flex-1 bg-transparent px-1 text-xs font-semibold text-foreground outline-none"
                        aria-label={`${item.sku} 改价`}
                        onChange={(event) =>
                          setDraftPrices((current) => ({
                            ...current,
                            [item.sku]: event.target.value,
                          }))
                        }
                        onKeyDown={(event) => {
                          if (event.key === "Enter") applyPrice(item.sku);
                        }}
                      />
                    </div>
                    <button
                      type="button"
                      className="h-8 shrink-0 rounded-lg bg-primary px-2.5 text-[11px] font-semibold text-primary-foreground transition hover:bg-primary/90"
                      onClick={() => applyPrice(item.sku)}
                    >
                      改价
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-primary/20 bg-gradient-to-r from-primary/10 via-white/80 to-sky-50/90 p-4 text-xs leading-relaxed text-foreground">
          AI 建议：前三名 SKU 已进入红色预警，优先下架低价活动位并同步客服话术；改价后继续观察退款率是否在 2 个数据周期内回落。
        </div>
      </div>
    </div>
  );
};

const topProfitCostItems: { key: keyof TopProfitSku; label: string }[] = [
  { key: "productCost", label: "商品成本" },
  { key: "adCost", label: "投放消耗" },
  { key: "platformFee", label: "平台佣金" },
  { key: "tax", label: "税款扣除" },
  { key: "fulfillment", label: "履约物流" },
  { key: "refundLoss", label: "退款损耗" },
  { key: "reinspection", label: "重新质检" },
  { key: "repackaging", label: "重新包装" },
  { key: "returnFreight", label: "退货运费" },
];

const formatProfitYuan = (valueWan: number, salt = 0) => {
  const sign = valueWan < 0 ? "-" : "";
  const base = Math.round(Math.abs(valueWan) * 10000);
  const offset = base > 0 ? ((salt * 137 + 83) % 89) : 0;
  return `${sign}${new Intl.NumberFormat("en-US").format(base + offset)}`;
};

const fallbackGmvRank = (item: TopProfitRankedSku, index: number) => item.gmvRank ?? Math.max(1, index + 1);
const fallbackRefundRate30 = (item: TopProfitRankedSku, index: number) =>
  item.refundRate30 ?? `${(2.8 + index * 1.7 + (item.realProfit < 0 ? 7.6 : 0)).toFixed(1)}%`;

const SkuProfitSummaryList = ({
  title,
  items,
  tone,
}: {
  title: string;
  items: TopProfitRankedSku[];
  tone: "best" | "low";
}) => (
  <div className={`min-h-0 rounded-2xl border p-2.5 ${tone === "best" ? "border-emerald-100 bg-emerald-50/45" : "border-orange-100 bg-orange-50/45"}`}>
    <div className={`text-[11px] font-bold leading-none ${tone === "best" ? "text-emerald-700" : "text-orange-700"}`}>{title}</div>
    <div className="mt-2 grid min-h-0 grid-rows-3 gap-2.5">
      {items.map((item, index) => {
        const isLoss = item.realProfit < 0;

        return (
          <div key={`${title}-${item.name}`} className="min-h-0 rounded-xl border border-white/80 bg-white/82 px-3.5 py-3 shadow-soft">
            <div className="flex h-full items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="line-clamp-2 text-[12px] font-black leading-[1.25] text-foreground">{index + 1}. {item.name}</div>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  <span className="inline-flex rounded-md bg-white/70 px-1.5 py-0.5 text-[10px] font-bold leading-none text-muted-foreground">{item.platform}</span>
                  <span className="inline-flex rounded-md bg-orange-100 px-1.5 py-0.5 text-[10px] font-bold leading-none text-orange-700">GMV第{fallbackGmvRank(item, index)}</span>
                  <span className="inline-flex rounded-md bg-red-50 px-1.5 py-0.5 text-[10px] font-bold leading-none text-red-600">30天退款{fallbackRefundRate30(item, index)}</span>
                </div>
              </div>
              <div className={`shrink-0 text-right text-[17px] font-black leading-none tracking-tight ${isLoss ? "text-orange-600" : "text-emerald-600"}`}>
                {formatProfitYuan(item.realProfit, index)}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

const TopProfitDetailOverlay = ({
  ranking,
  selectedDate,
  selectedRange,
  onClose,
}: {
  ranking: TopProfitRankedSku[];
  selectedDate: string;
  selectedRange: DateRange;
  onClose: () => void;
}) => {
  const totalProfit = ranking.reduce((sum, item) => sum + item.realProfit, 0);
  const topSku = ranking[0];
  const lossSkuCount = ranking.filter((item) => item.realProfit < 0).length;
  const rangeText = selectedRange === "today" ? "今日" : selectedRange === "7d" ? "近 7 天" : "近 30 天";
  const topThree = ranking.slice(0, 3);
  const bottomThree = [...ranking].sort((a, b) => a.realProfit - b.realProfit).slice(0, 3);

  return (
    <div className="kpi-detail-layer" role="dialog" aria-modal="true" aria-label="SKU 真实利润排行详情" onClick={onClose}>
      <div className="kpi-detail-backdrop" />
      <div className="kpi-detail-card max-w-[1120px]" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-kpi-1 flex items-center justify-center shadow-glow">
              <Percent className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <div className="text-xs font-medium text-primary flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                SKU 真实利润核算 · {selectedDate} 当日口径
              </div>
              <h2 className="text-2xl font-bold text-foreground mt-1">SKU 真实利润排行</h2>
            </div>
          </div>
          <button
            type="button"
            className="w-9 h-9 rounded-lg border border-border/70 bg-white/80 text-muted-foreground hover:text-foreground hover:border-primary/30 transition-colors flex items-center justify-center"
            aria-label="关闭 SKU 真实利润详情"
            onClick={onClose}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
            <div className="text-[11px] text-muted-foreground">{selectedDate} SKU 真实利润净额</div>
            <div className={`mt-1 text-3xl font-bold ${totalProfit < 0 ? "text-orange-600" : "text-primary"}`}>{formatProfitYuan(totalProfit, 21)}</div>
          </div>
          <div className="rounded-2xl border border-success/20 bg-success/10 p-4">
            <div className="text-[11px] text-muted-foreground">利润第一 SKU</div>
            <div className="mt-1 truncate text-lg font-bold text-success">{topSku?.name}</div>
          </div>
          <div className="rounded-2xl border border-warning/20 bg-warning/10 p-4">
            <div className="text-[11px] text-muted-foreground">亏损 SKU</div>
            <div className="mt-1 text-lg font-bold text-warning">{lossSkuCount} 个 · 标红优先处理</div>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-primary/20 bg-gradient-to-r from-primary/10 via-white/85 to-sky-50/90 p-4">
          <div className="text-sm font-semibold text-foreground">真实利润计算公式</div>
          <div className="mt-2 text-xs leading-relaxed text-muted-foreground">
            真实利润 = 商品收入 - 商品成本 - 投放消耗 - 平台佣金 - 税款扣除 - 履约物流 - 退款损耗 - 重新质检 - 重新包装 - 退货运费
          </div>
          <div className="mt-2 text-[11px] font-semibold text-primary">
            当前数据跟随主页日期选择：{selectedDate}；即使主页切到{rangeText}，该详情仍使用所选日期当天统计口径。
          </div>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <ProfitRankColumn title="正排行前三" subtitle="真实净利润最高，适合继续承接预算" items={topThree} tone="positive" />
          <ProfitRankColumn title="倒数前三" subtitle="亏损或利润最低，红色优先处理" items={bottomThree} tone="negative" />
        </div>

        <div className="mt-4 rounded-2xl border border-success/20 bg-success/10 p-4 text-xs leading-relaxed text-foreground">
          AI 判断：该榜单不再按销量排序，而是按扣除成本后的真实利润排序，适合用来决定预算倾斜、补货优先级和高退款 SKU 的风险处理顺序。
        </div>
      </div>
    </div>
  );
};

const ProfitRankColumn = ({
  title,
  subtitle,
  items,
  tone,
}: {
  title: string;
  subtitle: string;
  items: TopProfitRankedSku[];
  tone: "positive" | "negative";
}) => {
  const isNegative = tone === "negative";

  return (
    <section className={`rounded-2xl border p-4 shadow-soft ${isNegative ? "border-red-200 bg-red-50/75" : "border-emerald-200 bg-emerald-50/70"}`}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className={`text-base font-black ${isNegative ? "text-red-700" : "text-emerald-700"}`}>{title}</div>
          <div className="mt-0.5 text-[11px] font-medium text-muted-foreground">{subtitle}</div>
        </div>
        <span className={`rounded-full px-3 py-1 text-[11px] font-black ${isNegative ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"}`}>
          TOP 3
        </span>
      </div>

      <div className="mt-3 space-y-3">
        {items.map((item, index) => {
          const isLoss = item.realProfit < 0;
          const profitTone = isNegative || isLoss ? "text-red-700" : "text-emerald-700";
          const gmvRank = fallbackGmvRank(item, index);
          const refundRate30 = fallbackRefundRate30(item, index);

          return (
            <div key={`${title}-${item.name}`} className={`rounded-2xl border bg-white/88 p-4 ${isNegative ? "border-red-100" : "border-emerald-100"}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 gap-3">
                  <span className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm font-black text-white ${isNegative ? "bg-red-500" : "bg-emerald-500"}`}>
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-black text-foreground">{item.name}</div>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      <span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600">{item.platform}</span>
                      <span className={`rounded-md px-2 py-1 text-[10px] font-bold ${gmvRank === 1 ? "bg-orange-100 text-orange-700" : "bg-blue-50 text-blue-700"}`}>
                        GMV第{gmvRank}
                      </span>
                      <span className={`rounded-md px-2 py-1 text-[10px] font-bold ${refundRate30 === "40.0%" ? "bg-red-100 text-red-700" : "bg-amber-50 text-amber-700"}`}>
                        30天退款 {refundRate30}
                      </span>
                    </div>
                  </div>
                </div>
                {gmvRank === 1 && isNegative && (
                  <span className="shrink-0 rounded-full bg-red-600 px-2.5 py-1 text-[10px] font-black text-white">GMV第1亏品</span>
                )}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 px-3 py-2">
                  <div className="text-[10px] font-bold text-muted-foreground">收入</div>
                  <div className="mt-0.5 text-lg font-black text-primary">{formatProfitYuan(item.revenue, index + 31)}</div>
                </div>
                <div className={`rounded-xl px-3 py-2 ${isNegative || isLoss ? "bg-red-50" : "bg-emerald-50"}`}>
                  <div className="text-[10px] font-bold text-muted-foreground">真实利润</div>
                  <div className={`mt-0.5 text-lg font-black ${profitTone}`}>{formatProfitYuan(item.realProfit, index + 47)}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

const AiDetectionBanner = ({ source }: { source: EmployeeDataSourceId }) => {
  const isRisk = source === "risk";
  const statusCards = isRisk
    ? [
        ["核心问题", "真实利润 -61.8%", "text-destructive", "border-red-200 bg-red-50"],
        ["风险点", "退款与投放双高", "text-orange-600", "border-orange-200 bg-orange-50"],
        ["下一步", "生成止损建议", "text-primary", "border-primary/20 bg-primary/10"],
      ]
    : [
        ["机会点", "抖音 +15.2%", "text-success", "border-success/20 bg-success/10"],
        ["风险点", "退款率上升", "text-orange-600", "border-orange-200 bg-orange-50"],
        ["下一步", "生成处理建议", "text-primary", "border-primary/20 bg-primary/10"],
      ];

  return (
  <div className={`ai-insight-idle idle-float idle-float-1 glass-card bz-card-hover relative overflow-hidden p-6 shadow-[0_18px_48px_rgba(31,94,180,0.10)] ${isRisk ? "border-orange-300/40 bg-gradient-to-r from-orange-50/72 via-white/86 to-red-50/42" : "border-primary/20 bg-gradient-to-r from-blue-50/78 via-white/88 to-sky-100/56"}`}>
    <div className={`absolute inset-y-0 left-0 w-1.5 ${isRisk ? "bg-gradient-to-b from-orange-500 to-red-500" : "bg-gradient-primary"}`} />
    <div className={`absolute -right-12 -top-20 h-52 w-52 rounded-full blur-3xl ${isRisk ? "bg-orange-400/18" : "bg-primary/16"}`} />
    <div className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/55 to-transparent opacity-70 animate-[agent-data-drift_12s_linear_infinite]" />
    <div className="relative space-y-4">
      <div className="flex items-center justify-between gap-6">
        <div className="flex min-w-0 items-center gap-4">
        <div className="grid h-16 w-16 shrink-0 place-items-center">
          <img src="/logo-transparent.png" alt="八爪鱼 AI" className="h-14 w-14 object-contain" />
        </div>
        <div className="min-w-0">
          <div className="ai-chip-live inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            AI 智能洞察中心
          </div>
          <div className="mt-2 text-[19px] font-bold tracking-tight text-slate-950">
            {isRisk ? "AI 自动发现：成交额增长掩盖真实利润大幅下滑" : "AI 自动发现：抖音渠道增长很快，但退款率同步抬升"}
          </div>
          <div className="mt-1 text-[12px] text-slate-600">
            {isRisk ? "已扫描出高退款 SKU、低 ROI 投放和售后赔付叠加侵蚀，建议立即进入利润止损流程。" : "已定位 3 个高关注商品、2 个异常订单类型，建议优先检查短视频成交链路。"}
          </div>
        </div>
      </div>
        <button type="button" className="ai-insight-action shrink-0 rounded-full bg-gradient-to-r from-blue-600 to-sky-500 px-5 py-2.5 text-sm font-bold text-white shadow-[0_16px_34px_-20px_rgba(37,99,235,0.86)] transition hover:-translate-y-0.5">
          查看详情 →
        </button>
      </div>
      <div className="ml-20 hidden items-center gap-4 xl:flex">
        <div className="grid w-full max-w-[720px] grid-cols-[1fr_18px_1fr_18px_1fr] items-center">
          {statusCards.map((item, index) => (
            <div key={item[0]} className="contents">
              <div className={`ai-status-card ${index === 0 ? "ai-status-opportunity" : index === 1 ? "ai-status-risk" : "ai-status-next"} rounded-2xl border px-4 py-2.5 ${item[3]}`}>
                <div className="text-[10px] font-medium text-slate-500">{item[0]}</div>
                <div className={`mt-1 text-sm font-bold ${item[2]}`}>{item[1]}</div>
              </div>
              {index < 2 && <div key={`${item[0]}-line`} className="h-px bg-gradient-to-r from-blue-300/30 via-blue-400/70 to-blue-300/30" />}
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
)};

const adToneClassName = {
  primary: "border-blue-200/70 text-primary",
  success: "border-cyan-200/70 text-cyan-600",
  warning: "border-orange-200/70 text-orange-600",
};

const AdMetricCard = ({ metric, onOpen }: { metric: AdMetric; onOpen: () => void }) => {
  const Icon = metric.icon;

  return (
    <button
      type="button"
      className={`motion-card bz-card-hover rounded-[22px] border bg-white/70 p-4 text-left shadow-soft backdrop-blur-xl transition-all ${adToneClassName[metric.tone]}`}
      onClick={onOpen}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-blue-100/80 bg-blue-50/80 shadow-soft">
          <Icon className="w-4 h-4" />
        </div>
        <span className="rounded-full border border-blue-100/80 bg-white/76 px-2 py-1 text-[11px] font-bold">{metric.delta}</span>
      </div>
      <div className="mt-4 text-xs text-muted-foreground">{metric.subtitle}</div>
      <div className="mt-1 text-[26px] font-bold tracking-tight text-[#10244a]">{metric.value}</div>
      <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
        <span>{metric.title}</span>
        <span className="font-semibold text-primary">查看详情</span>
      </div>
    </button>
  );
};

const SalesPulseCard = ({ revenueKpi, refundKpi }: { revenueKpi: KpiItem; refundKpi: KpiItem }) => {
  const revenueValue = parseKpiValue(revenueKpi.value);
  const refundValue = parseKpiValue(refundKpi.value);
  const fulfilledRevenue = revenueValue - refundValue;
  const trendData = useMemo(
    () =>
      Array.from({ length: 9 }, (_, index) => {
        const lift = 0.68 + index * 0.045;
        const wave = Math.sin(index * 1.16) * 0.05;
        return {
          time: `${10 + index}:00`,
          value: Math.round(revenueValue * (lift + wave)),
        };
      }),
    [revenueValue],
  );

  return (
    <div className="sales-pulse-card idle-float idle-float-3 glass-card motion-card bz-card-hover relative h-full min-h-0 overflow-hidden p-5">
      <div className="absolute -right-12 top-4 h-40 w-40 rounded-full bg-blue-300/12 blur-3xl" />
      <div className="relative flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-base font-bold text-foreground">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-500 shadow-[0_0_0_5px_rgba(37,99,235,0.10)]" />
            实时成交曲线
          </div>
          <div className="mt-1 text-[12px] text-muted-foreground">成交与退款同步测算</div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="live-badge rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-primary">实时更新</span>
          <span className="rounded-full border border-blue-100 bg-white/70 px-2.5 py-1 text-[11px] font-bold text-slate-600">按日</span>
        </div>
      </div>
      <div className="live-chart-field relative mt-3 h-[118px] rounded-2xl border border-blue-100/70 bg-white/45 p-2.5">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={trendData} margin={{ top: 8, right: 10, left: -18, bottom: 0 }}>
            <defs>
              <linearGradient id="salesPulseTrend" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.26} />
                <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(47,124,255,0.09)" vertical={false} />
            <XAxis dataKey="time" hide />
            <YAxis hide domain={["dataMin", "dataMax"]} />
            <Tooltip labelFormatter={(label) => `当前时段 ${label}`} formatter={(value: number) => [formatCompactCurrency(Number(value)), "成交额"]} contentStyle={{ borderRadius: 14, border: "1px solid rgba(79,140,255,0.16)", boxShadow: "0 14px 34px rgba(31,94,180,0.12)", fontSize: 12 }} />
            <Area type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={3} fill="url(#salesPulseTrend)" dot={false} activeDot={{ r: 4 }} isAnimationActive={false} />
            <Line type="monotone" dataKey="value" stroke="transparent" dot={(props) => {
              const { cx, cy, index } = props as { cx?: number; cy?: number; index?: number };
              if (index !== trendData.length - 1 || cx === undefined || cy === undefined) return <g />;
              return (
                <g>
                  <circle cx={cx} cy={cy} r={8} fill="rgba(47,124,255,0.16)" />
                  <circle cx={cx} cy={cy} r={4} fill="hsl(var(--primary))" />
                </g>
              );
            }} isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="relative mt-3 grid grid-cols-2 gap-2.5">
        {[
          ["已履约成交", formatCompactCurrency(fulfilledRevenue), "text-success"],
          ["扣退款", `-${formatCompactCurrency(refundValue)}`, "text-orange-600"],
        ].map(([label, value, tone]) => (
          <div key={label} className="micro-refresh-card rounded-2xl border border-blue-100/70 bg-white/78 px-3 py-2 shadow-soft">
            <div className="text-[10px] text-muted-foreground">{label}</div>
            <div className={`mt-1 truncate text-sm font-bold ${tone}`}>{value}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

const RevenueHeroCard = ({
  kpi,
  ordersKpi,
  refundKpi,
  realProfitKpi,
  source,
  active,
  onOpen,
  remotionFrame,
  fps,
}: {
  kpi: KpiItem;
  ordersKpi: KpiItem;
  refundKpi: KpiItem;
  realProfitKpi: KpiItem;
  source: EmployeeDataSourceId;
  active: boolean;
  onOpen: () => void;
  remotionFrame?: number;
  fps?: number;
}) => {
  const Icon = kpi.icon;
  const refundValue = parseKpiValue(refundKpi.value);
  const revenueValue = parseKpiValue(kpi.value);
  const realProfitValue = parseKpiValue(realProfitKpi.value);
  const refundRatio = revenueValue > 0 ? (refundValue / revenueValue) * 100 : 3.26;
  const isRisk = source === "risk";
  const highlights = [
    { label: "扣税后利润", value: formatCompactCurrency(realProfitValue), tone: isRisk ? "text-destructive" : "text-success" },
    { label: "客单价", value: "¥ 160", tone: "text-foreground" },
    { label: "主力平台", value: isRisk ? "拼多多 38.4%" : "抖音 35.8%", tone: "text-primary" },
    { label: "退款占比", value: `${refundRatio.toFixed(2)}%`, tone: "text-warning" },
  ];

  return (
    <button
      type="button"
      className="revenue-hero-card revenue-hero-blue idle-float idle-float-2 glass-card motion-card kpi-card bz-card-hover relative h-full min-h-0 w-full overflow-hidden border-primary/24 p-5 text-left transition-all hover:shadow-glow"
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        event.stopPropagation();
        onOpen();
      }}
    >
      <div className="absolute inset-0 opacity-[0.28]" style={{ backgroundImage: "linear-gradient(90deg, hsl(var(--primary) / 0.08) 1px, transparent 1px), linear-gradient(180deg, hsl(var(--primary) / 0.06) 1px, transparent 1px)", backgroundSize: "34px 34px" }} />
      <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-primary/10 blur-3xl" />
      <div className="relative flex h-full min-h-0 flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className={`live-icon-badge flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${kpi.grad} shadow-glow`}>
                <Icon className="h-5 w-5 text-primary-foreground" />
              </div>
              <div className="min-w-0">
                <div className="text-[15px] font-bold text-primary">经营主指标</div>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-[17px] font-bold text-foreground">今日成交额</span>
                  <span className={`growth-badge-live flex items-center gap-0.5 text-xs font-semibold ${isRisk ? "text-orange-600" : "text-success"}`}>
                    <TrendingUp className="h-3 w-3" />
                    {kpi.delta}
                  </span>
                </div>
              </div>
            </div>
            <span className={`shrink-0 rounded-lg px-2 py-1 text-[11px] font-semibold ${isRisk ? "bg-orange-50 text-orange-600" : "bg-success/10 text-success"}`}>
              {isRisk ? "AI 已预警" : "AI 已核算"}
            </span>
          </div>
          <CountUpText
            className="metric-shimmer mt-2 block text-[42px] font-bold tracking-tight text-[#10244a]"
            value={kpi.value}
            active={active}
            duration={760}
            remotionFrame={remotionFrame}
            fps={fps}
          />
          <div className="mt-2 max-w-[420px] text-[13px] leading-relaxed text-slate-600">
            {isRisk ? "成交表面仍在放量，但税后利润被退款、投放和履约成本快速吞噬。" : "成交继续放量，系统同步核算税后利润、退款压力和平台贡献。"}
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          {highlights.map((item) => (
            <div key={item.label} className="metric-mini-card rounded-2xl border border-white/24 bg-white/16 px-3 py-2 shadow-soft">
              <div className="text-[10px] font-medium text-muted-foreground">{item.label}</div>
              <div className={`mt-1 text-base font-bold ${item.tone}`}>{item.value}</div>
            </div>
          ))}
        </div>
      </div>
    </button>
  );
};

const ProfitQualityCard = ({
  revenueKpi,
  refundKpi,
  source,
  onOpen,
}: {
  revenueKpi: KpiItem;
  refundKpi: KpiItem;
  source: EmployeeDataSourceId;
  onOpen: () => void;
}) => {
  const revenueValue = parseKpiValue(revenueKpi.value);
  const refundValue = parseKpiValue(refundKpi.value);
  const isRisk = source === "risk";
  const netRate = isRisk ? 3.5 : 13.6;
  const refundErosion = revenueValue > 0 ? (refundValue / revenueValue) * 100 : 0;
  const adCostRatio = isRisk ? 12.6 : 6.8;
  const score = Math.max(isRisk ? 28 : 68, Math.min(96, Math.round(92 - refundErosion * 2.3 - adCostRatio * 0.45 + netRate * 0.32)));
  const scoreAngle = score * 3.6;

  return (
    <button
      type="button"
      className="profit-quality-card idle-float idle-float-4 glass-card motion-card kpi-card bz-card-hover relative h-full min-h-0 w-full overflow-hidden p-5 text-left border-primary/20 hover:shadow-glow transition-all"
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        event.stopPropagation();
        onOpen();
      }}
    >
      <div className="absolute -right-12 -top-14 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-bold text-foreground">利润质量评分</div>
          <div className="mt-1 text-[12px] text-muted-foreground">成交增长是否健康</div>
        </div>
        <span className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${isRisk ? "border-orange-200 bg-orange-50 text-orange-600" : "border-success/20 bg-success/10 text-success"}`}>
          {isRisk ? "高风险" : "健康"}
        </span>
      </div>

      <div className="relative mt-3 flex items-center gap-4">
        <div
          className="profit-gauge-idle grid h-20 w-20 shrink-0 place-items-center rounded-full border border-blue-100/80 shadow-[inset_0_0_22px_rgba(255,255,255,0.82),0_14px_34px_-26px_rgba(37,99,235,0.82)]"
          style={{
            background: isRisk
              ? `conic-gradient(from 218deg, #ef4444 0deg, #f97316 ${scoreAngle}deg, rgba(255,237,213,0.86) ${scoreAngle}deg 360deg)`
              : `conic-gradient(from 218deg, #2563eb 0deg, #2f7cff ${scoreAngle * 0.55}deg, #5ecbff ${scoreAngle}deg, rgba(219,234,254,0.86) ${scoreAngle}deg 360deg)`,
          }}
        >
          <div className="grid h-[62px] w-[62px] place-items-center rounded-full border border-white/90 bg-white/96 shadow-[inset_0_0_18px_rgba(47,124,255,0.06)]">
            <div className="text-center">
              <div className="text-2xl font-bold leading-none tracking-tight text-[#10244a]">{score}</div>
              <div className="text-[10px] text-muted-foreground">/ 100</div>
            </div>
          </div>
        </div>
        <div className="min-w-0 flex-1 space-y-1.5">
          {[
            { label: "净利率", value: `${netRate.toFixed(1)}%`, tone: isRisk ? "text-destructive" : "text-success" },
            { label: "退款侵蚀", value: `${refundErosion.toFixed(2)}%`, tone: "text-warning" },
            { label: "投放消耗占比", value: `${adCostRatio.toFixed(1)}%`, tone: isRisk ? "text-orange-600" : "text-primary" },
          ].map((item) => (
            <div key={item.label} className="profit-score-row rounded-2xl border border-blue-100/80 bg-white/62 px-3 py-2 shadow-soft">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[10px] text-muted-foreground">{item.label}</span>
                <span className={`text-sm font-bold ${item.tone}`}>{item.value}</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-blue-50">
                <div className="profit-progress-line h-full rounded-full bg-gradient-primary" style={{ width: item.label === "净利率" ? "76%" : item.label === "退款侵蚀" ? "32%" : "48%" }} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="ai-judgement-idle relative mt-3 rounded-2xl border border-primary/10 bg-primary/5 px-3 py-2 text-[12px] font-semibold leading-snug text-slate-700">
        <Sparkles className="mr-1 inline h-3 w-3 text-primary" />
        {isRisk ? "AI 判断：真实利润异常偏低，应暂停低 ROI 放量并优先处理高退款 SKU。" : "AI 判断：可继续放量，但需控制拼多多退款与低 ROI 计划。"}
      </div>
    </button>
  );
};

const getProfitQualityStats = (revenueKpi: KpiItem, refundKpi: KpiItem, source: EmployeeDataSourceId) => {
  const isRisk = source === "risk";
  const revenueValue = parseKpiValue(revenueKpi.value);
  const refundValue = parseKpiValue(refundKpi.value);
  const grossProfit = revenueValue * (isRisk ? 0.286 : 0.318);
  const adCost = revenueValue * (isRisk ? 0.126 : 0.068);
  const platformFee = revenueValue * (isRisk ? 0.052 : 0.043);
  const taxPayment = revenueValue * (isRisk ? 0.047 : 0.052);
  const fulfillmentCost = revenueValue * (isRisk ? 0.091 : 0.071);
  const netProfit = revenueValue * (isRisk ? 0.035 : 0.136);
  const netRate = isRisk ? 3.5 : 13.6;
  const refundErosion = revenueValue > 0 ? (refundValue / revenueValue) * 100 : 0;
  const adCostRatio = isRisk ? 12.6 : 6.8;
  const score = Math.max(isRisk ? 28 : 68, Math.min(96, Math.round(92 - refundErosion * 2.3 - adCostRatio * 0.45 + netRate * 0.32)));

  return {
    revenueValue,
    refundValue,
    grossProfit,
    adCost,
    platformFee,
    taxPayment,
    fulfillmentCost,
    netProfit,
    netRate,
    refundErosion,
    adCostRatio,
    score,
  };
};

const profitPlatformQuality = [
  { platform: "淘宝", score: 88, profit: "¥ 72,640", netRate: "15.1%", risk: "利润稳定", advice: "稳住利润款" },
  { platform: "京东", score: 84, profit: "¥ 46,980", netRate: "14.2%", risk: "履约稳定", advice: "保持承接" },
  { platform: "抖音", score: 81, profit: "¥ 33,680", netRate: "12.8%", risk: "投放偏高", advice: "精选计划放量" },
  { platform: "拼多多", score: 69, profit: "¥ 21,572", netRate: "8.4%", risk: "退款侵蚀", advice: "减少低利 SKU" },
];

const riskProfitPlatformQuality = [
  { platform: "淘宝", score: 62, profit: "¥ 24,380", netRate: "7.2%", risk: "折扣过深", advice: "收窄优惠" },
  { platform: "京东", score: 58, profit: "¥ 18,940", netRate: "6.5%", risk: "履约偏高", advice: "复核仓配" },
  { platform: "抖音", score: 39, profit: "¥ 9,640", netRate: "2.8%", risk: "投放失守", advice: "冻结低 ROI" },
  { platform: "拼多多", score: 31, profit: "-¥ 14,220", netRate: "-3.6%", risk: "退款倒挂", advice: "暂停低利 SKU" },
];

const getRealProfitCostBreakdown = (netProfit: number) => {
  const revenue = netProfit / 0.136;
  return [
    { label: "商品成本", value: revenue * 0.318, desc: "采购、生产与入库成本", tone: "text-primary" },
    { label: "投放消耗", value: revenue * 0.068, desc: "信息流、达人与搜索广告", tone: "text-warning" },
    { label: "平台佣金", value: revenue * 0.043, desc: "技术服务费与佣金", tone: "text-warning" },
    { label: "履约物流", value: revenue * 0.071, desc: "仓储、发货与售后履约", tone: "text-warning" },
    { label: "税款扣除", value: revenue * 0.052, desc: "电子税务局同步测算", tone: "text-destructive" },
    { label: "退款损耗", value: revenue * 0.033, desc: "退款、红冲与售后损失", tone: "text-destructive" },
  ];
};

const ProfitQualityDetailOverlay = ({
  revenueKpi,
  refundKpi,
  source,
  onClose,
}: {
  revenueKpi: KpiItem;
  refundKpi: KpiItem;
  source: EmployeeDataSourceId;
  onClose: () => void;
}) => {
  const isRisk = source === "risk";
  const stats = useMemo(() => getProfitQualityStats(revenueKpi, refundKpi, source), [refundKpi, revenueKpi, source]);
  const waterfall = [
    { label: "成交额", value: formatTightCurrency(stats.revenueValue), amount: stats.revenueValue, tone: "text-primary", bar: "bg-primary/20 border-primary/30" },
    { label: "毛利额", value: formatTightCurrency(stats.grossProfit), amount: stats.grossProfit, tone: "text-success", bar: "bg-success/20 border-success/30" },
    { label: "投放消耗", value: `-${formatTightCurrency(stats.adCost)}`, amount: stats.adCost, tone: "text-warning", bar: "bg-warning/25 border-warning/30" },
    { label: "平台佣金", value: `-${formatTightCurrency(stats.platformFee)}`, amount: stats.platformFee, tone: "text-warning", bar: "bg-warning/25 border-warning/30" },
    { label: "税款扣除", value: `-${formatTightCurrency(stats.taxPayment)}`, amount: stats.taxPayment, tone: "text-warning", bar: "bg-warning/25 border-warning/30" },
    { label: "履约成本", value: `-${formatTightCurrency(stats.fulfillmentCost)}`, amount: stats.fulfillmentCost, tone: "text-warning", bar: "bg-warning/25 border-warning/30" },
    { label: "退款侵蚀", value: `-${formatTightCurrency(stats.refundValue)}`, amount: stats.refundValue, tone: "text-destructive", bar: "bg-destructive/20 border-destructive/30" },
    { label: "税后利润", value: formatTightCurrency(stats.netProfit), amount: stats.netProfit, tone: "text-success", bar: "bg-success/25 border-success/30" },
  ];
  const maxWaterfallAmount = Math.max(...waterfall.map((item) => item.amount));

  return (
    <div className="kpi-detail-layer" role="dialog" aria-modal="true" aria-label="利润质量评分详情" onClick={onClose}>
      <div className="kpi-detail-backdrop" />
      <div className="kpi-detail-card profit-quality-detail-card" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-kpi-1 flex items-center justify-center shadow-glow">
              <Percent className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <div className="text-xs font-medium text-primary flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                利润质量诊断
              </div>
              <h2 className="text-2xl font-bold text-foreground mt-1">利润质量评分</h2>
            </div>
          </div>
          <button
            type="button"
            className="w-9 h-9 rounded-lg border border-border/70 bg-white/80 text-muted-foreground hover:text-foreground hover:border-primary/30 transition-colors flex items-center justify-center"
            aria-label="关闭详情"
            onClick={onClose}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-[0.7fr_1.3fr] gap-4">
          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5 overflow-hidden relative">
            <div className="absolute -right-12 -top-12 w-44 h-44 rounded-full bg-success/20 blur-3xl" />
            <div className="relative flex items-center justify-between">
              <div>
                <div className="text-xs text-muted-foreground">综合评分</div>
                <div className="mt-1 text-sm font-semibold text-foreground">增长质量健康度</div>
              </div>
              <span className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${isRisk ? "bg-orange-50 text-orange-600" : "bg-success/10 text-success"}`}>
                {isRisk ? "高风险" : "健康"}
              </span>
            </div>
            <div className="relative mt-5 flex items-center gap-5">
              <div
                className="grid h-32 w-32 shrink-0 place-items-center rounded-full border border-blue-100/80 shadow-[inset_0_0_24px_rgba(255,255,255,0.82),0_16px_38px_-26px_rgba(37,99,235,0.82)]"
                style={{
                  background: isRisk
                    ? `conic-gradient(from 218deg, #ef4444 0deg, #f97316 ${stats.score * 3.6}deg, rgba(255,237,213,0.86) ${stats.score * 3.6}deg 360deg)`
                    : `conic-gradient(from 218deg, #2563eb 0deg, #2f7cff ${stats.score * 1.98}deg, #5ecbff ${stats.score * 3.6}deg, rgba(219,234,254,0.86) ${stats.score * 3.6}deg 360deg)`,
                }}
              >
                <div className="grid h-24 w-24 place-items-center rounded-full border border-white/90 bg-white/96 shadow-[inset_0_0_18px_rgba(47,124,255,0.06)]">
                  <div className="text-center">
                    <div className="text-4xl font-bold tracking-tight text-primary">{stats.score}</div>
                    <div className="text-[11px] text-muted-foreground">/ 100</div>
                  </div>
                </div>
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <PlatformRow label="净利率" value={`${stats.netRate.toFixed(1)}%`} />
                <PlatformRow label="退款侵蚀" value={`${stats.refundErosion.toFixed(2)}%`} />
                <PlatformRow label="投放消耗占比" value={`${stats.adCostRatio.toFixed(1)}%`} />
                <PlatformRow label="税后真实利润" value={formatCompactCurrency(stats.netProfit)} />
                <PlatformRow label="电子税务局税款" value={formatCompactCurrency(stats.taxPayment)} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border/60 bg-white/75 p-5">
            <div className="text-sm font-semibold text-foreground">利润结构拆解</div>
            <div className="mt-1 text-[11px] text-muted-foreground">已同步电子税务局税款，从成交额到税后真实利润</div>
            <div className="mt-4 grid grid-cols-8 items-end gap-3">
              {waterfall.map((item) => {
                const height = Math.max(32, Math.round((item.amount / maxWaterfallAmount) * 112));
                return (
                <div key={item.label} className="flex min-h-[170px] min-w-0 flex-col justify-end gap-2">
                  <div className="flex h-[118px] items-end">
                    <div
                      className={`w-full rounded-t-xl border ${item.bar}`}
                      style={{ height: `${height}px` }}
                    />
                  </div>
                  <div className="text-center">
                    <div className="text-[10px] text-muted-foreground">{item.label}</div>
                    <div className={`mt-1 whitespace-nowrap text-[11px] font-bold ${item.tone}`}>{item.value}</div>
                  </div>
                </div>
              )})}
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-4 gap-3">
          {(isRisk ? riskProfitPlatformQuality : profitPlatformQuality).map((item) => (
            <div key={item.platform} className="rounded-2xl border border-border/60 bg-white/85 p-4 shadow-soft">
              <div className="flex items-center justify-between">
                <PlatformTitle platform={item.platform} />
                <span className={`text-[11px] font-semibold px-2 py-1 rounded-md ${item.score >= 80 ? "bg-success/10 text-success" : item.score < 50 ? "bg-destructive/10 text-destructive" : "bg-warning/10 text-warning"}`}>
                  {item.score} 分
                </span>
              </div>
              <div className="mt-3 text-xl font-bold text-primary tracking-tight">{item.profit}</div>
              <div className="mt-4 space-y-2">
                <PlatformRow label="净利率" value={item.netRate} />
                <PlatformRow label="风险信号" value={item.risk} />
                <PlatformRow label="建议动作" value={item.advice} />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-2xl border border-primary/20 bg-gradient-to-r from-primary/10 via-white/80 to-sky-50/90 p-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-primary flex items-center justify-center shadow-soft flex-shrink-0">
              <Sparkles className="w-4 h-4 text-primary-foreground" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold text-foreground">AI 利润诊断</div>
              <div className="mt-2 text-xs leading-relaxed text-foreground">
                {isRisk
                  ? "当前成交额仍有增长，但税后净利率已跌至 3.5%，真实利润被高退款、投放消耗、履约成本和售后赔付同步侵蚀。系统已完成异常链路扫描，判断问题集中在低利促销 SKU、达人投放 ROI 失守和拼多多售后损耗。建议立即冻结新增预算，暂停高退款商品曝光，并按 SKU 复核真实利润。"
                  : "当前成交增长质量整体健康，税后净利率保持在 13.6%。系统已接入电子税务局自动测算应缴税款，避免只看成交额而忽略税后真实利润。主要风险来自拼多多退款侵蚀和抖音部分计划投放消耗偏高，建议继续加大高 ROI 抖音素材和淘宝税后利润款，同时压缩低利 SKU 与高退款商品的曝光。"}
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2">
                <InsightPill label="最优动作" value={isRisk ? "冻结低 ROI 投放，先处理退款率最高的 3 个 SKU。" : "保留抖音高 ROI 计划，淘宝税后利润款继续承接。"} />
                <InsightPill label="税务能力" value="自动同步电子税务局口径，实时测算应缴税款与税后利润。" />
                <InsightPill label="预期结果" value={isRisk ? "优先止损，把税后净利率从 3.5% 修复到 8% 以上。" : "维持成交增长的同时，把税后净利率稳定在 13% 以上。"} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AdRoiCard = ({
  metric,
  trendData,
  onOpen,
}: {
  metric: AdMetric;
  trendData: ReturnType<typeof getAdRoiHourlyTrend>;
  onOpen: () => void;
}) => (
  <div
    className="motion-card bz-card-hover relative cursor-pointer overflow-hidden rounded-[22px] border border-primary/20 bg-white/72 p-4 text-left shadow-soft backdrop-blur-xl transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
    role="button"
    tabIndex={0}
    onClick={onOpen}
    onKeyDown={(event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onOpen();
      }
    }}
  >
    <div className="absolute -right-10 -top-12 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />
    <div className="relative flex items-start justify-between gap-4">
      <div>
        <div className="text-xs font-semibold text-muted-foreground">{metric.subtitle}</div>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-4xl font-bold text-primary tracking-tight">{metric.value}</span>
          <span className="rounded-full bg-success/10 px-2 py-1 text-xs font-bold text-success">{metric.delta}</span>
        </div>
      </div>
      <button
        type="button"
        className="rounded-full border border-blue-200/70 bg-blue-50/80 px-3 py-1.5 text-[11px] font-bold text-primary transition hover:border-blue-300 hover:bg-blue-100/70"
        onClick={(event) => {
          event.stopPropagation();
          onOpen();
        }}
      >
        查看详情
      </button>
    </div>
    <div className="relative mt-3 flex items-center gap-2 rounded-2xl border border-cyan-200/60 bg-cyan-50/55 px-3 py-2">
      <span className="relative flex h-2.5 w-2.5 shrink-0">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-50" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-success" />
      </span>
      <div className="min-w-0">
        <div className="text-[11px] font-bold text-cyan-700">ROI 自动监控已开启</div>
        <div className="text-[10px] text-muted-foreground">阈值、预警动作与平台校验进入详情查看</div>
      </div>
    </div>
    <div className="relative mt-4 h-36 chart-reveal">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={trendData} margin={{ top: 8, right: 6, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="adRoiTrend" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.35} />
              <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
          <XAxis dataKey="hour" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} width={28} />
          <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))", fontSize: 12 }} />
          <Area type="monotone" dataKey="roi" stroke="hsl(var(--primary))" strokeWidth={2.5} fill="url(#adRoiTrend)" dot={{ r: 3 }} activeDot={{ r: 4 }} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  </div>
);

type RoiMonitorRow = AdPlatformStat & {
  current: number;
  threshold: number;
  action: string;
};

const PlatformRoiMonitorGrid = ({
  rows,
  onThresholdChange,
}: {
  rows: RoiMonitorRow[];
  onThresholdChange: (platform: string, threshold: number) => void;
}) => {
  const [editingPlatform, setEditingPlatform] = useState<string | null>(null);
  const [draftThreshold, setDraftThreshold] = useState("");

  const startEditing = (platform: string, threshold: number) => {
    setEditingPlatform(platform);
    setDraftThreshold(threshold.toFixed(2));
  };

  const saveThreshold = (platform: string) => {
    const parsed = Number(draftThreshold);
    if (!Number.isFinite(parsed) || parsed <= 0) return;

    onThresholdChange(platform, Number(parsed.toFixed(2)));
    setEditingPlatform(null);
  };

  return (
  <div className="mt-4 rounded-2xl border border-success/20 bg-gradient-to-r from-success/10 via-white/85 to-primary/5 p-5">
    <div className="flex items-start justify-between gap-4">
      <div className="flex items-center gap-2">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-50" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-success" />
        </span>
        <div>
          <div className="text-sm font-semibold text-foreground">分平台数据统计与 ROI 自动监控</div>
          <div className="mt-1 text-[11px] text-muted-foreground">每个平台同步展示投放表现、当前 ROI、预警阈值与自动动作</div>
        </div>
      </div>
      <span className="shrink-0 rounded-md bg-success/10 px-2 py-1 text-[11px] font-semibold text-success">实时校验</span>
    </div>
    <div className="mt-4 grid grid-cols-2 gap-3">
      {rows.map((rule) => {
          const isHealthy = rule.current >= rule.threshold;
          const isEditing = editingPlatform === rule.platform;

          return (
            <div key={rule.platform} className="rounded-2xl border border-border/60 bg-white/85 p-4 shadow-soft">
              <div className="flex items-center justify-between gap-2">
                <PlatformTitle platform={rule.platform} />
                <span className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${isHealthy ? "bg-success/10 text-success" : "bg-warning/10 text-warning"}`}>
                  {isHealthy ? "正常" : "预警"}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-[10px]">
                <div>
                  <div className="text-muted-foreground">当前 ROI</div>
                  <div className="mt-0.5 text-sm font-bold text-foreground">{rule.current.toFixed(2)}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">预警阈值</div>
                  <div className="mt-0.5 text-sm font-bold text-primary">{rule.threshold.toFixed(2)}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">{rule.secondaryLabel}</div>
                  <div className="mt-0.5 text-sm font-bold text-foreground">{rule.secondaryValue}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">增长趋势</div>
                  <div className="mt-0.5 text-sm font-bold text-success">{rule.trend}</div>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-border/50 bg-background/70 px-3 py-2">
                <div className="min-w-0 text-[10px] text-muted-foreground">
                  <span className="font-semibold text-foreground">自动动作：</span>
                  <span className="truncate">{rule.action}</span>
                </div>
                {!isEditing && (
                  <button
                    type="button"
                    className="inline-flex shrink-0 items-center gap-1 rounded-md bg-primary/10 px-2 py-1 text-[10px] font-semibold text-primary transition hover:bg-primary/15"
                    onClick={() => startEditing(rule.platform, rule.threshold)}
                  >
                    <Settings className="h-3 w-3" />
                    设定值
                  </button>
                )}
              </div>
              {isEditing && (
                <div className="mt-3 flex items-center gap-2">
                  <input
                    type="number"
                    min="0.1"
                    step="0.1"
                    value={draftThreshold}
                    className="h-8 min-w-0 flex-1 rounded-lg border border-primary/20 bg-white px-2 text-sm font-semibold text-foreground outline-none transition focus:border-primary/50"
                    onChange={(event) => setDraftThreshold(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") saveThreshold(rule.platform);
                      if (event.key === "Escape") setEditingPlatform(null);
                    }}
                  />
                  <button
                    type="button"
                    className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-primary px-3 text-[11px] font-semibold text-primary-foreground transition hover:bg-primary/90"
                    onClick={() => saveThreshold(rule.platform)}
                  >
                    <Check className="h-3.5 w-3.5" />
                    保存
                  </button>
                </div>
              )}
            </div>
          );
      })}
    </div>
  </div>
  );
};

const AdMetricDetailOverlay = ({
  metric,
  tick,
  roiThresholds,
  onThresholdChange,
  onClose,
}: {
  metric: AdMetric;
  tick: number;
  roiThresholds: RoiThresholds;
  onThresholdChange: (platform: string, threshold: number) => void;
  onClose: () => void;
}) => {
  const Icon = metric.icon;
  const platformStats = useMemo(() => getAdPlatformStats(metric, tick), [metric, tick]);
  const roiTrendData = useMemo(() => getAdRoiHourlyTrend(tick), [tick]);
  const isRoiMetric = metric.id === "ad-roi";
  const roiMonitorRows = useMemo(
    () =>
      roiMonitorRules.map((rule) => {
        const platform = platformStats.find((item) => item.platform === rule.platform);

        return {
          ...(platform ?? {
            platform: rule.platform,
            primaryLabel: "平台 ROI",
            primaryValue: rule.current.toFixed(2),
            secondaryLabel: "投产金额",
            secondaryValue: "--",
            roi: rule.current.toFixed(2),
            trend: "+0.0%",
          }),
          ...rule,
          threshold: roiThresholds[rule.platform] ?? rule.threshold,
          current: platform ? Number(platform.roi) : rule.current,
        };
      }),
    [platformStats, roiThresholds],
  );

  return (
    <div className="kpi-detail-layer" role="dialog" aria-modal="true" aria-label={`${metric.title}详情`} onClick={onClose}>
      <div className="kpi-detail-backdrop" />
      <div className="kpi-demo-viewport demo-viewport">
        <div data-demo-camera-root className="kpi-detail-card demo-camera" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${metric.tone === "success" ? "from-emerald-500 to-teal-400" : metric.tone === "warning" ? "from-amber-500 to-orange-400" : "from-primary to-cyan-400"} flex items-center justify-center shadow-glow`}>
              <Icon className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <div className="text-xs font-medium text-primary flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                投放数据详情
              </div>
              <h2 className="text-2xl font-bold text-foreground mt-1">{metric.title}</h2>
            </div>
          </div>
          <button
            type="button"
            className="w-9 h-9 rounded-lg border border-border/70 bg-white/80 text-muted-foreground hover:text-foreground hover:border-primary/30 transition-colors flex items-center justify-center"
            aria-label="关闭详情"
            onClick={onClose}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-[0.9fr_1.1fr] gap-4">
          <div className={`rounded-2xl border bg-gradient-to-br p-5 ${adToneClassName[metric.tone]}`}>
            <div className="text-xs text-muted-foreground">{metric.subtitle}</div>
            <div className="mt-2 text-5xl font-bold tracking-tight text-foreground">{metric.value}</div>
            <div className="mt-3 inline-flex items-center gap-1 text-xs font-semibold">
              <TrendingUp className="w-3.5 h-3.5" />
              {metric.delta}
            </div>
            <div className="mt-5 rounded-2xl border border-white/70 bg-white/55 p-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-semibold text-foreground">ROI 波动值</div>
                  <div className="mt-0.5 text-[10px] text-muted-foreground">小时级投放回报变化</div>
                </div>
                <span className="rounded-md bg-white/70 px-2 py-1 text-[10px] font-semibold text-primary">实时</span>
              </div>
              <div className="mt-2 h-[106px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={roiTrendData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis dataKey="hour" tick={{ fontSize: 9, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} interval={1} />
                    <YAxis hide domain={["dataMin", "dataMax"]} />
                    <Tooltip
                      formatter={(value: number) => [Number(value).toFixed(2), "ROI"]}
                      contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))", fontSize: 12 }}
                    />
                    <Line type="monotone" dataKey="roi" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={{ r: 3, fill: "hsl(var(--primary))" }} activeDot={{ r: 4 }} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border/60 bg-white/75 p-5">
            <div className="text-sm font-semibold text-foreground">分项明细</div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {metric.details.map((item) => (
                <div key={item.label} className="rounded-xl border border-border/60 bg-background/80 p-3">
                  <div className="text-[11px] text-muted-foreground">{item.label}</div>
                  <div className="mt-1 text-base font-semibold text-foreground">{item.value}</div>
                </div>
              ))}
            </div>
            {isRoiMetric && (
              <div className="mt-4 rounded-2xl border border-primary/10 bg-gradient-to-r from-primary/5 via-white/80 to-sky-50/80 p-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-semibold text-foreground">AI 调价测算</div>
                    <div className="mt-0.5 text-[10px] text-muted-foreground">根据 ROI 阈值与成交质量生成预算迁移建议</div>
                  </div>
                  <span className="rounded-md bg-primary/10 px-2 py-1 text-[10px] font-semibold text-primary">3 项动作</span>
                </div>
                <div className="mt-3 space-y-2">
                  {[
                    { label: "高转化素材组加预算", value: "+12%", width: "82%", tone: "bg-success" },
                    { label: "低点击关键词降出价", value: "-8%", width: "56%", tone: "bg-warning" },
                    { label: "售后风险计划限额", value: "观察", width: "38%", tone: "bg-primary" },
                  ].map((item) => (
                    <div key={item.label} className="rounded-xl border border-border/50 bg-white/75 px-3 py-2">
                      <div className="flex items-center justify-between gap-3 text-[10px]">
                        <span className="font-medium text-foreground">{item.label}</span>
                        <span className="font-bold text-primary">{item.value}</span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                        <div className={`h-full rounded-full ${item.tone}`} style={{ width: item.width }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {isRoiMetric ? (
          <PlatformRoiMonitorGrid rows={roiMonitorRows} onThresholdChange={onThresholdChange} />
        ) : (
          <div className="mt-4 rounded-2xl border border-border/60 bg-white/80 p-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold text-foreground">分平台数据统计</div>
                <div className="text-[11px] text-muted-foreground mt-1">淘宝、京东、抖音、拼多多投放表现</div>
              </div>
              <span className="text-[11px] px-2 py-1 rounded-md bg-primary/10 text-primary font-semibold">4 个平台</span>
            </div>
            <div className="mt-4 grid grid-cols-4 gap-3">
              {platformStats.map((item) => (
                <div key={item.platform} data-demo-card={demoPlatformIds[item.platform]} className="rounded-2xl border border-border/60 bg-background/85 p-4 shadow-soft">
                  <div className="flex items-center justify-between gap-2">
                    <PlatformTitle platform={item.platform} />
                    <span className="text-[11px] font-semibold text-success bg-success/10 px-2 py-1 rounded-md">{item.trend}</span>
                  </div>
                  <div className="mt-3">
                    <div className="text-[10px] text-muted-foreground">{item.primaryLabel}</div>
                    <div className="mt-1 text-xl font-bold text-primary tracking-tight">{item.primaryValue}</div>
                  </div>
                  <div className="mt-3 space-y-2">
                    <PlatformRow label={item.secondaryLabel} value={item.secondaryValue} />
                    <PlatformRow label="ROI" value={item.roi} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-4 rounded-2xl border border-primary/20 bg-primary/5 p-4">
          <div className="text-sm font-semibold text-foreground">AI 投放建议</div>
          <div className="mt-2 text-xs leading-relaxed text-muted-foreground">
            {metric.id === "ad-spend"
              ? "当前消费集中在信息流与达人投放，建议保留高转化素材预算，同时压缩低点击关键词。"
              : metric.id === "ad-output"
                ? "投放产出主要由短视频成交拉动，建议将高转化商品同步加入直播间与搜索广告素材。"
                : "总 ROI 保持上行，建议增加高 ROI 渠道预算并继续监控退款率，避免放量后售后压力扩大。"}
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

const KpiDetailOverlay = ({
  kpi,
  details,
  tick,
  onClose,
}: {
  kpi: KpiItem;
  details: PlatformData[];
  tick: number;
  onClose: () => void;
}) => {
  const Icon = kpi.icon;
  const isRealProfit = kpi.label.includes("真实利润");
  const realProfitValue = parseKpiValue(kpi.value);
  const realProfitCosts = useMemo(() => getRealProfitCostBreakdown(realProfitValue), [realProfitValue]);
  const halfHourGrowthData = useMemo(() => getHalfHourGrowthData(kpi, tick), [kpi, tick]);
  const aiInsight = useMemo(() => getAiInsight(kpi, details), [details, kpi]);
  const platformShareData = useMemo(() => {
    const values = details.map((item) => ({
      ...item,
      numericValue: isRealProfit ? Math.max(0, parseKpiValue(item.value)) : parseKpiValue(item.value),
    }));
    const total = values.reduce((sum, item) => sum + item.numericValue, 0);

    return values.map((item, index) => ({
      ...item,
      color: platformPieColors[index % platformPieColors.length],
      share: total > 0 ? (item.numericValue / total) * 100 : 0,
    }));
  }, [details, isRealProfit]);

  return (
    <div className="kpi-detail-layer" role="dialog" aria-modal="true" aria-label={`${kpi.label}详细数据`} onClick={onClose}>
      <div className="kpi-detail-backdrop" />
      <div className="kpi-demo-viewport demo-viewport">
        <div data-demo-camera-root className="kpi-detail-card demo-camera" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-2xl ${kpi.grad} flex items-center justify-center shadow-glow`}>
              <Icon className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <div className="text-xs font-medium text-primary flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                实时全渠道监控
              </div>
              <h2 className="text-2xl font-bold text-foreground mt-1">{kpi.label}</h2>
            </div>
          </div>
          <button
            type="button"
            className="w-9 h-9 rounded-lg border border-border/70 bg-white/80 text-muted-foreground hover:text-foreground hover:border-primary/30 transition-colors flex items-center justify-center"
            aria-label="关闭详情"
            onClick={onClose}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-[1.1fr_0.9fr] gap-4">
          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5 overflow-hidden relative">
            <div className="absolute -right-10 -top-10 w-36 h-36 rounded-full bg-gradient-primary opacity-20 blur-3xl" />
            <div className="text-xs text-muted-foreground relative">总数据</div>
            <CountUpText className="relative block mt-2 text-5xl font-bold tracking-tight text-primary" value={kpi.value} active duration={760} />
            <div className="mt-4 flex items-center gap-2 text-xs relative">
              <span className={`flex items-center gap-1 font-semibold ${kpi.up ? "text-success" : "text-destructive"}`}>
                {kpi.up ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                {kpi.delta}
              </span>
            </div>
            <div className="relative mt-5 rounded-2xl border border-white/70 bg-white/65 p-3 shadow-soft">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-semibold text-foreground">每半小时增长量</div>
                  <div className="mt-0.5 text-[10px] text-muted-foreground">近 3 小时区间增量变化</div>
                </div>
                <span className="rounded-md bg-primary/10 px-2 py-1 text-[10px] font-semibold text-primary">30min</span>
              </div>
              <div className="mt-2 h-[118px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={halfHourGrowthData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis dataKey="time" tick={{ fontSize: 9, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} interval={0} />
                    <YAxis hide domain={["dataMin", "dataMax"]} />
                    <Tooltip
                      formatter={(value: number) => [formatTrendDeltaValue(Number(value), kpi), `${kpi.label}半小时增长量`]}
                      contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))", fontSize: 12 }}
                    />
                    <Line type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={{ r: 3, fill: "hsl(var(--primary))" }} activeDot={{ r: 4 }} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border/60 bg-white/70 p-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold text-foreground">各平台占比</div>
                <div className="text-[11px] text-muted-foreground mt-1">按当前 {kpi.label} 贡献拆分</div>
              </div>
              <span className="text-[11px] font-semibold text-primary bg-primary/10 px-2 py-1 rounded-md">平台结构</span>
            </div>
            <div className="mt-4 grid grid-cols-[0.9fr_1.1fr] items-center gap-3">
              <div className="h-[156px] min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip
                      formatter={(value: number, _name, item) => {
                        const payload = item.payload as (typeof platformShareData)[number];
                        return [formatKpiValue(Number(value), kpi.value), `${payload.platform} ${payload.share.toFixed(1)}%`];
                      }}
                      contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))", fontSize: 12 }}
                    />
                    <Pie
                      data={platformShareData}
                      dataKey="numericValue"
                      nameKey="platform"
                      innerRadius={38}
                      outerRadius={66}
                      paddingAngle={3}
                      stroke="hsl(var(--card))"
                      strokeWidth={3}
                      isAnimationActive={false}
                    >
                      {platformShareData.map((item) => (
                        <Cell key={item.platform} fill={item.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="min-w-0 space-y-2">
                {platformShareData.map((item) => (
                  <div key={item.platform} className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/80 px-3 py-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
                      <PlatformTitle platform={item.platform} />
                    </div>
                    <span className="shrink-0 text-xs font-bold text-foreground">{item.share.toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {isRealProfit && (
          <div className="mt-4 rounded-2xl border border-border/60 bg-white/80 p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-foreground">真实利润成本扣除</div>
                <div className="mt-1 text-[11px] text-muted-foreground">已从成交额中扣除以下成本后得到当前真实利润</div>
              </div>
              <span className="rounded-md bg-success/10 px-2 py-1 text-[11px] font-semibold text-success">税后口径</span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {realProfitCosts.map((cost) => (
                <div key={cost.label} className="rounded-xl border border-border/60 bg-background/85 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-semibold text-foreground">{cost.label}</div>
                    <div className={`text-sm font-bold ${cost.tone}`}>-{formatCompactCurrency(cost.value)}</div>
                  </div>
                  <div className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{cost.desc}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-4 grid grid-cols-4 gap-3">
          {details.map((item, index) => {
            const platformProfit = parseKpiValue(item.value);
            const platformCost = Math.abs((platformProfit / 0.136) * 0.586);
            const netRates = ["15.1%", "14.2%", "12.8%", "8.4%"];
            const riskSignals = ["利润稳定", "履约稳定", "投放偏高", "退款侵蚀"];
            const isLoss = platformProfit < 0;

            return (
            <div key={item.platform} data-demo-card={demoPlatformIds[item.platform]} className="rounded-2xl border border-border/60 bg-white/85 p-4 shadow-soft">
              <div className="flex items-center justify-between">
                <PlatformTitle platform={item.platform} />
                <span className={`text-[11px] font-semibold px-2 py-1 rounded-md ${item.delta.includes("-") ? "bg-orange-50 text-orange-600" : "bg-success/10 text-success"}`}>{item.delta}</span>
              </div>
              <div className={`mt-3 text-xl font-bold tracking-tight ${isLoss ? "text-orange-600" : "text-primary"}`}>{item.value}</div>
              <div className="mt-4 space-y-2">
                {isRealProfit ? (
                  <>
                    <PlatformRow label="税后利润" value={item.value} />
                    <PlatformRow label="净利率" value={item.netRate ?? netRates[index] ?? "13.6%"} />
                    <PlatformRow label="已扣成本" value={item.deductedCost ?? `-${formatCompactCurrency(platformCost)}`} />
                    <PlatformRow label="风险信号" value={item.riskSignal ?? riskSignals[index] ?? "正常"} />
                  </>
                ) : (
                  <>
                    <PlatformRow label="订单" value={`${item.orders.toLocaleString()} 单`} />
                    <PlatformRow label="转化率" value={item.conversion} />
                    <PlatformRow label="退款率" value={item.refundRate} />
                    <PlatformRow label="流量" value={`${item.traffic.toLocaleString()} UV`} />
                  </>
                )}
              </div>
            </div>
          )})}
        </div>

        <div className="mt-4 rounded-2xl border border-primary/20 bg-gradient-to-r from-primary/10 via-white/80 to-sky-50/90 p-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-primary flex items-center justify-center shadow-soft flex-shrink-0">
              <Sparkles className="w-4 h-4 text-primary-foreground" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold text-foreground">AI 洞察与建议</div>
              <div className="mt-2 text-xs leading-relaxed text-foreground">{aiInsight.conclusion}</div>
              <div className="mt-3 grid grid-cols-3 gap-2">
                <InsightPill label="原因判断" value={aiInsight.reason} />
                <InsightPill label="建议动作" value={aiInsight.action} />
                <InsightPill label="预期价值" value={aiInsight.impact} />
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

const PlatformRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-center justify-between gap-3 text-xs">
    <span className="text-muted-foreground">{label}</span>
    <span className="font-semibold text-foreground text-right">{value}</span>
  </div>
);

const PlatformTitle = ({ platform }: { platform: string }) => {
  const logo = platformLogos[platform];

  return (
    <div className="flex min-w-0 items-center gap-2">
      {logo ? (
        <img src={logo} alt={`${platform} LOGO`} className="h-7 w-7 shrink-0 rounded-full object-contain" />
      ) : (
        <span className="h-7 w-7 shrink-0 rounded-full bg-primary/10" />
      )}
      <span className="truncate text-sm font-semibold text-foreground">{platform}</span>
    </div>
  );
};

const InsightPill = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-xl border border-white/70 bg-white/70 px-3 py-2 shadow-soft">
    <div className="text-[10px] text-primary font-semibold">{label}</div>
    <div className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{value}</div>
  </div>
);

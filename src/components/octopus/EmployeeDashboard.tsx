import { AlertTriangle, DollarSign, Pause, Percent, Play, ShoppingBag, Sparkles, TrendingDown, TrendingUp, Users, X } from "lucide-react";
import { MouseEvent, useEffect, useMemo, useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CountUpText, MotionSection, RemotionStage } from "./remotionMotion";
import { DashboardMotionProps, useDashboardMotion } from "./remotionTimeline";

const kpis = [
  { label: "今日成交额", value: "¥ 1,284,650", delta: "+12.4%", up: true, icon: DollarSign, grad: "bg-gradient-kpi-1" },
  { label: "订单数", value: "8,247", delta: "+8.1%", up: true, icon: ShoppingBag, grad: "bg-gradient-kpi-2" },
  { label: "访客数", value: "62,830", delta: "+3.6%", up: true, icon: Users, grad: "bg-gradient-kpi-3" },
  { label: "转化率", value: "13.12%", delta: "-0.8%", up: false, icon: Percent, grad: "bg-gradient-kpi-4" },
  { label: "退款金额", value: "¥ 42,680", delta: "+5.8%", up: false, icon: AlertTriangle, grad: "bg-gradient-kpi-4" },
];

type KpiItem = (typeof kpis)[number];

type PlatformData = {
  platform: string;
  value: string;
  orders: number;
  conversion: string;
  refundRate: string;
  traffic: number;
  delta: string;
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

const platformNames = ["淘宝", "京东", "抖音", "拼多多"];

const parseKpiValue = (value: string) => {
  const match = value.match(/[\d,]+(?:\.\d+)?/);
  return match ? Number(match[0].replace(/,/g, "")) : 0;
};

const formatKpiValue = (value: number, template: string) => {
  const match = template.match(/[\d,]+(?:\.\d+)?/);
  if (!match) return template;

  const numericText = match[0];
  const decimals = numericText.includes(".") ? numericText.split(".")[1].length : 0;
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);

  return `${template.slice(0, match.index)}${formatted}${template.slice((match.index ?? 0) + numericText.length)}`;
};

const formatCompactCurrency = (value: number) =>
  `¥ ${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value)}`;

const formatTightCurrency = (value: number) =>
  `¥${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value)}`;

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
    const base = parseKpiValue(kpis[index].value);
    const isPercent = kpi.value.includes("%");
    const isConversion = index === 3;
    const isRefundAmount = index === 4;
    const label =
      index === 0
        ? `${displayPrefix}成交额`
        : index === 4
          ? `${displayPrefix}退款金额`
          : kpi.label;

    if (isPercent) {
      const drift = realisticPulse(tick, index, isConversion ? 0.16 : 0.08);
      const hourBias = (Math.min(1, rangeScale) - 0.5) * (isConversion ? 0.28 : 0.18);
      const next = Math.max(isConversion ? 10.8 : 1.8, Math.min(isConversion ? 14.6 : 5.2, base + drift + hourBias));

      return {
        ...kpi,
        label,
        value: formatKpiValue(next, kpi.value),
      };
    }

    const targetLift = [1.08, 1.05, 1.04, 1, 1.06][index] ?? 1.04;
    const liveNoiseRatio = realisticPulse(tick, index, isRefundAmount ? 0.0006 : 0.0004);
    const midnightFloor = 0;
    const next = midnightFloor + base * targetLift * rangeScale * (1 + liveNoiseRatio);

    return {
      ...kpi,
      label,
      value: formatKpiValue(Math.max(0, next), kpi.value),
    };
  });
};

const getPlatformDetails = (kpi: KpiItem, tick: number, range: DateRange): PlatformData[] => {
  const baseValue = parseKpiValue(kpi.value) || 100;
  const weights = [0.35, 0.27, 0.23, 0.15];
  const scale = getRangeScale(range);
  const progress = range === "today" ? scale : 1;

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

const getMinuteTrendData = (kpi: KpiItem, tick: number) => {
  const current = parseKpiValue(kpi.value) || 100;
  const isPercent = kpi.value.includes("%");
  const isRefund = kpi.label.includes("退款");
  const isConversion = kpi.label.includes("转化");
  const isRevenue = kpi.label.includes("成交");
  const isOrder = kpi.label.includes("订单");
  const labels = ["35分钟前", "30分钟前", "25分钟前", "20分钟前", "15分钟前", "10分钟前", "5分钟前", "当前"];

  return labels.map((minute, index) => {
    const wave = Math.sin((index + tick * 0.8) * (isRefund ? 1.42 : isConversion ? 1.18 : 0.92));
    const secondaryWave = Math.cos((index * 1.7 + tick) * (isRevenue ? 0.72 : 1.05));
    const noise = stableNoise(index + tick, kpi.label.length) - 0.5;
    const spike = isRefund && (index === 2 || index === 6) ? current * (0.055 + tick * 0.002) : 0;
    const base =
      isPercent
        ? isConversion
          ? 0.1
          : 0.06
        : current * (isRevenue ? 0.018 : isOrder ? 0.012 : isRefund ? 0.035 : 0.014);
    const volatility =
      isPercent
        ? isConversion
          ? 0.12
          : 0.07
        : current * (isRevenue ? 0.015 : isOrder ? 0.01 : isRefund ? 0.028 : 0.012);
    const directionBias = kpi.up ? base * 0.55 : isRefund ? base * 0.72 : -base * 0.25;
    const rawValue = directionBias + wave * volatility + secondaryWave * volatility * 0.42 + noise * volatility * 0.7 + spike;
    const value = isPercent ? rawValue : Math.max(0, rawValue);

    return {
      minute,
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

const getTotalHighlights = (kpi: KpiItem, details: PlatformData[], trendData: ReturnType<typeof getMinuteTrendData>) => {
  const current = parseKpiValue(kpi.value) || 0;
  const latestTrendValue = trendData[trendData.length - 1]?.value ?? 0;
  const topPlatform = details.reduce<PlatformData | null>((top, item) => {
    if (!top) return item;
    return parseKpiValue(item.value) > parseKpiValue(top.value) ? item : top;
  }, null);
  const platformTotal = details.reduce((sum, item) => sum + parseKpiValue(item.value), 0);
  const topPlatformValue = topPlatform ? parseKpiValue(topPlatform.value) : 0;
  const contribution = platformTotal > 0 ? `${((topPlatformValue / platformTotal) * 100).toFixed(1)}%` : "-";
  const projected = current * (kpi.value.includes("%") ? 1.006 : 1.18);

  return [
    {
      label: "近5分钟变量",
      value: formatTrendDeltaValue(latestTrendValue, kpi),
    },
    {
      label: "主力平台",
      value: topPlatform?.platform ?? "-",
    },
    {
      label: "平台贡献",
      value: contribution,
    },
    {
      label: "预计今日",
      value: formatKpiValue(projected, kpi.value),
    },
  ];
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
  "employee-kpi-conversion",
  "employee-kpi-refund",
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

const getLiveAdMetrics = (tick: number, range: DateRange): AdMetric[] => {
  const scale = getRangeScale(range);
  const progress = range === "today" ? scale : 1;
  const adSpend = Math.round(86420 * 1.04 * scale * (1 + realisticPulse(tick, 21, 0.003)));
  const adOutput = Math.round(342180 * 1.08 * scale * (1 + realisticPulse(tick, 22, 0.0035)));
  const roi = adSpend > 0 ? adOutput / adSpend : 0;
  const spendDelta = 5.8 + progress * 3.2 + realisticPulse(tick, 23, 0.28);
  const outputDelta = 8.8 + progress * 6.4 + realisticPulse(tick, 24, 0.34);
  const roiDelta = 4.2 + progress * 3.8 + realisticPulse(tick, 25, 0.22);

  return adMetrics.map((metric) => {
    if (metric.id === "ad-spend") {
      return {
        ...metric,
        value: formatCompactCurrency(adSpend),
        delta: `+${spendDelta.toFixed(1)}%`,
        details: [
          { label: "搜索广告", value: formatCompactCurrency(adSpend * 0.31) },
          { label: "信息流", value: formatCompactCurrency(adSpend * 0.39) },
          { label: "达人投放", value: formatCompactCurrency(adSpend * 0.3) },
          { label: "平均点击成本", value: formatCompactCurrency(1.82 + tick * 0.02) },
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
          { label: "成交转化", value: `${(11 + tick * 0.04).toFixed(1)}%` },
        ],
      };
    }

    return {
      ...metric,
      value: roi.toFixed(2),
      delta: `+${roiDelta.toFixed(1)}%`,
      details: [
        { label: "最高 ROI 渠道", value: `抖音短视频 ${(4.52 + tick * 0.03).toFixed(2)}` },
        { label: "最低 ROI 渠道", value: `搜索广告 ${(2.84 + tick * 0.01).toFixed(2)}` },
        { label: "建议加预算", value: "高转化素材组" },
        { label: "建议降预算", value: "低点击关键词" },
      ],
    };
  });
};

const getAdPlatformStats = (metric: AdMetric, tick = 0): AdPlatformStat[] => {
  const spendBase = metric.id === "ad-spend" ? parseKpiValue(metric.value) : 86420 * (1 + tick * 0.009);
  const outputBase = metric.id === "ad-output" ? parseKpiValue(metric.value) : 342180 * (1 + tick * 0.014);
  const spendWeights = [0.33, 0.25, 0.28, 0.14];
  const outputWeights = [0.29, 0.22, 0.36, 0.13];
  const clickValues = [15820, 11940, 22360, 8460];

  return platformNames.map((platform, index) => {
    const spend = Math.round(spendBase * spendWeights[index] * (1 + Math.sin(tick * 0.45 + index) * 0.018));
    const output = Math.round(outputBase * outputWeights[index] * (1 + Math.cos(tick * 0.38 + index) * 0.02));
    const roi = output / spend;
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
      trend: `+${(8.2 + index * 1.7).toFixed(1)}%`,
    };
  });
};

const top5 = [
  { name: "无线降噪耳机 Pro", sales: 1284 },
  { name: "智能手表 S9", sales: 1102 },
  { name: "便携蓝牙音箱", sales: 924 },
  { name: "高速氮化镓充电器", sales: 812 },
  { name: "人体工学键盘", sales: 654 },
];

const anomalies = [
  { title: "退款激增", value: 24, className: "text-destructive" },
  { title: "物流延迟", value: 18, className: "text-warning" },
  { title: "支付失败", value: 9, className: "text-warning" },
  { title: "库存预警", value: 6, className: "text-primary" },
];

export const EmployeeDashboard = (motionProps: DashboardMotionProps = {}) => {
  const motion = useDashboardMotion({
    ...motionProps,
    sequence: employeeFocusSequence,
  });
  const isRemotion = typeof motionProps.remotionFrame === "number";
  const dailySession = useMemo(() => getDailySession(), []);
  const [selectedRange, setSelectedRange] = useState<DateRange>("today");
  const [currentDayKey, setCurrentDayKey] = useState(dailySession.dayKey);
  const [liveKpis, setLiveKpis] = useState(() => growKpis(kpis, dailySession.tick));
  const [dataTick, setDataTick] = useState(dailySession.tick);
  const [selectedKpiIndex, setSelectedKpiIndex] = useState<number | null>(null);
  const [selectedAdMetricId, setSelectedAdMetricId] = useState<string | null>(null);
  const [isProfitQualityOpen, setIsProfitQualityOpen] = useState(false);
  const liveAdMetrics = useMemo(() => getLiveAdMetrics(dataTick, selectedRange), [dataTick, selectedRange]);
  const adRoiHourlyTrend = useMemo(() => getAdRoiHourlyTrend(dataTick), [dataTick]);
  const selectedAdMetric = useMemo(
    () => liveAdMetrics.find((metric) => metric.id === selectedAdMetricId) ?? null,
    [liveAdMetrics, selectedAdMetricId]
  );
  const selectedKpi = selectedKpiIndex === null ? null : liveKpis[selectedKpiIndex];
  const selectedKpiDetails = useMemo(
    () => (selectedKpi ? getPlatformDetails(selectedKpi, dataTick, selectedRange) : []),
    [dataTick, selectedKpi, selectedRange]
  );

  useEffect(() => {
    if (isRemotion) return;

    const refreshDailyData = () => {
      const nextDayKey = getDayKey();

      if (nextDayKey !== currentDayKey) {
        setCurrentDayKey(nextDayKey);
        setDataTick(0);
        setLiveKpis(growKpis(kpis, 0, new Date(), selectedRange));
        saveDailySession(nextDayKey, 0);
        return;
      }

      setDataTick((currentTick) => {
        const nextTick = (currentTick + 1) % 60;
        setLiveKpis(growKpis(kpis, nextTick, new Date(), selectedRange));
        saveDailySession(nextDayKey, nextTick);
        return nextTick;
      });
    };

    refreshDailyData();
    const timer = window.setInterval(refreshDailyData, 5000);

    return () => window.clearInterval(timer);
  }, [currentDayKey, isRemotion, selectedRange]);

  const sectionProps = {
    activeFocusId: motion.activeFocusId,
    remotionFrame: motionProps.remotionFrame,
    remotionFps: motionProps.remotionFps,
  };

  return (
    <RemotionStage
      activeFocusId={motion.activeFocusId}
      activeFocusIndex={motion.activeFocusIndex}
      isPresenting={motion.isPresenting}
      motionEnabled={motion.motionEnabled}
    >
      <div className="p-6 space-y-6 animate-fade-in dashboard-canvas">
        <div className="flex items-end justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground tracking-tight">运营仪表盘</h1>
            <p className="text-xs text-muted-foreground mt-1">
              实时洞察 · AI 数字员工正在监控 12 项核心指标
            </p>
          </div>
          <div className="flex gap-2">
            {rangeOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  setSelectedRange(option.value);
                  setLiveKpis(growKpis(kpis, dataTick, new Date(), option.value));
                }}
                className={`px-3 py-1.5 text-xs rounded-lg border ${
                  selectedRange === option.value
                    ? "bg-gradient-primary text-primary-foreground border-transparent shadow-soft"
                    : "bg-card border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {option.label}
              </button>
            ))}
            <button
              className="px-3 py-1.5 text-xs rounded-lg border border-primary/20 bg-primary/5 text-primary font-medium flex items-center gap-1.5 hover:bg-primary/10 transition-all"
              onClick={() => motion.setLocalPresentationMode(!motion.isPresenting)}
              data-remotion-control="presentation-mode"
            >
              {motion.isPresenting ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              Presentation
            </button>
          </div>
        </div>

        <AiDetectionBanner />

        <div className="space-y-4">
          <div className="grid grid-cols-[1.45fr_0.75fr] gap-4">
            <MotionSection id={employeeFocusSequence[0]} index={1} {...sectionProps}>
              <RevenueHeroCard
                kpi={liveKpis[0]}
                ordersKpi={liveKpis[1]}
                refundKpi={liveKpis[4]}
                active={motion.activeFocusId === employeeFocusSequence[0]}
                onOpen={() => setSelectedKpiIndex(0)}
                remotionFrame={motionProps.remotionFrame}
                fps={motionProps.remotionFps}
              />
            </MotionSection>
            <MotionSection id="employee-profit-quality" index={2} {...sectionProps}>
              <ProfitQualityCard revenueKpi={liveKpis[0]} refundKpi={liveKpis[4]} onOpen={() => setIsProfitQualityOpen(true)} />
            </MotionSection>
          </div>

          <div className="grid grid-cols-4 gap-4">
            {liveKpis.slice(1).map((kpi, index) => {
              const actualIndex = index + 1;
              const Icon = kpi.icon;
              return (
                <MotionSection key={kpi.label} id={employeeFocusSequence[actualIndex]} index={actualIndex + 2} {...sectionProps}>
                  <div
                    className="glass-card motion-card kpi-card p-5 relative overflow-hidden"
                    onClick={(event: MouseEvent<HTMLDivElement>) => {
                      event.stopPropagation();
                      setSelectedKpiIndex(actualIndex);
                    }}
                  >
                    <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full ${kpi.grad} opacity-10 kpi-orbit`} />
                    <div className="flex items-center justify-between mb-3">
                      <div className={`w-9 h-9 rounded-xl ${kpi.grad} flex items-center justify-center shadow-soft`}>
                        <Icon className="w-4 h-4 text-primary-foreground" />
                      </div>
                      <span className={`text-xs flex items-center gap-0.5 font-medium ${kpi.up ? "text-success" : "text-destructive"}`}>
                        {kpi.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        {kpi.delta}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground">{kpi.label}</div>
                    <CountUpText
                      className="text-2xl font-bold text-foreground mt-1 tracking-tight"
                      value={kpi.value}
                      active={motion.activeFocusId === employeeFocusSequence[actualIndex]}
                      duration={700}
                      remotionFrame={motionProps.remotionFrame}
                      fps={motionProps.remotionFps}
                    />
                  </div>
                </MotionSection>
              );
            })}
          </div>
        </div>

        <MotionSection id="employee-trend" index={8} {...sectionProps}>
          <div className="glass-card p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-sm font-semibold text-foreground">投放数据看板</div>
                <div className="text-[11px] text-muted-foreground">消费、产出与总 ROI 表现</div>
              </div>
              <span className="text-[11px] px-2 py-1 rounded-md bg-primary/10 text-primary font-semibold">实时投放</span>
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

        <div className="grid grid-cols-2 gap-4">
          <MotionSection id="employee-top-products" index={9} {...sectionProps}>
            <div className="glass-card p-5">
              <div className="text-sm font-semibold text-foreground mb-1">TOP 5 商品销售</div>
              <div className="text-[11px] text-muted-foreground mb-3">按销量排序</div>
              <div className="h-56 chart-reveal">
                <ResponsiveContainer>
                  <BarChart data={top5} layout="vertical" margin={{ left: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(214 32% 91%)" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 11, fill: "hsl(215 16% 47%)" }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: "hsl(215 16% 47%)" }} axisLine={false} tickLine={false} width={110} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid hsl(214 32% 91%)", fontSize: 12 }} />
                    <Bar dataKey="sales" fill="hsl(217 91% 60%)" radius={[0, 6, 6, 0]} barSize={14} isAnimationActive={false} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </MotionSection>

          <MotionSection id="employee-anomalies" index={10} {...sectionProps}>
            <div className="glass-card p-5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="text-sm font-semibold text-foreground">异常订单统计</div>
                  <div className="text-[11px] text-muted-foreground">今日共 57 起 · AI 已自动分类</div>
                </div>
                <AlertTriangle className="w-4 h-4 text-warning" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                {anomalies.map((item, index) => (
                  <div key={item.title} className="motion-card p-3 rounded-xl bg-muted/40 border border-border/60" style={{ ["--motion-delay" as string]: `${index * 80}ms` }}>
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
          onClose={() => setSelectedAdMetricId(null)}
        />
      )}
      {isProfitQualityOpen && (
        <ProfitQualityDetailOverlay
          revenueKpi={liveKpis[0]}
          refundKpi={liveKpis[4]}
          onClose={() => setIsProfitQualityOpen(false)}
        />
      )}
    </RemotionStage>
  );
};

const AiDetectionBanner = () => (
  <div className="glass-card p-4 border-primary/20 bg-gradient-to-r from-primary/10 via-white/80 to-sky-100/60 overflow-hidden relative">
    <div className="absolute inset-y-0 left-0 w-1 bg-gradient-primary" />
    <div className="absolute -right-10 -top-12 w-40 h-40 rounded-full bg-primary/15 blur-3xl" />
    <div className="relative flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-glow animate-pulse">
          <Sparkles className="w-4 h-4 text-primary-foreground" />
        </div>
        <div className="min-w-0">
          <div className="text-sm font-semibold text-foreground">AI 自动发现：抖音渠道增长最快，但退款率同步抬升</div>
          <div className="text-[11px] text-muted-foreground mt-1 truncate">已定位 3 个高关注商品、2 个异常订单类型，建议优先检查短视频成交链路。</div>
        </div>
      </div>
      <div className="hidden xl:grid grid-cols-3 gap-2 text-xs">
        <div className="rounded-xl border border-success/20 bg-success/10 px-3 py-2">
          <div className="text-[10px] text-muted-foreground">机会点</div>
          <div className="font-semibold text-success mt-0.5">抖音 +15.2%</div>
        </div>
        <div className="rounded-xl border border-warning/20 bg-warning/10 px-3 py-2">
          <div className="text-[10px] text-muted-foreground">风险点</div>
          <div className="font-semibold text-warning mt-0.5">退款率上升</div>
        </div>
        <div className="rounded-xl border border-primary/20 bg-primary/10 px-3 py-2">
          <div className="text-[10px] text-muted-foreground">下一步</div>
          <div className="font-semibold text-primary mt-0.5">生成处理建议</div>
        </div>
      </div>
    </div>
  </div>
);

const adToneClassName = {
  primary: "from-primary/15 to-sky-50/80 border-primary/20 text-primary",
  success: "from-success/15 to-emerald-50/80 border-success/20 text-success",
  warning: "from-warning/15 to-amber-50/80 border-warning/20 text-warning",
};

const AdMetricCard = ({ metric, onOpen }: { metric: AdMetric; onOpen: () => void }) => {
  const Icon = metric.icon;

  return (
    <button
      type="button"
      className={`motion-card rounded-2xl border bg-gradient-to-br p-4 text-left shadow-soft hover:shadow-glow transition-all ${adToneClassName[metric.tone]}`}
      onClick={onOpen}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="w-9 h-9 rounded-xl bg-white/75 flex items-center justify-center shadow-soft">
          <Icon className="w-4 h-4" />
        </div>
        <span className="text-[11px] px-2 py-1 rounded-md bg-white/70 font-semibold">{metric.delta}</span>
      </div>
      <div className="mt-4 text-xs text-muted-foreground">{metric.subtitle}</div>
      <div className="mt-1 text-2xl font-bold tracking-tight text-foreground">{metric.value}</div>
      <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
        <span>{metric.title}</span>
        <span>查看详情</span>
      </div>
    </button>
  );
};

const RevenueHeroCard = ({
  kpi,
  ordersKpi,
  refundKpi,
  active,
  onOpen,
  remotionFrame,
  fps,
}: {
  kpi: KpiItem;
  ordersKpi: KpiItem;
  refundKpi: KpiItem;
  active: boolean;
  onOpen: () => void;
  remotionFrame?: number;
  fps?: number;
}) => {
  const Icon = kpi.icon;
  const revenueValue = parseKpiValue(kpi.value);
  const orderValue = parseKpiValue(ordersKpi.value) || 1;
  const refundValue = parseKpiValue(refundKpi.value);
  const netProfit = revenueValue * 0.136;
  const averageOrderValue = revenueValue / orderValue;
  const refundRatio = revenueValue > 0 ? (refundValue / revenueValue) * 100 : 0;

  const highlights = [
    { label: "扣税后利润", value: formatCompactCurrency(netProfit), tone: "text-success" },
    { label: "客单价", value: formatCompactCurrency(averageOrderValue), tone: "text-foreground" },
    { label: "主力平台", value: "抖音 35.8%", tone: "text-primary" },
    { label: "退款占比", value: `${refundRatio.toFixed(2)}%`, tone: "text-warning" },
  ];

  return (
    <button
      type="button"
      className="glass-card motion-card kpi-card p-5 relative overflow-hidden text-left min-h-[190px] w-full h-full border-primary/20 hover:shadow-glow transition-all"
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        event.stopPropagation();
        onOpen();
      }}
    >
      <div className="absolute -right-16 -top-20 w-52 h-52 rounded-full bg-primary/10 blur-2xl" />
      <div className="absolute right-6 top-6 text-[11px] rounded-lg bg-success/10 px-2 py-1 font-semibold text-success">
        经营主指标
      </div>
      <div className="relative flex items-start gap-4">
        <div className={`w-12 h-12 rounded-2xl ${kpi.grad} flex items-center justify-center shadow-glow`}>
          <Icon className="w-5 h-5 text-primary-foreground" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <div className="text-xs text-muted-foreground">{kpi.label}</div>
            <span className={`text-xs flex items-center gap-0.5 font-semibold ${kpi.up ? "text-success" : "text-destructive"}`}>
              {kpi.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {kpi.delta}
            </span>
          </div>
          <CountUpText
            className="mt-1 block text-4xl font-bold tracking-tight text-foreground"
            value={kpi.value}
            active={active}
            duration={760}
            remotionFrame={remotionFrame}
            fps={fps}
          />
          <div className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
            今日成交额保持增长，AI 已接入电子税务局，自动核算税后利润、退款压力和平台贡献。
          </div>
        </div>
      </div>
      <div className="relative mt-4 grid grid-cols-4 gap-2">
        {highlights.map((item) => (
          <div key={item.label} className="rounded-xl border border-border/60 bg-white/65 px-3 py-2">
            <div className="text-[10px] text-muted-foreground">{item.label}</div>
            <div className={`mt-1 text-sm font-bold ${item.tone}`}>{item.value}</div>
          </div>
        ))}
      </div>
    </button>
  );
};

const ProfitQualityCard = ({
  revenueKpi,
  refundKpi,
  onOpen,
}: {
  revenueKpi: KpiItem;
  refundKpi: KpiItem;
  onOpen: () => void;
}) => {
  const revenueValue = parseKpiValue(revenueKpi.value);
  const refundValue = parseKpiValue(refundKpi.value);
  const netRate = 13.6;
  const refundErosion = revenueValue > 0 ? (refundValue / revenueValue) * 100 : 0;
  const adCostRatio = 6.8;
  const score = Math.max(68, Math.min(96, Math.round(92 - refundErosion * 2.3 - adCostRatio * 0.45 + netRate * 0.32)));

  return (
    <button
      type="button"
      className="glass-card motion-card kpi-card relative min-h-[190px] w-full h-full overflow-hidden p-5 text-left border-primary/20 hover:shadow-glow transition-all"
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        event.stopPropagation();
        onOpen();
      }}
    >
      <div className="absolute -right-12 -top-14 h-40 w-40 rounded-full bg-success/15 blur-3xl" />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <div className="text-xs text-muted-foreground">利润质量评分</div>
          <div className="mt-1 text-sm font-semibold text-foreground">成交增长是否健康</div>
        </div>
        <span className="rounded-lg bg-success/10 px-2 py-1 text-[11px] font-semibold text-success">健康</span>
      </div>

      <div className="relative mt-4 flex items-center gap-4">
        <div
          className="grid h-24 w-24 shrink-0 place-items-center rounded-full shadow-soft"
          style={{
            background: `conic-gradient(hsl(var(--primary)) ${score * 3.6}deg, hsl(var(--muted)) 0deg)`,
          }}
        >
          <div className="grid h-20 w-20 place-items-center rounded-full bg-white">
            <div className="text-center">
              <div className="text-3xl font-bold tracking-tight text-primary">{score}</div>
              <div className="text-[10px] text-muted-foreground">/ 100</div>
            </div>
          </div>
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          {[
            { label: "净利率", value: `${netRate.toFixed(1)}%`, tone: "text-success" },
            { label: "退款侵蚀", value: `${refundErosion.toFixed(2)}%`, tone: "text-warning" },
            { label: "投放消耗占比", value: `${adCostRatio.toFixed(1)}%`, tone: "text-primary" },
          ].map((item) => (
            <div key={item.label} className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-white/65 px-3 py-2">
              <span className="text-[10px] text-muted-foreground">{item.label}</span>
              <span className={`text-sm font-bold ${item.tone}`}>{item.value}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="relative mt-3 rounded-xl border border-primary/10 bg-primary/5 px-3 py-2 text-[11px] leading-relaxed text-muted-foreground">
        AI 判断：可继续放量，但需控制拼多多退款与低 ROI 计划。
      </div>
    </button>
  );
};

const getProfitQualityStats = (revenueKpi: KpiItem, refundKpi: KpiItem) => {
  const revenueValue = parseKpiValue(revenueKpi.value);
  const refundValue = parseKpiValue(refundKpi.value);
  const grossProfit = revenueValue * 0.318;
  const adCost = revenueValue * 0.068;
  const platformFee = revenueValue * 0.043;
  const taxPayment = revenueValue * 0.052;
  const fulfillmentCost = revenueValue * 0.071;
  const netProfit = revenueValue * 0.136;
  const netRate = 13.6;
  const refundErosion = revenueValue > 0 ? (refundValue / revenueValue) * 100 : 0;
  const adCostRatio = 6.8;
  const score = Math.max(68, Math.min(96, Math.round(92 - refundErosion * 2.3 - adCostRatio * 0.45 + netRate * 0.32)));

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
  { platform: "抖音", score: 81, profit: "¥ 83,520", netRate: "12.8%", risk: "投放偏高", advice: "精选计划放量" },
  { platform: "拼多多", score: 69, profit: "¥ 21,572", netRate: "8.4%", risk: "退款侵蚀", advice: "减少低利 SKU" },
];

const ProfitQualityDetailOverlay = ({
  revenueKpi,
  refundKpi,
  onClose,
}: {
  revenueKpi: KpiItem;
  refundKpi: KpiItem;
  onClose: () => void;
}) => {
  const stats = useMemo(() => getProfitQualityStats(revenueKpi, refundKpi), [refundKpi, revenueKpi]);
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
              <span className="rounded-lg bg-success/10 px-2 py-1 text-[11px] font-semibold text-success">健康</span>
            </div>
            <div className="relative mt-5 flex items-center gap-5">
              <div
                className="grid h-32 w-32 shrink-0 place-items-center rounded-full shadow-soft"
                style={{ background: `conic-gradient(hsl(var(--primary)) ${stats.score * 3.6}deg, hsl(var(--muted)) 0deg)` }}
              >
                <div className="grid h-24 w-24 place-items-center rounded-full bg-white">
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
          {profitPlatformQuality.map((item) => (
            <div key={item.platform} className="rounded-2xl border border-border/60 bg-white/85 p-4 shadow-soft">
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold text-foreground">{item.platform}</div>
                <span className={`text-[11px] font-semibold px-2 py-1 rounded-md ${item.score >= 80 ? "bg-success/10 text-success" : "bg-warning/10 text-warning"}`}>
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
                当前成交增长质量整体健康，税后净利率保持在 13.6%。系统已接入电子税务局自动测算应缴税款，避免只看成交额而忽略税后真实利润。主要风险来自拼多多退款侵蚀和抖音部分计划投放消耗偏高，建议继续加大高 ROI 抖音素材和淘宝税后利润款，同时压缩低利 SKU 与高退款商品的曝光。
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2">
                <InsightPill label="最优动作" value="保留抖音高 ROI 计划，淘宝税后利润款继续承接。" />
                <InsightPill label="税务能力" value="自动同步电子税务局口径，实时测算应缴税款与税后利润。" />
                <InsightPill label="预期结果" value="维持成交增长的同时，把税后净利率稳定在 13% 以上。" />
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
  <button
    type="button"
    className="motion-card rounded-2xl border border-primary/20 bg-gradient-to-br from-white via-primary/5 to-sky-50/90 p-4 text-left shadow-soft hover:shadow-glow transition-all overflow-hidden relative"
    onClick={onOpen}
  >
    <div className="absolute -right-10 -top-12 w-40 h-40 rounded-full bg-primary/15 blur-3xl" />
    <div className="relative flex items-start justify-between gap-4">
      <div>
        <div className="text-xs text-muted-foreground">{metric.subtitle}</div>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-4xl font-bold text-primary tracking-tight">{metric.value}</span>
          <span className="text-xs font-semibold text-success">{metric.delta}</span>
        </div>
      </div>
      <span className="text-[11px] px-2 py-1 rounded-md bg-primary/10 text-primary font-semibold">总 ROI</span>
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
  </button>
);

const AdMetricDetailOverlay = ({ metric, tick, onClose }: { metric: AdMetric; tick: number; onClose: () => void }) => {
  const Icon = metric.icon;
  const platformStats = useMemo(() => getAdPlatformStats(metric, tick), [metric, tick]);

  return (
    <div className="kpi-detail-layer" role="dialog" aria-modal="true" aria-label={`${metric.title}详情`} onClick={onClose}>
      <div className="kpi-detail-backdrop" />
      <div className="kpi-detail-card" onClick={(event) => event.stopPropagation()}>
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
          </div>
        </div>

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
              <div key={item.platform} className="rounded-2xl border border-border/60 bg-background/85 p-4 shadow-soft">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-semibold text-foreground">{item.platform}</div>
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
  const minuteTrendData = useMemo(() => getMinuteTrendData(kpi, tick), [kpi, tick]);
  const totalHighlights = useMemo(() => getTotalHighlights(kpi, details, minuteTrendData), [details, kpi, minuteTrendData]);
  const aiInsight = useMemo(() => getAiInsight(kpi, details), [details, kpi]);

  return (
    <div className="kpi-detail-layer" role="dialog" aria-modal="true" aria-label={`${kpi.label}详细数据`} onClick={onClose}>
      <div className="kpi-detail-backdrop" />
      <div className="kpi-detail-card" onClick={(event) => event.stopPropagation()}>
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
            <div className="relative mt-5 grid grid-cols-2 gap-2">
              {totalHighlights.map((item) => (
                <div key={item.label} className="rounded-xl border border-white/70 bg-white/65 px-3 py-2 shadow-soft">
                  <div className="text-[10px] text-muted-foreground">{item.label}</div>
                  <div className="mt-1 text-sm font-semibold text-foreground truncate">{item.value}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-border/60 bg-white/70 p-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold text-foreground">每 5 分钟变量</div>
                <div className="text-[11px] text-muted-foreground mt-1">区间变化量波动记录</div>
              </div>
              <span className="text-[11px] font-semibold text-primary bg-primary/10 px-2 py-1 rounded-md">实时</span>
            </div>
            <div className="mt-4 h-[132px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={minuteTrendData} margin={{ top: 8, right: 6, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="detailMinuteTrend" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="minute" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                  <YAxis hide domain={["dataMin", "dataMax"]} />
                  <Tooltip
                    formatter={(value: number) => [formatTrendDeltaValue(Number(value), kpi), `${kpi.label}变化量`]}
                    contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))", fontSize: 12 }}
                  />
                  <Area type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2.5} fill="url(#detailMinuteTrend)" dot={{ r: 3 }} activeDot={{ r: 4 }} isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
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

        <div className="mt-4 grid grid-cols-4 gap-3">
          {details.map((item) => (
            <div key={item.platform} className="rounded-2xl border border-border/60 bg-white/85 p-4 shadow-soft">
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold text-foreground">{item.platform}</div>
                <span className="text-[11px] font-semibold text-success bg-success/10 px-2 py-1 rounded-md">{item.delta}</span>
              </div>
              <div className="mt-3 text-xl font-bold text-primary tracking-tight">{item.value}</div>
              <div className="mt-4 space-y-2">
                <PlatformRow label="订单" value={`${item.orders.toLocaleString()} 单`} />
                <PlatformRow label="转化率" value={item.conversion} />
                <PlatformRow label="退款率" value={item.refundRate} />
                <PlatformRow label="流量" value={`${item.traffic.toLocaleString()} UV`} />
              </div>
            </div>
          ))}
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

const InsightPill = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-xl border border-white/70 bg-white/70 px-3 py-2 shadow-soft">
    <div className="text-[10px] text-primary font-semibold">{label}</div>
    <div className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{value}</div>
  </div>
);

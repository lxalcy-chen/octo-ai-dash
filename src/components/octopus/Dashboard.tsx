import {
  Activity,
  AlertTriangle,
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  DollarSign,
  Layers,
  LineChart as LineIcon,
  Maximize2,
  Pause,
  Play,
  Shield,
  ShoppingBag,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import { MouseEvent, useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CountUpText, MotionSection, RemotionStage } from "./remotionMotion";
import { DashboardMotionProps, useDashboardMotion } from "./remotionTimeline";

const kpis = [
  { label: "GMV", value: "7740.00", unit: "万", prefix: "¥", icon: DollarSign, delta: "+14.8%", up: true, prev: "上期 ¥6742.51万", core: true },
  { label: "净销售额", value: "7275.60", unit: "万", prefix: "¥", icon: LineIcon, delta: "+14.8%", up: true, prev: "上期 ¥6337.96万", core: true },
  { label: "订单量", value: "128,500", unit: "单", prefix: "", icon: ShoppingBag, delta: "+14.8%", up: true, prev: "上期 111,957单", core: true },
  { label: "客单价", value: "60.23", unit: "", prefix: "¥", icon: Users, delta: "+0.1%", up: true, prev: "上期 ¥60.21", core: true },
  { label: "净销售成本", value: "4365.36", unit: "万", prefix: "¥", icon: Coins, delta: "+14.8%", up: true, prev: "上期 ¥3802.78万" },
  { label: "退款金额", value: "464.40", unit: "万", prefix: "¥", icon: Maximize2, delta: "+14.8%", up: false, prev: "上期 ¥404.55万" },
  { label: "退款率", value: "6.0", unit: "%", prefix: "", icon: Shield, delta: "+0%", up: true, prev: "上期 6.0%" },
  { label: "毛利", value: "2910.24", unit: "万", prefix: "¥", icon: DollarSign, delta: "+14.8%", up: true, prev: "上期 ¥2535.18万" },
  { label: "毛利率", value: "40.0", unit: "%", prefix: "", icon: CheckCircle2, delta: "+0%", up: true, prev: "上期 40.0%" },
  { label: "净利润", value: "513.84", unit: "万", prefix: "¥", icon: Layers, delta: "+27.5%", up: true, prev: "上期 ¥403.04万" },
  { label: "净利率", value: "7.0", unit: "%", prefix: "", icon: Activity, delta: "+1.1%", up: true, prev: "上期 5.9%" },
  { label: "复购率", value: "32.4", unit: "%", prefix: "", icon: Users, delta: "+2.1%", up: true, prev: "上期 30.3%" },
];

const kpiFocusIds = [
  "kpi-gmv",
  "kpi-net-sales",
  "kpi-orders",
  "kpi-customer-value",
  "kpi-net-sales-cost",
  "kpi-refund-amount",
  "kpi-refund-rate",
  "kpi-gross-profit",
  "kpi-gross-margin",
  "kpi-net-profit",
  "kpi-net-profit-rate",
  "kpi-repurchase-rate",
];

const dashboardFocusSequence = [
  "kpi-gmv",
  "kpi-net-sales",
  "kpi-orders",
  "kpi-customer-value",
  "kpi-net-profit",
  "sales-trend",
  "cost-structure",
  "goals",
];

const stableNoise = (index: number, salt = 0) => {
  const x = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const trendData = Array.from({ length: 14 }, (_, index) => ({
  day: `5/${index + 1}`,
  GMV: Math.round(450 + Math.sin(index / 2) * 120 + stableNoise(index, 1) * 80),
  净销售额: Math.round(420 + Math.cos(index / 2) * 100 + stableNoise(index, 2) * 60),
}));

type PlatformData = {
  platform: string;
  value: string;
  orders: number;
  conversion: string;
  refundRate: string;
  traffic: number;
  delta: string;
};

const platformNames = ["淘宝", "京东", "抖音", "拼多多"];

const parseKpiNumber = (value: string) => Number(value.replace(/,/g, "")) || 0;

const formatKpiNumber = (value: number, template: string) => {
  const decimals = template.includes(".") ? template.split(".")[1].length : 0;
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
};

const growKpis = (items: typeof kpis, tick: number) =>
  items.map((kpi, index) => {
    const currentValue = parseKpiNumber(kpi.value);
    const multiplier = 1 + ((index % 4) + 1) * 0.0018 + tick * 0.00015;
    return {
      ...kpi,
      value: formatKpiNumber(currentValue * multiplier, kpi.value),
    };
  });

const costs = [
  { label: "推广费", value: "¥928.80万", pct: "12.0%", color: "from-blue-500 to-blue-400" },
  { label: "达人佣金", value: "¥619.20万", pct: "8.0%", color: "from-sky-500 to-cyan-400" },
  { label: "发货费", value: "¥384.00万", pct: "5.0%", color: "from-cyan-500 to-teal-400" },
  { label: "平台服务费", value: "¥464.40万", pct: "6.0%", color: "from-indigo-500 to-blue-400" },
  { label: "总费用", value: "¥2396.40万", pct: "31.0%", color: "from-violet-500 to-indigo-500" },
];

const goals = [
  { title: "月度GMV目标", value: "¥6120.00万", target: "目标: ¥8500.00万", pct: 72, status: "达标", percent: "72%", remain: "剩余 22天", daily: "日均需 ¥108.18万", color: "bg-gradient-primary" },
  { title: "月度净利目标", value: "¥782.00万", target: "目标: ¥1250.00万", pct: 62.6, status: "未达标", percent: "62.6%", remain: "剩余 22天", daily: "日均需 ¥21.27万", gap: "缺口 ¥468.00万", warn: "退款率偏高 + 推广费用超支", color: "bg-gradient-to-r from-amber-500 to-orange-400" },
  { title: "季度订单量目标", value: "31.20万", target: "目标: 45.00万", pct: 69.3, status: "达标", percent: "69.3%", remain: "剩余 52天", daily: "日均需 2,654", color: "bg-gradient-primary" },
  { title: "年度毛利率目标", value: "38.50%", target: "目标: 42.00%", pct: 91.7, status: "未达标", percent: "91.7%", remain: "剩余 236天", daily: "日均需 0.015%", gap: "缺口 3.5%", warn: "原材料成本上升", color: "bg-gradient-to-r from-amber-500 to-orange-400" },
];

const remotionProgress = (frame: number | undefined, start: number, end: number) => {
  if (typeof frame !== "number") return undefined;
  const raw = Math.max(0, Math.min(1, (frame - start) / Math.max(1, end - start)));
  return 1 - Math.pow(1 - raw, 3);
};

export const Dashboard = (motionProps: DashboardMotionProps = {}) => {
  const motion = useDashboardMotion({
    ...motionProps,
    sequence: dashboardFocusSequence,
  });
  const isRemotion = typeof motionProps.remotionFrame === "number";
  const [liveKpis, setLiveKpis] = useState(kpis);
  const [dataTick, setDataTick] = useState(0);
  const [selectedKpiIndex, setSelectedKpiIndex] = useState<number | null>(null);
  const selectedKpi = selectedKpiIndex === null ? null : liveKpis[selectedKpiIndex];
  const selectedKpiDetails = useMemo(
    () => (selectedKpi ? getPlatformDetails(selectedKpi, dataTick) : []),
    [dataTick, selectedKpi]
  );
  const chartProgress = remotionProgress(motionProps.remotionFrame, 18, 82);
  const focusProgress = remotionProgress(motionProps.remotionFrame, 150, 190);
  const fillProgress = remotionProgress(motionProps.remotionFrame, 155, 198);

  useEffect(() => {
    if (isRemotion) return;

    const timer = window.setInterval(() => {
      setDataTick((currentTick) => {
        const nextTick = currentTick + 1;
        setLiveKpis((currentKpis) => growKpis(currentKpis, nextTick));
        return nextTick;
      });
    }, 5000);

    return () => window.clearInterval(timer);
  }, [isRemotion]);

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
      <div
        className="p-6 space-y-5 animate-fade-in dashboard-canvas"
        style={{
          ["--chart-progress" as string]: chartProgress,
          ["--chart-dashoffset" as string]: `${(1 - (chartProgress ?? 1)) * 900}px`,
          ["--chart-area-opacity" as string]: (chartProgress ?? 1) * 0.88,
          ["--chart-glow" as string]: `${3 + (chartProgress ?? 1) * 5}px`,
          ["--focus-progress" as string]: focusProgress,
          ["--focus-primary-alpha" as string]: (focusProgress ?? 0) * 0.09,
          ["--focus-sweep-alpha" as string]: (focusProgress ?? 0) * 0.13,
          ["--fill-progress" as string]: fillProgress,
        }}
      >
        <div className="flex items-center gap-2">
          <button className="px-3 py-1.5 text-xs rounded-lg border border-border/60 text-muted-foreground hover:bg-muted/60">+ 新建对话</button>
          <button className="px-3 py-1.5 text-xs rounded-lg bg-accent text-primary font-medium flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            AI全域经营总览
            <span className="ml-1 text-muted-foreground hover:text-foreground">×</span>
          </button>
          <button
            className="ml-auto px-3 py-1.5 text-xs rounded-lg border border-primary/20 bg-primary/5 text-primary font-medium flex items-center gap-1.5 hover:bg-primary/10 transition-all"
            onClick={() => motion.setLocalPresentationMode(!motion.isPresenting)}
            data-remotion-control="presentation-mode"
          >
            {motion.isPresenting ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            Presentation
          </button>
        </div>

        <MotionSection id="filters" index={0} {...sectionProps}>
          <div className="glass-card p-4 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-primary flex items-center justify-center shadow-soft">
                <Calendar className="w-4 h-4 text-primary-foreground" />
              </div>
              <div className="flex items-center gap-2 text-sm">
                <div className="px-3 py-1.5 rounded-lg bg-muted/60 text-foreground font-medium">2026/05/01</div>
                <span className="text-muted-foreground">~</span>
                <div className="px-3 py-1.5 rounded-lg bg-muted/60 text-foreground font-medium">2026/05/09</div>
              </div>
            </div>
            <div className="flex items-center gap-5 text-xs">
              <FilterPill label="平台" value="全部" />
              <FilterPill label="店铺" value="全部店铺" />
              <FilterPill label="对比时间" value="2025年" extra="2026年" />
            </div>
          </div>
        </MotionSection>

        <div className="grid grid-cols-6 gap-4">
          {liveKpis.slice(0, 4).map((kpi, index) => (
            <MotionSection key={kpi.label} id={kpiFocusIds[index]} index={index + 1} {...sectionProps}>
              <CoreKpi
                kpi={kpi}
                isFocused={motion.activeFocusId === kpiFocusIds[index]}
                remotionFrame={motionProps.remotionFrame}
                remotionFps={motionProps.remotionFps}
                onOpen={(event) => {
                  event.stopPropagation();
                  setSelectedKpiIndex(index);
                }}
              />
            </MotionSection>
          ))}
          {liveKpis.slice(4, 6).map((kpi, index) => (
            <MotionSection key={kpi.label} id={kpiFocusIds[index + 4]} index={index + 5} {...sectionProps}>
              <SecondaryKpi
                kpi={kpi}
                isFocused={motion.activeFocusId === kpiFocusIds[index + 4]}
                remotionFrame={motionProps.remotionFrame}
                remotionFps={motionProps.remotionFps}
                onOpen={(event) => {
                  event.stopPropagation();
                  setSelectedKpiIndex(index + 4);
                }}
              />
            </MotionSection>
          ))}
          {liveKpis.slice(6, 12).map((kpi, index) => (
            <MotionSection key={kpi.label} id={kpiFocusIds[index + 6]} index={index + 7} {...sectionProps}>
              <SecondaryKpi
                kpi={kpi}
                isFocused={motion.activeFocusId === kpiFocusIds[index + 6]}
                remotionFrame={motionProps.remotionFrame}
                remotionFps={motionProps.remotionFps}
                onOpen={(event) => {
                  event.stopPropagation();
                  setSelectedKpiIndex(index + 6);
                }}
              />
            </MotionSection>
          ))}
        </div>

        <MotionSection id="sales-trend" index={13} {...sectionProps}>
          <div className="glass-card p-5">
            <PanelHeader icon={LineIcon} title="销售趋势" subtitle="近14天 GMV 与净销售额走势" />
            <div className="h-56 chart-reveal">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 8, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gmv" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="net" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(var(--primary-glow))" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="hsl(var(--primary-glow))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 12, fontSize: 12 }} />
                  <Area type="monotone" dataKey="GMV" stroke="hsl(var(--primary))" strokeWidth={2.5} fill="url(#gmv)" isAnimationActive={!isRemotion} animationDuration={1200} animationEasing="ease-out" />
                  <Area type="monotone" dataKey="净销售额" stroke="hsl(var(--primary-glow))" strokeWidth={2} fill="url(#net)" isAnimationActive={!isRemotion} animationDuration={1350} animationEasing="ease-out" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </MotionSection>

        <MotionSection id="cost-structure" index={14} {...sectionProps}>
          <div className="glass-card p-5">
            <PanelHeader icon={DollarSign} title="费用结构" subtitle="各项费用及占GMV比例" tone="from-blue-500 to-cyan-400" />
            <div className="grid grid-cols-5 gap-3">
              {costs.map((cost, index) => (
                <CostCard key={cost.label} cost={cost} index={index} />
              ))}
            </div>
          </div>
        </MotionSection>

        <MotionSection id="goals" index={15} {...sectionProps}>
          <div className="glass-card p-5">
            <PanelHeader icon={Clock} title="经营目标追踪" subtitle="2/4 达标" tone="from-orange-500 to-amber-400" />
            <div className="grid grid-cols-4 gap-3">
              {goals.map((goal, index) => (
                <GoalCard key={goal.title} goal={goal} index={index} />
              ))}
            </div>
          </div>
        </MotionSection>

      </div>
      {selectedKpi && (
        <KpiDetailOverlay
          kpi={selectedKpi}
          details={selectedKpiDetails}
          tick={dataTick}
          onClose={() => setSelectedKpiIndex(null)}
        />
      )}
    </RemotionStage>
  );
};

const FilterPill = ({ label, value, extra }: { label: string; value: string; extra?: string }) => (
  <div className="flex items-center gap-2">
    <span className="text-muted-foreground">{label}</span>
    <button className="px-3 py-1.5 rounded-lg border border-border/60 bg-card text-foreground font-medium flex items-center gap-1.5 min-w-[110px] justify-between">
      {value}
      <TrendingDown className="w-3 h-3 text-muted-foreground rotate-[-90deg]" />
    </button>
    {extra && (
      <>
        <span className="text-muted-foreground text-[10px]">vs</span>
        <button className="px-3 py-1.5 rounded-lg border border-border/60 bg-card text-foreground font-medium flex items-center gap-1.5 min-w-[90px] justify-between">
          {extra}
          <TrendingDown className="w-3 h-3 text-muted-foreground rotate-[-90deg]" />
        </button>
      </>
    )}
  </div>
);

const AiBadge = () => (
  <button className="text-[11px] px-2 py-1 rounded-md border border-primary/30 text-primary bg-primary/5 flex items-center gap-1 hover:bg-primary/10 transition-colors">
    <Sparkles className="w-3 h-3" />
    AI
  </button>
);

const PanelHeader = ({
  icon: Icon,
  title,
  subtitle,
  tone = "from-primary to-cyan-400",
}: {
  icon: typeof LineIcon;
  title: string;
  subtitle: string;
  tone?: string;
}) => (
  <div className="flex items-center justify-between mb-4">
    <div className="flex items-center gap-2">
      <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${tone} flex items-center justify-center`}>
        <Icon className="w-4 h-4 text-white" />
      </div>
      <div>
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
        <p className="text-[11px] text-muted-foreground">{subtitle}</p>
      </div>
    </div>
    <AiBadge />
  </div>
);

type KpiItem = (typeof kpis)[number];

const getPlatformDetails = (kpi: KpiItem, tick: number): PlatformData[] => {
  const baseValue = parseKpiNumber(kpi.value);
  const total = baseValue || 100;
  const weights = [0.34, 0.28, 0.22, 0.16];

  return platformNames.map((platform, index) => {
    const platformValue = total * weights[index] * (1 + tick * 0.006 + index * 0.014);
    return {
      platform,
      value: `${kpi.prefix}${formatKpiNumber(platformValue, kpi.value)}${kpi.unit}`,
      orders: Math.round(8600 + total * (0.38 + index * 0.08) + tick * (120 + index * 18)),
      conversion: `${(3.2 + index * 0.42 + tick * 0.03).toFixed(2)}%`,
      refundRate: `${(2.4 + index * 0.28 + tick * 0.018).toFixed(2)}%`,
      traffic: Math.round(56000 + total * (1.8 + index * 0.32) + tick * (760 + index * 90)),
      delta: `+${(8.6 + index * 1.7 + tick * 0.22).toFixed(1)}%`,
    };
  });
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

  return (
    <div className="kpi-detail-layer" role="dialog" aria-modal="true" aria-label={`${kpi.label}详细数据`} onClick={onClose}>
      <div className="kpi-detail-backdrop" />
      <div className="kpi-detail-card" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-glow">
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
            <div className="mt-2 flex items-baseline gap-1 relative">
              {kpi.prefix && <span className="text-xl font-semibold text-primary">{kpi.prefix}</span>}
              <CountUpText className="text-5xl font-bold tracking-tight text-primary" value={kpi.value} active duration={760} />
              {kpi.unit && <span className="text-sm text-muted-foreground">{kpi.unit}</span>}
            </div>
            <div className="mt-4 flex items-center gap-2 text-xs relative">
              <span className={`flex items-center gap-1 font-semibold ${kpi.up ? "text-success" : "text-destructive"}`}>
                {kpi.up ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                {kpi.delta}
              </span>
              <span className="text-muted-foreground">{kpi.prev}</span>
            </div>
          </div>

          <div className="rounded-2xl border border-border/60 bg-white/70 p-5">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold text-foreground">增长状态</div>
              <BarChart3 className="w-4 h-4 text-primary" />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <DetailStat label="刷新频率" value="5秒" />
              <DetailStat label="增长轮次" value={`${tick}次`} />
              <DetailStat label="平台数量" value={`${details.length}个`} />
              <DetailStat label="数据来源" value="电商平台" />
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

const DetailStat = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-xl border border-border/60 bg-background/80 p-3">
    <div className="text-[11px] text-muted-foreground">{label}</div>
    <div className="mt-1 text-sm font-semibold text-foreground">{value}</div>
  </div>
);

const PlatformRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-center justify-between gap-3 text-xs">
    <span className="text-muted-foreground">{label}</span>
    <span className="font-semibold text-foreground text-right">{value}</span>
  </div>
);

const CoreKpi = ({
  kpi,
  isFocused = false,
  remotionFrame,
  remotionFps = 30,
  onOpen,
}: {
  kpi: KpiItem;
  isFocused?: boolean;
  remotionFrame?: number;
  remotionFps?: number;
  onOpen?: (event: MouseEvent<HTMLDivElement>) => void;
}) => {
  const Icon = kpi.icon;
  return (
    <div className="motion-card kpi-card relative overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-br from-white via-blue-50/70 to-sky-100/50 p-4 shadow-card hover:shadow-glow transition-all" onClick={onOpen}>
      <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-gradient-primary opacity-15 blur-2xl kpi-orbit" />
      <div className="flex items-center justify-between mb-3 relative">
        <div className="text-sm text-foreground/80 font-medium">{kpi.label}</div>
        <div className="flex items-center gap-1">
          <div className="w-7 h-7 rounded-lg bg-gradient-primary flex items-center justify-center shadow-soft">
            <Icon className="w-3.5 h-3.5 text-primary-foreground" />
          </div>
          <AiBadge />
        </div>
      </div>
      <div className="flex items-baseline gap-1 mb-2 relative">
        {kpi.prefix && <span className="text-base font-semibold text-foreground">{kpi.prefix}</span>}
        <CountUpText
          className="text-3xl font-bold tracking-tight bg-gradient-primary bg-clip-text text-transparent"
          value={kpi.value}
          active={isFocused}
          duration={760}
          remotionFrame={remotionFrame}
          startFrame={150}
          fps={remotionFps}
        />
        {kpi.unit && <span className="text-sm text-muted-foreground">{kpi.unit}</span>}
      </div>
      <div className="flex items-center gap-2 text-[11px] relative">
        <span className={`flex items-center gap-0.5 font-medium ${kpi.up ? "text-success" : "text-destructive"}`}>
          {kpi.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {kpi.delta}
        </span>
        <span className="text-muted-foreground">{kpi.prev}</span>
      </div>
    </div>
  );
};

const SecondaryKpi = ({
  kpi,
  isFocused = false,
  remotionFrame,
  remotionFps = 30,
  onOpen,
}: {
  kpi: KpiItem;
  isFocused?: boolean;
  remotionFrame?: number;
  remotionFps?: number;
  onOpen?: (event: MouseEvent<HTMLDivElement>) => void;
}) => {
  const Icon = kpi.icon;
  return (
    <div className="motion-card kpi-card rounded-xl border border-border/60 bg-card/80 p-3.5 hover:border-primary/30 hover:shadow-soft transition-all" onClick={onOpen}>
      <div className="flex items-center justify-between mb-2">
        <div className="text-xs text-muted-foreground">{kpi.label}</div>
        <div className="flex items-center gap-1">
          <div className="w-6 h-6 rounded-md bg-accent flex items-center justify-center">
            <Icon className="w-3 h-3 text-primary" />
          </div>
          <AiBadge />
        </div>
      </div>
      <div className="flex items-baseline gap-1 mb-1.5">
        {kpi.prefix && <span className="text-xs font-medium text-foreground">{kpi.prefix}</span>}
        <CountUpText
          className="text-xl font-bold text-foreground tracking-tight"
          value={kpi.value}
          active={isFocused}
          duration={700}
          remotionFrame={remotionFrame}
          startFrame={215}
          fps={remotionFps}
        />
        {kpi.unit && <span className="text-[11px] text-muted-foreground">{kpi.unit}</span>}
      </div>
      <div className="flex items-center gap-1.5 text-[10px]">
        <span className={`flex items-center gap-0.5 font-medium ${kpi.up ? "text-success" : "text-destructive"}`}>
          {kpi.up ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
          {kpi.delta}
        </span>
        <span className="text-muted-foreground truncate">{kpi.prev}</span>
      </div>
    </div>
  );
};

const CostCard = ({ cost, index }: { cost: (typeof costs)[number]; index: number }) => (
  <div className="rounded-xl border border-border/60 bg-muted/30 p-3.5 motion-card" style={{ ["--motion-delay" as string]: `${index * 80}ms` }}>
    <div className="flex items-center justify-between text-xs mb-1.5">
      <span className="text-muted-foreground">{cost.label}</span>
      <span className="text-primary font-semibold">{cost.pct}</span>
    </div>
    <div className="text-base font-semibold text-foreground mb-2">{cost.value}</div>
    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
      <div className={`h-full rounded-full bg-gradient-to-r ${cost.color} progressive-fill`} style={{ ["--fill-width" as string]: cost.pct }} />
    </div>
  </div>
);

const GoalCard = ({ goal, index }: { goal: (typeof goals)[number]; index: number }) => (
  <div className="rounded-xl border border-border/60 bg-muted/20 p-4 space-y-3 motion-card" style={{ ["--motion-delay" as string]: `${index * 90}ms` }}>
    <div className="flex items-center justify-between">
      <div className="text-xs text-muted-foreground">{goal.title}</div>
      <span className={`text-[10px] px-2 py-0.5 rounded-md flex items-center gap-1 ${goal.status === "达标" ? "bg-success/15 text-success" : "bg-warning/15 text-warning"}`}>
        {goal.status === "达标" ? <CheckCircle2 className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
        {goal.status}
      </span>
    </div>
    <div className="flex items-baseline justify-between">
      <div className="text-lg font-bold text-foreground tracking-tight">{goal.value}</div>
      <div className="text-[10px] text-muted-foreground">{goal.target}</div>
    </div>
    <div className="h-2 bg-muted rounded-full overflow-hidden">
      <div className={`h-full rounded-full ${goal.color} progressive-fill`} style={{ ["--fill-width" as string]: `${goal.pct}%` }} />
    </div>
    <div className="flex items-center justify-between">
      <div className="text-sm font-semibold text-foreground">{goal.percent}</div>
      {goal.gap && <span className="text-[10px] bg-destructive/90 text-destructive-foreground px-2 py-0.5 rounded-md">{goal.gap}</span>}
    </div>
    <div className="flex items-center justify-between text-[10px] text-muted-foreground">
      <span>{goal.remain}</span>
      <span>{goal.daily}</span>
    </div>
    {goal.warn && (
      <div className="flex items-center gap-1 text-[10px] text-warning bg-warning/10 px-2 py-1.5 rounded-md">
        <AlertTriangle className="w-3 h-3" />
        {goal.warn}
      </div>
    )}
  </div>
);

import { useEffect, useMemo, useRef, useState } from "react";
import lottie from "lottie-web";
import type { LucideIcon } from "lucide-react";
import {
  AlertTriangle,
  CalendarDays,
  Check,
  ChevronRight,
  DollarSign,
  FileText,
  Percent,
  Save,
  ShoppingBag,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import {
  dashboardDataPresets,
  DashboardMode,
  DashboardPreset,
  InsightTagType,
  ProfitRankingItem,
  RefundSeverity,
  RefundWarningItem,
  RoiPlatform,
  RoiStatus,
} from "./dashboardDataPresets";

type DashboardV2Props = {
  mode: DashboardMode;
  onOpenReport: () => void;
};

type DetailKind = "ai" | "revenue" | "trend" | "profit" | "metrics" | "roi" | "refund" | "sku";
type MetricTab = "orders" | "visitors" | "refund" | "profit";
type RiskTaskStatus = "idle" | "processing" | "done";
type PlatformBreakdown = RoiPlatform & {
  orderCount: number;
  visitors: number;
  refundAmount: number;
  refundRate: number;
  netProfit: number;
  netMargin: number;
  stateText: string;
};

type PlatformProfitCosts = {
  productCost: number;
  platformFees: number;
  fulfillmentCost: number;
  afterSalesCompensation: number;
  returnDamageCost: number;
  laborOperationCost: number;
  taxAndOtherCost: number;
};

const detailTitle: Record<DetailKind, { title: string; subtitle: string }> = {
  ai: { title: "AI 洞察详情看板", subtitle: "解释当前经营判断、风险来源与建议动作" },
  revenue: { title: "经营主指标详情", subtitle: "拆解成交来源、有效成交、退款侵蚀与利润转化" },
  trend: { title: "成交趋势详情图表", subtitle: "按日观察成交额、退款金额与真实利润变化" },
  profit: { title: "利润结构详情", subtitle: "按真实利润口径拆解成交额、退款、成本、投放、履约、税费与其他费用" },
  metrics: { title: "经营指标详情看板", subtitle: "订单、访客、退款和利润的核心经营指标" },
  roi: { title: "ROI 聚合看板", subtitle: "监控四大平台投放消耗、成交、ROI 与预警状态" },
  refund: { title: "退货预警看板", subtitle: "异常退款 SKU 监控与售后风险分析" },
  sku: { title: "SKU 真实利润排行榜", subtitle: "按 SKU 级真实利润排序，识别高利润与低利润商品" },
};

const formatNumber = (value: number, digits = 0) =>
  value.toLocaleString("zh-CN", { maximumFractionDigits: digits, minimumFractionDigits: digits });

const formatCurrency = (value: number) => `${value < 0 ? "-" : ""}¥ ${formatNumber(Math.abs(value))}`;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const formatYuan = (value: number) => `${value < 0 ? "-¥" : "¥"} ${formatNumber(Math.abs(value))}`;

const publicScenarioLabel = (mode: DashboardMode) =>
  mode === "risk"
    ? { eyebrow: "AI 已识别异常", tag: "重点关注", subtitle: "AI 正在监控 12 项核心指标" }
    : { eyebrow: "AI 巡检正常", tag: "经营健康", subtitle: "稳定增长 · 持续优化中" };

const RevenueLottieBackdrop = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const animation = lottie.loadAnimation({
      autoplay: true,
      container: containerRef.current,
      loop: true,
      path: "/lottie/Financial%20charts%20and%20statistics%20on%20tab%20with%20up%20arrow.json",
      renderer: "svg",
      rendererSettings: { preserveAspectRatio: "xMidYMid slice" },
    });
    return () => animation.destroy();
  }, []);

  return <div ref={containerRef} className="revenue-lottie-backdrop-v2" aria-hidden="true" />;
};

const InsightLottieDecor = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const animation = lottie.loadAnimation({
      autoplay: true,
      container: containerRef.current,
      loop: true,
      path: "/lottie/Data%20Analysis.json",
      renderer: "svg",
      rendererSettings: { preserveAspectRatio: "xMidYMid slice" },
    });
    return () => animation.destroy();
  }, []);

  return <div ref={containerRef} className="insight-lottie-decor-v2" aria-hidden="true" />;
};

export const DashboardV2 = ({ mode, onOpenReport }: DashboardV2Props) => {
  const preset = dashboardDataPresets[mode];
  const scenario = publicScenarioLabel(mode);
  const [activeDetail, setActiveDetail] = useState<DetailKind | null>(null);
  const [activeMetricTab, setActiveMetricTab] = useState<MetricTab>("orders");
  const [riskTaskStatus, setRiskTaskStatus] = useState<RiskTaskStatus>("idle");

  useEffect(() => {
    let resetTimer: ReturnType<typeof window.setTimeout> | undefined;
    const handleRiskTaskStatus = (event: Event) => {
      const status = (event as CustomEvent<{ status?: RiskTaskStatus }>).detail?.status;
      if (status === "processing") {
        if (resetTimer) window.clearTimeout(resetTimer);
        setRiskTaskStatus("processing");
      }
      if (status === "done") {
        setRiskTaskStatus("done");
        resetTimer = window.setTimeout(() => setRiskTaskStatus("idle"), 3000);
      }
    };

    window.addEventListener("ai-risk-task-status", handleRiskTaskStatus);
    return () => {
      window.removeEventListener("ai-risk-task-status", handleRiskTaskStatus);
      if (resetTimer) window.clearTimeout(resetTimer);
    };
  }, []);

  useEffect(() => {
    if (!activeDetail) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveDetail(null);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeDetail]);

  return (
    <section className="dashboard-v2 page-bg-v2 relative h-full overflow-y-auto px-8 py-6 scrollbar-thin">
      <div className={`dashboard-grid-shell-v2 mx-auto max-w-[1180px] transition duration-300 ${activeDetail ? "scale-[0.992] opacity-60 blur-[8px]" : ""}`}>
        <header className="dash-load-stagger flex items-end justify-between gap-6">
          <div>
            <div className={`mb-2 inline-flex rounded-full px-3 py-1 text-[11px] font-bold ${mode === "risk" ? "bg-[#FF8A1F]/10 text-[#D66A00]" : "bg-[#25C46A]/10 text-[#18A957]"}`}>
              {scenario.eyebrow}
            </div>
            <h1 className="text-[30px] font-bold leading-none tracking-tight text-[#10233F]">运营仪表盘</h1>
            <p className="mt-3 text-sm font-semibold text-[#66768F]/75">2026-06-24 · {scenario.subtitle}</p>
          </div>
          <div className="flex items-center gap-2">
            {["今天", "近 7 天", "近 30 天"].map((item, index) => (
              <button
                key={item}
                type="button"
                className={`h-10 rounded-full border px-4 text-xs font-bold shadow-[0_12px_28px_rgba(31,94,180,0.08)] backdrop-blur-xl ${
                  index === 0 ? "border-transparent bg-gradient-to-r from-[#1268F3] to-[#58A9FF] text-white" : "border-[rgba(73,132,255,0.10)] bg-white/76 text-[#66768F]"
                }`}
              >
                {item}
              </button>
            ))}
            <button type="button" className="inline-flex h-10 items-center gap-2 rounded-full border border-[rgba(73,132,255,0.12)] bg-white/80 px-4 text-xs font-bold text-[#1677FF] shadow-[0_12px_28px_rgba(31,94,180,0.08)]">
              <CalendarDays className="h-3.5 w-3.5" />
              2026/06/24
            </button>
            <button
              type="button"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-white/50 bg-gradient-to-r from-[#1268F3] to-[#58A9FF] px-4 text-xs font-bold text-white shadow-[0_16px_32px_-22px_rgba(24,104,240,0.9)] transition hover:-translate-y-0.5"
              onClick={onOpenReport}
            >
              <FileText className="h-3.5 w-3.5" />
              生成报表
              <Sparkles className="h-3.5 w-3.5 opacity-80" />
            </button>
          </div>
        </header>

        <FadeSwap switchKey={mode}>
          <section
            className="dash-load-stagger glass-card-v2 insight-card-v2 mt-[18px] cursor-pointer transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_22px_55px_-34px_rgba(31,94,180,0.45)] active:scale-[0.997]"
            role="button"
            tabIndex={0}
            onClick={() => setActiveDetail("ai")}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") setActiveDetail("ai");
            }}
          >
            <div className="insight-line-v2" />
            <InsightLottieDecor />
            <div className="flex items-start gap-5">
              <div className="grid h-16 w-16 shrink-0 place-items-center">
                <img src="/logo-transparent.png" alt="八爪鱼 AI" className="h-14 w-14 object-contain" />
              </div>
              <div className="relative z-10 min-w-0 flex-1">
                <div className="relative max-w-[760px]">
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-[#1677FF]/10 bg-[#1677FF]/8 px-2.5 py-1 text-[11px] font-bold text-[#1677FF]">
                    <Sparkles className="h-3.5 w-3.5" />
                    AI 洞察
                  </div>
                  <div className="mt-2 text-[21px] font-bold tracking-tight text-[#10233F]">{preset.aiInsightTitle}</div>
                  <p className="mt-1.5 max-w-[650px] text-[13px] font-semibold leading-relaxed text-[#66768F]">{preset.aiInsightDesc}</p>
                  <button type="button" className="absolute right-0 top-[52px] inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#1268F3] to-[#35A6FF] px-5 py-2.5 text-sm font-bold text-white shadow-[0_16px_34px_-22px_rgba(24,104,240,0.95)]">
                    查看详情
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <div className="mt-4 grid grid-cols-3 gap-4">
                    {preset.aiInsightTags.map((tag) => (
                      <InsightBlock key={tag.label} type={tag.type} label={tag.label} value={tag.value} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </FadeSwap>

        <section className="mt-[18px] grid h-[255px] grid-cols-[1fr_1.15fr_0.82fr] gap-[18px]">
          <RevenueCard preset={preset} onClick={() => setActiveDetail("revenue")} />
          <TrendCard preset={preset} onClick={() => setActiveDetail("trend")} />
          <ProfitCard preset={preset} onClick={() => setActiveDetail("profit")} attention={riskTaskStatus !== "idle"} />
        </section>

        <section className="mt-4 grid grid-cols-4 gap-[18px]">
          {[
            { key: "orders" as MetricTab, label: "订单数", value: preset.metrics.orderCount, prefix: "", delta: preset.trends.orderCount, tone: "blue", icon: ShoppingBag, caption: "较昨日" },
            { key: "visitors" as MetricTab, label: "访客数", value: preset.visitors, prefix: "", delta: preset.trends.visitors, tone: "blue", icon: Users, caption: "较昨日" },
            { key: "refund" as MetricTab, label: "今日退款金额", value: preset.metrics.refundAmount, prefix: "¥ ", delta: preset.trends.refundAmount, tone: "orange", icon: AlertTriangle, caption: "较昨日" },
            { key: "profit" as MetricTab, label: "真实利润", value: preset.metrics.netProfit, prefix: "", delta: preset.trends.netProfit, tone: preset.metrics.netProfit < 0 ? "red" : "green", icon: Percent, caption: "较昨日" },
          ].map((item, index) => {
            const { key: metricKey, ...cardProps } = item;
            return (
              <SmallKpiCard
                key={`${mode}-${metricKey}`}
                {...cardProps}
                data={preset.chart.map((point) =>
                  metricKey === "orders"
                    ? Math.round((point.grossSales / preset.metrics.avgOrderValue) * (0.96 + index * 0.01) * (point.date === "06-20" || point.date === "06-22" ? 0.985 : point.date === "06-23" ? 1.01 : 1))
                    : metricKey === "visitors"
                      ? Math.round((point.grossSales / preset.metrics.grossSales) * preset.visitors * (point.date === "06-19" || point.date === "06-23" ? 1.025 : point.date === "06-21" ? 0.975 : 1))
                      : metricKey === "refund"
                        ? point.refundAmount
                        : point.netProfit
                )}
                delay={index}
                onClick={() => {
                  setActiveMetricTab(metricKey);
                  setActiveDetail("metrics");
                }}
              />
            );
          })}
        </section>

        <FadeSwap switchKey={`${mode}-business-boards`}>
          <BusinessOverviewGrid preset={preset} onOpenDetail={setActiveDetail} />
        </FadeSwap>
      </div>
      {riskTaskStatus !== "idle" && (
        <div className="pointer-events-none absolute right-8 top-[170px] z-[4] animate-[fadeIn_260ms_ease_both]">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#35A6FF]/30 bg-white/88 px-3 py-2 text-xs font-bold text-[#1268F3] shadow-[0_18px_44px_-28px_rgba(22,119,255,0.65)] backdrop-blur-xl">
            <span className={`h-2 w-2 rounded-full ${riskTaskStatus === "processing" ? "animate-pulse bg-[#35A6FF]" : "bg-[#25C46A]"}`} />
            {riskTaskStatus === "processing" ? "AI 正在处理高风险 SKU" : "高风险 SKU 已处理"}
          </div>
        </div>
      )}
      {riskTaskStatus === "processing" && (
        <div className="pointer-events-none absolute right-[438px] top-[368px] z-[3] h-px w-40 overflow-hidden bg-gradient-to-r from-transparent via-[#35A6FF]/70 to-[#35A6FF]/80">
          <span className="absolute inset-y-0 left-0 w-12 animate-[scanLine_1.8s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white to-transparent" />
        </div>
      )}
      {activeDetail && <DetailOverlay kind={activeDetail} preset={preset} metricTab={activeMetricTab} onClose={() => setActiveDetail(null)} />}
    </section>
  );
};

const FadeSwap = ({ switchKey, children }: { switchKey: string; children: React.ReactNode }) => (
  <div key={switchKey} className="animate-[fadeIn_420ms_ease_both]">
    {children}
  </div>
);

const RevenueCard = ({ preset, onClick }: { preset: DashboardPreset; onClick: () => void }) => {
  const { metrics } = preset;
  const isRisk = preset.mode === "risk";
  return (
    <article className="dash-load-stagger primary-blue-card-v2 relative flex h-full min-h-0 cursor-pointer flex-col overflow-hidden p-6 text-white transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_28px_65px_-34px_rgba(22,119,255,0.75)] active:scale-[0.997]" onClick={onClick}>
      <div className="absolute -right-10 top-10 h-36 w-36 rounded-full bg-white/14 blur-2xl" />
      <RevenueLottieBackdrop />
      <div className="relative flex items-start justify-between">
        <div className="flex items-center gap-2">
          <span className="text-[17px] font-bold">今日成交额</span>
          <TrendText value={preset.trends.grossSales} forceBad={false} light />
        </div>
        <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${isRisk ? "bg-[#FF8A1F]/18 text-[#FFE1BE]" : "bg-white/14 text-[#B8FFE0]"}`}>
          {isRisk ? "AI 已预警" : "AI 已核算"}
        </span>
      </div>
      <div className="relative mt-4 text-[40px] font-bold leading-none tracking-tight">
        <AnimatedCurrency value={metrics.grossSales} light />
      </div>
      <p className="relative mt-3 text-[12px] font-semibold leading-[1.7] text-white/82">
        {isRisk ? "成交额仍在增长，但退款、投放与售后赔付正在快速吞噬真实利润。" : "成交稳定增长，退款和投放消耗可控，真实利润保持健康提升。"}
      </p>
      <div className="relative mt-auto grid grid-cols-2 gap-3 pt-4">
        <BlueMini label="已履约成交" value={metrics.fulfilledSales} />
        <BlueMini label="客单价" value={metrics.avgOrderValue} />
      </div>
    </article>
  );
};

const TrendCard = ({ preset, onClick }: { preset: DashboardPreset; onClick: () => void }) => (
  <article className="dash-load-stagger glass-card-v2 flex h-full min-h-0 cursor-pointer flex-col overflow-hidden p-[22px] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_22px_55px_-34px_rgba(31,94,180,0.45)] active:scale-[0.997]" onClick={onClick}>
    <div className="flex items-start justify-between">
      <div>
        <h2 className="flex items-center gap-2 text-[17px] font-bold text-[#10233F]">
          <span className={`h-2.5 w-2.5 rounded-full shadow-[0_0_0_5px_rgba(22,119,255,0.10)] ${preset.mode === "risk" ? "bg-[#FF8A1F]" : "bg-[#1677FF]"}`} />
          经营趋势曲线
        </h2>
        <p className="mt-1 text-[12px] font-semibold text-[#66768F]">成交、退款与真实利润 7 日趋势</p>
      </div>
      <div className="flex gap-2">
        <span className="live-update-badge rounded-full bg-[#1677FF]/8 px-2.5 py-1 text-[11px] font-bold text-[#1677FF]">实时更新</span>
        <span className="rounded-full border border-[#4984FF]/10 bg-white/72 px-2.5 py-1 text-[11px] font-bold text-[#66768F]">按日</span>
      </div>
    </div>
    <TrendLegend mode={preset.mode} />
    <InteractiveLineChart data={preset.chart} mode={preset.mode} heightClass="min-h-0 flex-1" />
  </article>
);

const TrendLegend = ({ mode }: { mode: DashboardMode }) => {
  const profitColor = mode === "risk" ? "#FF4D4F" : "#25C46A";
  return (
    <div className="mt-2 flex h-7 items-center gap-4 rounded-full border border-[#4984FF]/8 bg-white/50 px-3 text-[10px] font-bold text-[#66768F]">
      <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#1677FF]" />成交额</span>
      <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#FF8A1F]" />退款金额</span>
      <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: profitColor }} />真实利润</span>
    </div>
  );
};

const ProfitCard = ({ preset, onClick, attention = false }: { preset: DashboardPreset; onClick: () => void; attention?: boolean }) => {
  const { metrics } = preset;
  const isRisk = preset.mode === "risk";
  return (
    <article className={`dash-load-stagger glass-card-v2 h-full min-h-0 cursor-pointer overflow-hidden p-[22px] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_22px_55px_-34px_rgba(31,94,180,0.45)] active:scale-[0.997] ${attention ? "ring-2 ring-[#35A6FF]/45 shadow-[0_0_0_6px_rgba(53,166,255,0.10),0_22px_55px_-34px_rgba(31,94,180,0.45)]" : ""}`} onClick={onClick}>
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-[17px] font-bold text-[#10233F]">利润质量评分</h2>
          <p className="mt-1 text-[12px] font-semibold text-[#66768F]">成交增长是否健康</p>
        </div>
        <span className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${isRisk ? "pulse-risk-badge border-[#FF8A1F]/14 bg-[#FF8A1F]/8 text-[#FF8A1F]" : "border-[#25C46A]/14 bg-[#25C46A]/10 text-[#18A957]"}`}>
          {isRisk ? "重点关注" : "经营健康"}
        </span>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <AnimatedGauge value={metrics.profitScore} mode={preset.mode} />
        <div className="min-w-0 flex-1 space-y-2">
          <ScoreLine label="净利率" value={`${metrics.netMargin.toFixed(2)}%`} width={`${clamp(Math.abs(metrics.netMargin) * 5.2, 8, 92)}%`} tone={metrics.netMargin < 0 ? "red" : "green"} />
          <ScoreLine label="退款率" value={`${metrics.refundRate.toFixed(2)}%`} width={`${clamp(metrics.refundRate * 5.2, 8, 92)}%`} tone={isRisk ? "orange" : "green"} />
          <ScoreLine label="投放消耗占比" value={`${metrics.adSpendRatio.toFixed(1)}%`} width={`${clamp(metrics.adSpendRatio * 4.9, 8, 92)}%`} tone={isRisk ? "orange" : "green"} />
          <ScoreLine label="税费及其他占比" value={`${((metrics.taxAndOtherCost / metrics.grossSales) * 100).toFixed(1)}%`} width={`${clamp((metrics.taxAndOtherCost / metrics.grossSales) * 100 * 8, 8, 92)}%`} tone={isRisk ? "orange" : "green"} />
        </div>
      </div>
      <div className="mt-auto grid grid-cols-2 gap-2 pt-2">
        <ProfitMini label="真实利润" value={formatYuan(metrics.netProfit)} tone={metrics.netProfit < 0 ? "red" : "green"} />
        <ProfitMini label="税费及其他" value={formatYuan(metrics.taxAndOtherCost)} tone="orange" />
      </div>
    </article>
  );
};

const InteractiveLineChart = ({ data, mode, heightClass = "h-[118px]" }: { data: DashboardPreset["chart"]; mode: DashboardMode; heightClass?: string }) => {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const width = 460;
  const height = 150;
  const padLeft = 20;
  const padRight = 36;
  const padTop = 18;
  const padBottom = 20;
  const activeIndex = hoverIndex ?? data.length - 1;
  const toPoint = (key: "grossSales" | "refundAmount" | "netProfit", topPad = padTop, bottomPad = padBottom) => {
    const values = data.map((item) => item[key]);
    const min = Math.min(...values);
    const max = Math.max(...values);
    return data.map((item, index) => {
      const x = padLeft + (index / (data.length - 1)) * (width - padLeft - padRight);
      const y = topPad + (height - topPad - bottomPad) - ((item[key] - min) / (max - min || 1)) * (height - topPad - bottomPad);
      return { ...item, x, y };
    });
  };
  const salesPoints = toPoint("grossSales", 18, 76);
  const refundPoints = toPoint("refundAmount", 60, 52);
  const activePoint = hoverIndex === null ? null : salesPoints[activeIndex];
  const profitColor = mode === "risk" ? "#FF4D4F" : "#25C46A";
  const profitValues = data.map((item) => item.netProfit);
  const rawProfitMin = Math.min(...profitValues, 0);
  const rawProfitMax = Math.max(...profitValues, 0);
  const profitRange = rawProfitMax - rawProfitMin || Math.max(Math.abs(rawProfitMax), Math.abs(rawProfitMin), 1);
  const profitMin = rawProfitMin - profitRange * 0.06;
  const profitMax = rawProfitMax + profitRange * 0.06;
  const profitBandTop = 50;
  const profitBandBottom = height - 8;
  const profitBandHeight = profitBandBottom - profitBandTop;
  const zeroY = profitBandTop + profitBandHeight - ((0 - profitMin) / (profitMax - profitMin || 1)) * profitBandHeight;
  const plotWidth = width - padLeft - padRight;
  const xForBar = (index: number) => padLeft + (index / Math.max(1, data.length - 1)) * plotWidth;
  const barWidth = clamp((plotWidth / data.length) * 0.58, 24, 34);
  const bars = data.map((item, index) => {
    const x = xForBar(index) - barWidth / 2;
    const y = profitBandTop + profitBandHeight - ((item.netProfit - profitMin) / (profitMax - profitMin || 1)) * profitBandHeight;
    const rawHeight = Math.abs(zeroY - y);
    return {
      item,
      x,
      y: Math.min(y, zeroY),
      height: rawHeight > 0 ? Math.max(11, rawHeight) : 0,
      negative: item.netProfit < 0,
    };
  });
  const tooltipPlacement = activePoint
    ? {
        xRatio: activePoint.x / width,
        placeLeft: activePoint.x > width * 0.62,
        placeBelow: activePoint.y < 58,
      }
    : null;

  return (
    <div
      className={`chart-v2 interactive-chart-v2 relative mt-3 ${heightClass} overflow-hidden rounded-[18px] border border-[#4984FF]/10 bg-white/55 p-3`}
      onPointerLeave={() => setHoverIndex(null)}
      onMouseMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const ratio = clamp((event.clientX - rect.left - 12) / Math.max(1, rect.width - 24), 0, 1);
        setHoverIndex(Math.round(ratio * (data.length - 1)));
      }}
    >
      <svg viewBox={`0 0 ${width} ${height}`} className="h-full w-full overflow-hidden" preserveAspectRatio="none">
        <defs>
          <linearGradient id={`trendAreaV2-${mode}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#1677FF" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#1677FF" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <path className="trend-area-draw-v2" d={`${makeSmoothPath(salesPoints)} L ${width - padRight} ${zeroY} L ${padLeft} ${zeroY} Z`} fill={`url(#trendAreaV2-${mode})`} />
        <line x1={padLeft} x2={width - padRight} y1={zeroY} y2={zeroY} stroke="rgba(102,118,143,0.16)" strokeDasharray="4 6" />
        {bars.map((bar, index) => (
          <rect
            key={bar.item.date}
            className="trend-bar-rise-v2"
            x={bar.x}
            y={bar.y}
            width={barWidth}
            height={bar.height}
            rx="3.5"
            fill={bar.negative ? "#FF4D4F" : profitColor}
            opacity={hoverIndex === index ? 0.98 : 0.72}
            style={{ animationDelay: `${180 + index * 54}ms` }}
          />
        ))}
        <path
          className="trend-line-draw-v2"
          d={makeSmoothPath(salesPoints)}
          fill="none"
          stroke="#1677FF"
          strokeLinecap="round"
          strokeWidth="3"
        />
        <path
          className="trend-line-draw-v2"
          d={makeSmoothPath(refundPoints)}
          fill="none"
          stroke="#FF8A1F"
          strokeLinecap="round"
          strokeWidth="2.2"
          strokeDasharray="6 7"
          opacity="0.86"
        />
        {activePoint && (
          <>
            <line x1={activePoint.x} x2={activePoint.x} y1={padTop} y2={height - padBottom} stroke="rgba(22,119,255,0.16)" strokeDasharray="4 5" />
            <circle className="trend-point-in-v2" cx={activePoint.x} cy={activePoint.y} r="4.2" fill="#fff" stroke="#1677FF" strokeWidth="2.2" />
          </>
        )}
      </svg>
      {activePoint && (
        <div
          className="chart-tooltip-v2 absolute rounded-[14px] bg-gradient-to-br from-[#1268F3] to-[#58A9FF] px-3.5 py-3 text-left text-white shadow-[0_14px_30px_-20px_rgba(22,119,255,0.9)]"
          style={{
            width: "150px",
            left: tooltipPlacement?.placeLeft ? `calc(${(activePoint.x / width) * 100}% - 158px)` : `calc(${(activePoint.x / width) * 100}% + 12px)`,
            top: tooltipPlacement?.placeBelow ? `${Math.min(94, activePoint.y + 14)}px` : `${Math.max(8, activePoint.y - 78)}px`,
          }}
        >
          <div className="text-[12px] font-bold leading-none">{activePoint.date}</div>
          <div className="mt-1 text-[10px] font-bold opacity-90">成交额：{formatYuan(activePoint.grossSales)}</div>
          <div className="mt-1 text-[10px] font-bold opacity-90">退款金额：{formatYuan(activePoint.refundAmount)}</div>
          <div className="mt-1 text-[10px] font-bold opacity-90">真实利润：{formatYuan(activePoint.netProfit)}</div>
        </div>
      )}
    </div>
  );
};

const MiniLineChart = ({ values, tone }: { values: number[]; tone: string }) => {
  const color = tone === "orange" ? "#FF8A1F" : tone === "red" ? "#FF4D4F" : tone === "green" ? "#25C46A" : "#68A8FF";
  const width = 82;
  const height = 34;
  const pad = 5;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const points = values.map((value, index) => ({
    x: pad + (index / Math.max(1, values.length - 1)) * (width - pad * 2),
    y: pad + (height - pad * 2) - ((value - min) / (max - min || 1)) * (height - pad * 2),
  }));
  const latest = points[points.length - 1];
  return (
    <svg className="sparkline-v2 h-[34px] w-[82px] overflow-hidden" viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <path className="sparkline-draw-v2" d={makeMiniPath(points)} fill="none" stroke={color} strokeLinecap="round" strokeWidth="2.3" />
      <circle className="trend-point-in-v2" cx={latest.x} cy={latest.y} r="2.8" fill="#fff" stroke={color} strokeWidth="2" />
    </svg>
  );
};

const makeMiniPath = (points: Array<{ x: number; y: number }>) =>
  points.reduce((path, point, index) => {
    if (index === 0) return `M ${point.x} ${point.y}`;
    const previous = points[index - 1];
    const midX = (previous.x + point.x) / 2;
    return `${path} C ${midX} ${previous.y}, ${midX} ${point.y}, ${point.x} ${point.y}`;
  }, "");

const makeSmoothPath = (points: Array<DashboardPreset["chart"][number] & { x: number; y: number }>) =>
  points.reduce((path, point, index) => {
    if (index === 0) return `M ${point.x} ${point.y}`;
    const previous = points[index - 1];
    const midX = (previous.x + point.x) / 2;
    return `${path} C ${midX} ${previous.y}, ${midX} ${point.y}, ${point.x} ${point.y}`;
  }, "");

const AnimatedGauge = ({ value, mode }: { value: number; mode: DashboardMode }) => {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const progress = circumference * (1 - value / 100);
  const gradientId = `gaugeGradientV2-${mode}`;
  return (
    <div className="animated-gauge-v2 relative grid h-[78px] w-[78px] shrink-0 place-items-center">
      <svg viewBox="0 0 90 90" className="absolute inset-0 h-full w-full -rotate-90 overflow-visible">
        <defs>
          <linearGradient id={gradientId} x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor={mode === "risk" ? "#FF8A1F" : "#1677FF"} />
            <stop offset="100%" stopColor={mode === "risk" ? "#FF4D4F" : "#25C46A"} />
          </linearGradient>
        </defs>
        <circle cx="45" cy="45" r={radius} fill="none" stroke="#EAF2FF" strokeWidth="9" />
        <circle
          className="gauge-progress-v2 transition-all duration-500"
          cx="45"
          cy="45"
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeLinecap="round"
          strokeWidth="9"
          strokeDasharray={circumference}
          strokeDashoffset={progress}
        />
      </svg>
      <div className="relative z-10 grid h-[56px] w-[56px] place-items-center rounded-full bg-white shadow-[inset_0_0_18px_rgba(31,94,180,0.08)]">
        <div className="text-center">
          <div className="text-[23px] font-bold leading-none text-[#10233F]">
            <AnimatedNumber value={value} />
          </div>
          <div className="mt-1 text-[10px] font-bold text-[#66768F]">/100</div>
        </div>
      </div>
    </div>
  );
};

const AnimatedNumber = ({ value, digits = 0 }: { value: number; digits?: number }) => {
  const [display, setDisplay] = useState(value);
  const previous = useRef(value);

  useEffect(() => {
    const from = previous.current;
    const to = value;
    const startedAt = performance.now();
    const duration = 460;
    let frame = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(from + (to - from) * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    previous.current = value;
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <span className="animated-number-v2">{formatNumber(display, digits)}</span>;
};

const AnimatedCurrency = ({ value, light = false }: { value: number; light?: boolean }) => (
  <span className={value < 0 && !light ? "text-[#FF4D4F]" : ""}>
    {value < 0 ? "-¥ " : "¥ "}
    <AnimatedNumber value={Math.abs(value)} />
  </span>
);

const SmallKpiCard = ({
  label,
  value,
  prefix,
  delta,
  tone,
  icon: Icon,
  caption,
  data,
  delay,
  onClick,
}: {
  label: string;
  value: number;
  prefix: string;
  delta: string;
  tone: string;
  icon: LucideIcon;
  caption: string;
  data: number[];
  delay: number;
  onClick: () => void;
}) => {
  const isBad = tone === "orange" || tone === "red" || delta === "由盈转亏";
  return (
    <article className="dash-load-stagger glass-card-v2 small-kpi-v2 flex cursor-pointer flex-col transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_44px_-32px_rgba(31,94,180,0.5)] active:scale-[0.997]" style={{ animationDelay: `${260 + delay * 70}ms` }} onClick={onClick}>
      <div className="flex items-center gap-3">
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#1677FF]/10 bg-[#1677FF]/8 text-[#1677FF]">
          <Icon className="h-3.5 w-3.5" />
        </div>
        <div className="min-w-0 text-[14px] font-bold leading-none text-[#10233F]">{label}</div>
      </div>
      <div className={`mt-4 text-[27px] font-bold leading-none tracking-tight ${tone === "orange" ? "text-[#FF8A1F]" : tone === "red" ? "text-[#FF4D4F]" : tone === "green" ? "text-[#25C46A]" : "text-[#1677FF]"}`}>
        {prefix ? (
          <>
            {prefix}
            <AnimatedNumber value={value} />
          </>
        ) : label === "真实利润" ? (
          <AnimatedCurrency value={value} />
        ) : (
          <AnimatedNumber value={value} />
        )}
      </div>
      <div className="mt-auto flex h-7 items-end justify-between">
        <span className="flex items-center gap-1.5 pb-0.5 text-[12px] font-semibold leading-none text-[#66768F]">
          {caption}
          <TrendText value={delta} forceBad={isBad} />
        </span>
        <MiniLineChart tone={tone} values={data} />
      </div>
    </article>
  );
};

const BlueMini = ({ label, value }: { label: string; value: number }) => (
  <div className="rounded-[16px] border border-white/20 bg-white/15 px-4 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-xl">
    <div className="text-[11px] font-bold text-white/70">{label}</div>
    <div className="mt-1 text-[16px] font-bold text-white">
      ¥ <AnimatedNumber value={value} />
    </div>
  </div>
);

const ProfitMini = ({ label, value, tone }: { label: string; value: string; tone: "green" | "orange" | "red" }) => (
  <div className="rounded-[14px] border border-[#4984FF]/10 bg-white/62 px-3 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.76)]">
    <div className="text-[10px] font-bold text-[#66768F]">{label}</div>
    <div className={`mt-1 truncate text-[14px] font-bold leading-none ${tone === "red" ? "text-[#FF4D4F]" : tone === "orange" ? "text-[#FF8A1F]" : "text-[#25C46A]"}`}>{value}</div>
  </div>
);

const MetricInset = ({ label, value, tone }: { label: string; value: string; tone: "green" | "orange" | "red" }) => (
  <div className="rounded-[16px] border border-[#4984FF]/10 bg-white/68 px-4 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.76)]">
    <div className="text-[11px] font-bold text-[#66768F]">{label}</div>
    <div className={`mt-1 text-[15px] font-bold ${tone === "green" ? "text-[#25C46A]" : tone === "red" ? "text-[#FF4D4F]" : "text-[#FF8A1F]"}`}>{value}</div>
  </div>
);

const BusinessOverviewGrid = ({ preset, onOpenDetail }: { preset: DashboardPreset; onOpenDetail: (kind: DetailKind) => void }) => (
  <section className="business-overview-grid mt-4 grid grid-cols-2 gap-[18px]">
    <SkuOverviewCard preset={preset} onClick={() => onOpenDetail("sku")} large />
    <RoiOverviewCard preset={preset} onClick={() => onOpenDetail("roi")} />
    <RefundOverviewCard preset={preset} onClick={() => onOpenDetail("refund")} />
  </section>
);

const OverviewShell = ({
  title,
  summary,
  children,
  onClick,
  large = false,
}: {
  title: string;
  summary: string;
  children: React.ReactNode;
  onClick: () => void;
  large?: boolean;
}) => (
  <article
    className={`dash-load-stagger glass-card-v2 group flex cursor-pointer flex-col overflow-hidden p-5 transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_55px_-34px_rgba(31,94,180,0.48)] active:scale-[0.997] ${large ? "col-span-2 h-[248px]" : "h-[232px]"}`}
    onClick={onClick}
    role="button"
    tabIndex={0}
    onKeyDown={(event) => {
      if (event.key === "Enter" || event.key === " ") onClick();
    }}
  >
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-[16px] font-bold text-[#10233F]">{title}</h2>
        <p className="mt-1 line-clamp-2 text-[12px] font-semibold leading-relaxed text-[#66768F]">{summary}</p>
      </div>
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#1677FF]/8 text-[#1677FF] transition group-hover:bg-[#1677FF] group-hover:text-white">
        <ChevronRight className="h-4 w-4" />
      </span>
    </div>
    {children}
  </article>
);

const RoiOverviewCard = ({ preset, onClick }: { preset: DashboardPreset; onClick: () => void }) => {
  const { roiBoard } = preset;
  const maxRoi = Math.max(...roiBoard.platforms.map((item) => item.roi), roiBoard.warningValue);
  return (
    <OverviewShell title="ROI 聚合看板" summary={roiBoard.summary} onClick={onClick}>
      <div className="mt-4 grid grid-cols-3 gap-2">
        <OverviewMetric label="投放消耗" value={formatYuan(roiBoard.totalAdSpend)} tone={preset.mode === "risk" ? "orange" : "blue"} />
        <OverviewMetric label="投放成交" value={formatYuan(roiBoard.totalSales)} tone="green" />
        <OverviewMetric label="整体 ROI" value={roiBoard.overallRoi.toFixed(2)} tone={preset.mode === "risk" ? "orange" : "blue"} />
      </div>
      <div className="mt-4 flex items-center justify-between">
        <span className="rounded-full border border-[#1677FF]/12 bg-[#1677FF]/8 px-2.5 py-1 text-[10px] font-bold text-[#1677FF]">ROI 预警值 {roiBoard.warningValue.toFixed(1)}</span>
        <span className="text-[10px] font-bold text-[#66768F]">四平台对比</span>
      </div>
      <div className="mt-3 space-y-2.5">
        {roiBoard.platforms.map((item) => (
          <div key={item.platform} className="grid grid-cols-[56px_1fr_48px] items-center gap-2 text-[11px] font-bold">
            <span className="truncate text-[#66768F]">{item.platform}</span>
            <div className="h-2 overflow-hidden rounded-full bg-[#EAF2FF]">
              <div className={`h-full rounded-full ${item.status === "danger" ? "bg-[#FF4D4F]" : item.status === "warning" ? "bg-[#FF8A1F]" : item.status === "watch" ? "bg-[#FFB45C]" : "bg-[#1677FF]"}`} style={{ width: `${Math.max(10, (item.roi / maxRoi) * 100)}%` }} />
            </div>
            <span className={item.roi < item.warningValue ? "text-[#FF4D4F]" : "text-[#1677FF]"}>{item.roi.toFixed(2)}</span>
          </div>
        ))}
      </div>
    </OverviewShell>
  );
};

const RefundOverviewCard = ({ preset, onClick }: { preset: DashboardPreset; onClick: () => void }) => {
  const board = preset.refundWarningBoard;
  const ratio = (board.abnormalRefundAmount / board.totalRefundAmount) * 100;
  const tags = Array.from(new Set(board.items.map((item) => item.issueText))).slice(0, 3);
  return (
    <OverviewShell title="退货预警看板" summary={board.summary} onClick={onClick}>
      <div className="mt-4 grid grid-cols-3 gap-2">
        <OverviewMetric label="总退款" value={formatYuan(board.totalRefundAmount)} tone={preset.mode === "risk" ? "red" : "orange"} />
        <OverviewMetric label="异常 SKU" value={`${board.abnormalSkuCount}`} tone={preset.mode === "risk" ? "red" : "blue"} />
        <OverviewMetric label="贡献占比" value={`${ratio.toFixed(1)}%`} tone={preset.mode === "risk" ? "red" : "green"} />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {tags.map((tag) => (
          <span key={tag} className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${preset.mode === "risk" ? "bg-[#FF8A1F]/10 text-[#D66A00]" : "bg-[#1677FF]/8 text-[#1677FF]"}`}>{tag}</span>
        ))}
      </div>
      <div className="mt-auto">
        <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold text-[#66768F]">
          <span>异常退款贡献</span>
          <span>{ratio.toFixed(1)}%</span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-[#EAF2FF]">
          <div className={`h-full rounded-full ${preset.mode === "risk" ? "bg-gradient-to-r from-[#FF8A1F] to-[#FF4D4F]" : "bg-gradient-to-r from-[#1677FF] to-[#25C46A]"}`} style={{ width: `${Math.min(100, ratio)}%` }} />
        </div>
      </div>
    </OverviewShell>
  );
};

const SkuOverviewCard = ({ preset, onClick, large = false }: { preset: DashboardPreset; onClick: () => void; large?: boolean }) => {
  const board = preset.profitRankingBoard;
  const { topProfits, lowProfits } = getRankingRows(preset);
  const top = topProfits[0];
  const low = lowProfits[0];
  const all = [...topProfits, ...lowProfits];
  const negativeCount = all.filter((item) => item.netProfit < 0).length;
  const lowProfitCount = all.filter((item) => item.netProfit >= 0 && item.netMargin <= 5).length;
  return (
    <OverviewShell title="SKU 真实利润排行榜" summary="按 SKU 级真实利润识别盈利款与亏损款" onClick={onClick} large={large}>
      <div className="mt-4 grid min-h-0 flex-1 grid-cols-[1fr_0.92fr_1fr] gap-4">
        <SkuHero label="利润最高 TOP1" item={top} />
        <div className="rounded-[16px] border border-[#4984FF]/10 bg-white/64 p-3">
          <div className="flex items-center justify-between text-[10px] font-bold text-[#66768F]">
            <span>利润分布</span>
            <span>点击查看完整排行</span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <OverviewMetric label="正利润 SKU" value={`${all.length - lowProfitCount - negativeCount}`} tone="green" />
            <OverviewMetric label="低利润 SKU" value={`${lowProfitCount}`} tone="orange" />
            <OverviewMetric label="负利润 SKU" value={`${negativeCount}`} tone={negativeCount > 0 ? "red" : "blue"} />
          </div>
          <div className="mt-3 flex h-12 items-end gap-1.5">
            {all.slice(0, 14).map((item, index) => (
              <div key={`${item.sku}-${index}`} className={`flex-1 rounded-t-md ${item.netProfit < 0 ? "bg-[#FF4D4F]" : item.netMargin <= 5 ? "bg-[#FFB45C]" : "bg-[#1677FF]"}`} style={{ height: `${Math.max(14, Math.min(100, Math.abs(item.netProfit) / Math.max(...all.map((row) => Math.abs(row.netProfit))) * 100))}%` }} />
            ))}
          </div>
        </div>
        <SkuHero label="利润最低 BOTTOM1" item={low} low />
      </div>
    </OverviewShell>
  );
};

const OverviewMetric = ({ label, value, tone }: { label: string; value: string; tone: "blue" | "green" | "orange" | "red" }) => {
  const color = tone === "green" ? "text-[#25C46A]" : tone === "orange" ? "text-[#FF8A1F]" : tone === "red" ? "text-[#FF4D4F]" : "text-[#1677FF]";
  return (
    <div className="rounded-[15px] border border-[#4984FF]/10 bg-white/64 px-3 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.78)]">
      <div className="text-[10px] font-bold text-[#66768F]">{label}</div>
      <div className={`mt-1 truncate text-[13px] font-bold ${color}`}>{value}</div>
    </div>
  );
};

const SkuHero = ({ label, item, low = false }: { label: string; item: ProfitRankingItem; low?: boolean }) => (
  <div className={`rounded-[16px] border p-4 ${low ? "border-[#FF8A1F]/12 bg-[#FF8A1F]/7" : "border-[#25C46A]/12 bg-[#25C46A]/7"}`}>
    <div className="text-[10px] font-bold text-[#66768F]">{label}</div>
    <div className="mt-2 truncate text-[14px] font-bold text-[#10233F]">{item.sku}</div>
    <div className="mt-2 flex items-center gap-2 text-[11px] font-bold text-[#66768F]">
      <PlatformBadge platform={item.platform} compact />
      <span className="truncate">{item.store}</span>
    </div>
    <div className="mt-3 grid grid-cols-3 gap-2">
      <RoiMini label="成交额" value={formatYuan(item.sales)} />
      <RoiMini label="净利率" value={`${item.netMargin.toFixed(1)}%`} />
      <RoiMini label="订单" value={formatNumber(item.orderCount)} />
    </div>
    <div className={`mt-3 text-[22px] font-bold leading-none ${item.netProfit < 0 ? "text-[#FF4D4F]" : low ? "text-[#FF8A1F]" : "text-[#25C46A]"}`}>{formatYuan(item.netProfit)}</div>
  </div>
);

const DetailOverlay = ({ kind, preset, metricTab, onClose }: { kind: DetailKind; preset: DashboardPreset; metricTab: MetricTab; onClose: () => void }) => {
  const meta = detailTitle[kind];
  const scenario = publicScenarioLabel(preset.mode);
  return (
    <div className="fixed inset-x-0 bottom-0 top-16 z-[5] flex items-center justify-center px-6 py-6">
      <button className="absolute inset-0 cursor-default bg-slate-950/18 backdrop-blur-[10px] transition-opacity" aria-label="关闭详情看板" onClick={onClose} />
      <section className="relative flex max-h-[86vh] w-full max-w-[1240px] animate-[fadeIn_280ms_cubic-bezier(0.22,1,0.36,1)_both] flex-col overflow-hidden rounded-[30px] border border-white/70 bg-[#F4F9FF]/95 shadow-[0_30px_90px_-40px_rgba(15,45,100,0.65)] xl:-translate-x-8">
        <header className="sticky top-0 z-10 flex shrink-0 items-start justify-between gap-4 border-b border-[#CFE3FF]/70 bg-white/86 px-6 py-5 backdrop-blur-xl">
          <div>
            <div className={`mb-2 inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${preset.mode === "risk" ? "bg-[#FF8A1F]/10 text-[#D66A00]" : "bg-[#25C46A]/10 text-[#18A957]"}`}>{scenario.tag}</div>
            <h2 className="text-[24px] font-bold leading-none text-[#10233F]">{meta.title}</h2>
            <p className="mt-2 text-[13px] font-semibold text-[#66768F]">{meta.subtitle}</p>
          </div>
          <button type="button" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#4984FF]/12 bg-white text-[#1677FF] shadow-soft transition hover:bg-[#1677FF] hover:text-white" onClick={onClose} aria-label="关闭详情看板">
            <X className="h-5 w-5" />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto p-6 scrollbar-thin">
          <DetailContent kind={kind} preset={preset} metricTab={metricTab} />
        </div>
      </section>
    </div>
  );
};

const DetailContent = ({ kind, preset, metricTab }: { kind: DetailKind; preset: DashboardPreset; metricTab: MetricTab }) => {
  if (kind === "roi") return <RoiBoard preset={preset} />;
  if (kind === "refund") return <RefundWarningBoard preset={preset} />;
  if (kind === "sku") return <ProfitRankingBoard preset={preset} />;
  if (kind === "trend") return <TrendDetailBoard preset={preset} />;
  if (kind === "profit") return <ProfitStructureDetail preset={preset} />;
  if (kind === "metrics") return <MetricsDetailBoard preset={preset} initialTab={metricTab} />;
  if (kind === "ai") return <AiInsightDetail preset={preset} />;
  return <RevenueDetailBoard preset={preset} />;
};


const AiInsightDetail = ({ preset }: { preset: DashboardPreset }) => (
  <div className="grid gap-4">
    <section className="glass-card-v2 p-6">
      <div className="text-[20px] font-bold text-[#10233F]">{preset.aiInsightTitle}</div>
      <p className="mt-3 text-[13px] font-semibold leading-relaxed text-[#66768F]">{preset.aiInsightDesc}</p>
      <div className="mt-4 grid grid-cols-3 gap-3">{preset.aiInsightTags.map((tag) => <InsightBlock key={tag.label} {...tag} />)}</div>
    </section>
    <section className="grid grid-cols-3 gap-4">
      <RoiOverviewCard preset={preset} onClick={() => undefined} />
      <RefundOverviewCard preset={preset} onClick={() => undefined} />
      <SkuOverviewCard preset={preset} onClick={() => undefined} />
    </section>
  </div>
);

const getPlatformBreakdown = (preset: DashboardPreset): PlatformBreakdown[] => {
  const refundByPlatform = new Map<string, number>();
  preset.refundWarningBoard.items.forEach((item) => refundByPlatform.set(item.platform, (refundByPlatform.get(item.platform) ?? 0) + item.refundAmount));
  const knownRefund = [...refundByPlatform.values()].reduce((sum, value) => sum + value, 0);
  const remainingRefund = Math.max(0, preset.metrics.refundAmount - knownRefund);
  const salesTotal = preset.roiBoard.platforms.reduce((sum, item) => sum + item.sales, 0);
  const profitSeeds = preset.roiBoard.platforms.map((platform) => {
    const refundAmount = (refundByPlatform.get(platform.platform) ?? 0) + Math.round(remainingRefund * (platform.sales / salesTotal));
    const refundRate = (refundAmount / platform.sales) * 100;
    const marginBase = preset.mode === "risk" ? 0.02 : 0.16;
    const stress = Math.max(0, platform.adSpendRatio - (preset.mode === "risk" ? 12 : 10)) * 0.008 + Math.max(0, refundRate - (preset.mode === "risk" ? 9 : 4)) * 0.006;
    return Math.round(platform.sales * (marginBase - stress));
  });
  const profitDelta = preset.metrics.netProfit - profitSeeds.reduce((sum, value) => sum + value, 0);
  const orderSeeds = preset.roiBoard.platforms.map((platform) => Math.round(platform.sales / preset.metrics.avgOrderValue));
  const orderDelta = preset.metrics.orderCount - orderSeeds.reduce((sum, value) => sum + value, 0);
  const visitorSeeds = preset.roiBoard.platforms.map((platform, index) => Math.round(preset.visitors * (platform.sales / salesTotal) * (index === 2 ? 1.08 : index === 3 ? 0.94 : 1)));
  const visitorDelta = preset.visitors - visitorSeeds.reduce((sum, value) => sum + value, 0);

  return preset.roiBoard.platforms.map((platform, index) => {
    const refundAmount = (refundByPlatform.get(platform.platform) ?? 0) + Math.round(remainingRefund * (platform.sales / salesTotal));
    const netProfit = profitSeeds[index] + (index === preset.roiBoard.platforms.length - 1 ? profitDelta : 0);
    return {
      ...platform,
      orderCount: orderSeeds[index] + (index === preset.roiBoard.platforms.length - 1 ? orderDelta : 0),
      visitors: visitorSeeds[index] + (index === preset.roiBoard.platforms.length - 1 ? visitorDelta : 0),
      refundAmount,
      refundRate: (refundAmount / platform.sales) * 100,
      netProfit,
      netMargin: (netProfit / platform.sales) * 100,
      stateText: platform.status === "danger" ? "高风险" : platform.status === "warning" ? "预警" : platform.status === "watch" ? "观察" : "健康",
    };
  });
};

const RevenueDetailBoard = ({ preset }: { preset: DashboardPreset }) => {
  const detail = buildRevenueQualityDetail(preset);
  const platforms = detail.platforms;
  const salesTotal = platforms.reduce((sum, item) => sum + item.sales, 0);
  return (
    <div className="grid gap-4">
      <section className="glass-card-v2 p-6">
        <div className="grid grid-cols-6 gap-3">
          <MetricInset label="今日成交额" value={formatYuan(preset.metrics.grossSales)} tone="green" />
          <MetricInset label="已履约成交" value={formatYuan(preset.metrics.fulfilledSales)} tone="green" />
          <MetricInset label="今日退款金额" value={formatYuan(preset.metrics.refundAmount)} tone={preset.mode === "risk" ? "red" : "orange"} />
          <MetricInset label="有效成交率" value={`${detail.effectiveRate.toFixed(1)}%`} tone={preset.mode === "risk" ? "orange" : "green"} />
          <MetricInset label="投放消耗" value={formatYuan(preset.metrics.adSpend)} tone="orange" />
          <MetricInset label="真实利润" value={formatYuan(preset.metrics.netProfit)} tone={preset.metrics.netProfit < 0 ? "red" : "green"} />
        </div>
        <div className="mt-4 rounded-[18px] border border-[#1677FF]/10 bg-[#1677FF]/6 px-4 py-3 text-[12px] font-bold leading-relaxed text-[#42526A]">
          AI 判断：{detail.summary}
        </div>
      </section>

      <section className="grid grid-cols-[0.9fr_1.1fr] gap-4">
        <section className="glass-card-v2 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-[#10233F]">真实利润拆解漏斗</h3>
              <p className="mt-1 text-[12px] font-semibold text-[#66768F]">从成交额到真实利润，逐层扣除退款、成本、投放、履约、税费等经营消耗。</p>
            </div>
            <span className={`rounded-full border px-3 py-1 text-[11px] font-bold ${preset.mode === "risk" ? "border-[#FF8A1F]/14 bg-[#FF8A1F]/10 text-[#FF8A1F]" : "border-[#25C46A]/14 bg-[#25C46A]/10 text-[#18A957]"}`}>
              {preset.mode === "risk" ? "需要止损" : "转化健康"}
            </span>
          </div>
          <RevenueQualityFunnel preset={preset} />
        </section>
        <section className="glass-card-v2 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-[#10233F]">平台利润转化对比</h3>
              <p className="mt-1 text-[12px] font-semibold text-[#66768F]">对比每个平台从成交额沉淀为真实利润的能力。</p>
            </div>
            <span className="rounded-full bg-[#1677FF]/8 px-3 py-1 text-[11px] font-bold text-[#1677FF]">成交 → 利润</span>
          </div>
          <div className="mt-4 space-y-3">
            {platforms.map((item) => (
              <RevenueConversionRow key={item.platform} item={item} maxSales={salesTotal} />
            ))}
          </div>
        </section>
      </section>

      <section className="glass-card-v2 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-[#10233F]">平台成交占比</h3>
            <p className="mt-1 text-[12px] font-semibold text-[#66768F]">四个平台成交额合计 {formatYuan(salesTotal)}，用于识别成交来源和有效成交占比。</p>
          </div>
          <span className="rounded-full bg-[#1677FF]/8 px-3 py-1 text-[11px] font-bold text-[#1677FF]">成交来源</span>
        </div>
        <div className="mt-4 flex h-5 overflow-hidden rounded-full bg-[#EAF2FF]">
          {platforms.map((item) => (
            <div key={item.platform} className="h-full first:rounded-l-full last:rounded-r-full" style={{ width: `${(item.sales / salesTotal) * 100}%`, background: platformColor(item.platform) }} />
          ))}
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {platforms.map((item) => (
            <div key={item.platform} className="rounded-[14px] bg-white/66 px-3 py-2 text-[11px] font-bold">
              <PlatformBadge platform={item.platform} compact />
              <div className="mt-1 text-[#66768F]">{((item.sales / salesTotal) * 100).toFixed(1)}% · {formatYuan(item.sales)}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-4">
        {platforms.map((item) => (
          <RevenueQualityPlatformCard key={item.platform} item={item} />
        ))}
      </section>
    </div>
  );
};

type RevenueQualityPlatform = PlatformBreakdown & {
  fulfilledSales: number;
  effectiveRate: number;
  salesShare: number;
  costs: PlatformProfitCosts;
  largestDeduction: { label: string; value: number };
  qualityStatus: string;
  qualityTone: MetricTone;
  qualityAdvice: string;
};

const buildRevenueQualityDetail = (preset: DashboardPreset): { effectiveRate: number; summary: string; platforms: RevenueQualityPlatform[] } => {
  const platforms = getPlatformBreakdown(preset);
  const costMap = allocatePlatformProfitCosts(platforms, preset);
  const platformsWithQuality = platforms.map((raw) => {
    const itemCosts = costMap[raw.platform];
    const fulfilledSales = raw.sales - raw.refundAmount;
    const calculatedNetProfit =
      raw.sales -
      raw.refundAmount -
      itemCosts.productCost -
      itemCosts.platformFees -
      raw.adSpend -
      itemCosts.fulfillmentCost -
      itemCosts.afterSalesCompensation -
      itemCosts.returnDamageCost -
      itemCosts.laborOperationCost -
      itemCosts.taxAndOtherCost;
    const item = { ...raw, netProfit: calculatedNetProfit, netMargin: (calculatedNetProfit / raw.sales) * 100 };
    const effectiveRate = (fulfilledSales / item.sales) * 100;
    const hasHighAd = item.adSpendRatio > (preset.mode === "risk" ? 15 : 12);
    const hasHighRefund = item.refundRate > (preset.mode === "risk" ? 10 : 6);
    const largestDeduction = [
      { label: "商品成本", value: itemCosts.productCost },
      { label: "平台扣点", value: itemCosts.platformFees },
      { label: "投放费用", value: item.adSpend },
      { label: "物流仓储", value: itemCosts.fulfillmentCost },
      { label: "售后赔付", value: itemCosts.afterSalesCompensation },
      { label: "退货折损", value: itemCosts.returnDamageCost },
      { label: "人工运营", value: itemCosts.laborOperationCost },
      { label: "税费及其他", value: itemCosts.taxAndOtherCost },
    ].sort((a, b) => b.value - a.value)[0];
    const qualityStatus =
      item.netProfit < 0 && hasHighAd && hasHighRefund
        ? "需要止损"
        : item.netProfit < 0 || (item.sales > preset.metrics.grossSales * 0.28 && (hasHighRefund || hasHighAd))
          ? "低质成交"
          : hasHighRefund || hasHighAd || item.netMargin < 3
            ? "表面增长"
            : item.sales > preset.metrics.grossSales * 0.26
              ? "成交放量"
              : "高质量成交";
    const qualityTone: MetricTone = qualityStatus === "高质量成交" || qualityStatus === "成交放量" ? "green" : qualityStatus === "表面增长" ? "orange" : "red";
    const qualityAdvice =
      qualityStatus === "需要止损"
        ? `${item.platform} 成交额仍有规模，但退款与投放消耗同步偏高，真实利润为负，建议立即收缩低利润商品扩量。`
        : qualityStatus === "低质成交"
          ? `${item.platform} 成交看起来较高，但有效成交和真实利润转化偏弱，建议排查高退款 SKU 与售后成本。`
          : qualityStatus === "表面增长"
            ? `${item.platform} 成交增长尚未充分沉淀为利润，需要控制退款、投放或履约成本。`
            : `${item.platform} 成交额能较好沉淀为有效成交和真实利润，可作为稳定成交来源继续维护。`;
    return { ...item, fulfilledSales, effectiveRate, salesShare: (item.sales / preset.metrics.grossSales) * 100, costs: itemCosts, largestDeduction, qualityStatus, qualityTone, qualityAdvice };
  });
  return {
    effectiveRate: (preset.metrics.fulfilledSales / preset.metrics.grossSales) * 100,
    summary:
      preset.mode === "risk"
        ? `当前成交额仍在增长，但退款、商品成本、平台扣点、投放费用、物流仓储、售后赔付和税费及其他共同压缩利润空间。税费及其他为 ${formatYuan(preset.metrics.taxAndOtherCost)}，已成为真实利润转负的重要扣除项之一。建议优先处理退款高、投放高且税费分摊后仍为负利润的平台和 SKU。`
        : "当前成交额、有效成交和真实利润保持同步增长，税费及其他已计入真实利润测算，整体净利率仍处于健康区间。建议继续放量高利润 SKU，同时关注税费和平台扣点对低利润 SKU 的影响。",
    platforms: platformsWithQuality,
  };
};

const allocatePlatformProfitCosts = (platforms: PlatformBreakdown[], preset: DashboardPreset) => {
  const totalSales = Math.max(1, platforms.reduce((sum, item) => sum + item.sales, 0));
  const totalEffective = Math.max(1, platforms.reduce((sum, item) => sum + item.sales - item.refundAmount, 0));
  const rows = platforms.map((item) => {
    const salesWeight = item.sales / totalSales;
    const effectiveWeight = (item.sales - item.refundAmount) / totalEffective;
    const refundWeight = item.refundAmount / Math.max(1, preset.metrics.refundAmount);
    return {
      platform: item.platform,
      costs: {
        productCost: Math.round(preset.metrics.productCost * salesWeight),
        platformFees: Math.round(preset.metrics.platformFees * salesWeight),
        fulfillmentCost: Math.round(preset.metrics.fulfillmentCost * effectiveWeight),
        afterSalesCompensation: Math.round(preset.metrics.afterSalesCompensation * refundWeight),
        returnDamageCost: Math.round(preset.metrics.returnDamageCost * refundWeight),
        laborOperationCost: Math.round(preset.metrics.laborOperationCost * effectiveWeight),
        taxAndOtherCost: Math.round(preset.metrics.taxAndOtherCost * effectiveWeight),
      },
    };
  });
  const keys: Array<keyof PlatformProfitCosts> = ["productCost", "platformFees", "fulfillmentCost", "afterSalesCompensation", "returnDamageCost", "laborOperationCost", "taxAndOtherCost"];
  const totals: PlatformProfitCosts = {
    productCost: preset.metrics.productCost,
    platformFees: preset.metrics.platformFees,
    fulfillmentCost: preset.metrics.fulfillmentCost,
    afterSalesCompensation: preset.metrics.afterSalesCompensation,
    returnDamageCost: preset.metrics.returnDamageCost,
    laborOperationCost: preset.metrics.laborOperationCost,
    taxAndOtherCost: preset.metrics.taxAndOtherCost,
  };
  const last = rows[rows.length - 1];
  keys.forEach((key) => {
    const delta = totals[key] - rows.reduce((sum, row) => sum + row.costs[key], 0);
    last.costs[key] += delta;
  });
  return rows.reduce<Record<string, PlatformProfitCosts>>((acc, row) => {
    acc[row.platform] = row.costs;
    return acc;
  }, {});
};

const RevenueQualityFunnel = ({ preset }: { preset: DashboardPreset }) => {
  const steps = preset.metrics.profitFunnel;
  const max = Math.max(...steps.map((step) => Math.abs(step.remaining)), 1);
  return (
    <div className="mt-5 space-y-2">
      {steps.map((step) => (
        <div key={step.key} className="rounded-[14px] border border-[#4984FF]/8 bg-white/58 px-3 py-2">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${step.type === "loss" ? "bg-[#FF4D4F]" : step.type === "profit" ? "bg-[#25C46A]" : step.type === "start" ? "bg-[#1677FF]" : "bg-[#FFB45C]"}`} />
                <span className="text-[11px] font-bold text-[#10233F]">{step.label}</span>
              </div>
              <div className="mt-0.5 truncate text-[10px] font-semibold text-[#7B8EA8]" title={step.description}>{step.description}</div>
            </div>
            <div className="shrink-0 text-right">
              <div className={`text-[11px] font-bold ${step.type === "loss" ? "text-[#FF4D4F]" : step.type === "profit" ? "text-[#25C46A]" : step.type === "start" ? "text-[#1677FF]" : "text-[#D66A00]"}`}>
                {step.type === "start" ? formatYuan(step.amount) : step.type === "profit" || step.type === "loss" ? formatYuan(step.amount) : `-${formatYuan(step.amount)}`}
              </div>
              <div className={`mt-0.5 text-[10px] font-bold ${step.remaining < 0 ? "text-[#FF4D4F]" : "text-[#66768F]"}`}>剩余 {formatYuan(step.remaining)}</div>
            </div>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#EAF2FF]">
            <div
              className={`h-full rounded-full ${step.type === "loss" ? "bg-[#FF4D4F]" : step.type === "profit" ? "bg-[#25C46A]" : step.type === "start" ? "bg-[#1677FF]" : "bg-[#FFB45C]"}`}
              style={{ width: `${clamp((Math.abs(step.remaining) / max) * 100, 4, 100)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

const RevenueConversionRow = ({ item, maxSales }: { item: RevenueQualityPlatform; maxSales: number }) => {
  const profitWidth = clamp((Math.abs(item.netProfit) / Math.max(1, item.sales)) * 100 * 3.2, 4, 100);
  return (
    <div className="rounded-[16px] border border-[#4984FF]/10 bg-white/66 px-3.5 py-3">
      <div className="flex items-center justify-between gap-3">
        <PlatformBadge platform={item.platform} compact />
        <span className={`text-[11px] font-bold ${metricToneText[item.qualityTone]}`}>{item.qualityStatus}</span>
      </div>
      <div className="mt-3 grid grid-cols-[1fr_78px] items-center gap-3">
        <div className="space-y-1.5">
          <div className="h-2.5 overflow-hidden rounded-full bg-[#EAF2FF]">
            <div className="h-full rounded-full bg-[#1677FF]" style={{ width: `${clamp((item.sales / maxSales) * 100, 6, 100)}%` }} />
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-[#EAF2FF]">
            <div className={`h-full rounded-full ${item.netProfit < 0 ? "bg-[#FF4D4F]" : "bg-[#25C46A]"}`} style={{ width: `${profitWidth}%` }} />
          </div>
        </div>
        <div className="text-right text-[10px] font-bold text-[#66768F]">
          <div>{formatYuan(item.sales)}</div>
          <div className={item.netProfit < 0 ? "text-[#FF4D4F]" : "text-[#25C46A]"}>{formatYuan(item.netProfit)}</div>
        </div>
      </div>
    </div>
  );
};

const RevenueQualityPlatformCard = ({ item }: { item: RevenueQualityPlatform }) => (
  <article className="glass-card-v2 p-4">
    <div className="flex items-center justify-between gap-3">
      <PlatformBadge platform={item.platform} size="detail" />
      <span className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${metricTonePill[item.qualityTone]}`}>{item.qualityStatus}</span>
    </div>
    <div className="mt-4 grid grid-cols-3 gap-2">
      <RoiMini label="成交额" value={formatYuan(item.sales)} />
      <RoiMini label="成交占比" value={`${item.salesShare.toFixed(1)}%`} />
      <RoiMini label="订单数" value={formatNumber(item.orderCount)} />
      <RoiMini label="客单价" value={formatYuan(item.sales / item.orderCount)} />
      <RoiMini label="已履约成交" value={formatYuan(item.fulfilledSales)} />
      <RoiMini label="退款金额" value={formatYuan(item.refundAmount)} />
      <RoiMini label="商品成本" value={formatYuan(item.costs.productCost)} />
      <RoiMini label="平台扣点" value={formatYuan(item.costs.platformFees)} />
      <RoiMini label="投放费用" value={formatYuan(item.adSpend)} />
      <RoiMini label="物流仓储" value={formatYuan(item.costs.fulfillmentCost)} />
      <RoiMini label="售后赔付" value={formatYuan(item.costs.afterSalesCompensation)} />
      <RoiMini label="退货折损" value={formatYuan(item.costs.returnDamageCost)} />
      <RoiMini label="税费及其他" value={formatYuan(item.costs.taxAndOtherCost)} />
      <RoiMini label="真实利润" value={formatYuan(item.netProfit)} />
      <RoiMini label="最大扣除" value={`${item.largestDeduction.label} ${formatYuan(item.largestDeduction.value)}`} />
    </div>
    <div className="mt-3 rounded-[14px] bg-[#F7FAFF] px-3 py-2 text-[11px] font-semibold leading-relaxed text-[#42526A]">
      AI 判断：{item.qualityAdvice}
    </div>
  </article>
);

const PlatformDetailCard = ({ item }: { item: PlatformBreakdown }) => (
  <article className="glass-card-v2 p-4">
    <div className="flex items-center justify-between gap-3">
      <PlatformBadge platform={item.platform} size="detail" />
      <span className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${statusToneClass[item.status]}`}>{item.stateText}</span>
    </div>
    <div className="mt-4 grid grid-cols-3 gap-2">
      <RoiMini label="成交额" value={formatYuan(item.sales)} />
      <RoiMini label="订单数" value={formatNumber(item.orderCount)} />
      <RoiMini label="访客数" value={formatNumber(item.visitors)} />
      <RoiMini label="退款金额" value={formatYuan(item.refundAmount)} />
      <RoiMini label="退款率" value={`${item.refundRate.toFixed(2)}%`} />
      <RoiMini label="ROI" value={item.roi.toFixed(2)} />
      <RoiMini label="投放消耗" value={formatYuan(item.adSpend)} />
      <RoiMini label="真实利润" value={formatYuan(item.netProfit)} />
      <RoiMini label="净利率" value={`${item.netMargin.toFixed(2)}%`} />
    </div>
    <div className="mt-3 line-clamp-2 rounded-[14px] bg-[#F7FAFF] px-3 py-2 text-[11px] font-semibold leading-relaxed text-[#66768F]" title={item.aiAdvice}>
      AI 建议：{item.aiAdvice}
    </div>
  </article>
);

const TrendDetailBoard = ({ preset }: { preset: DashboardPreset }) => (
  <section className="glass-card-v2 p-6">
    <div className="flex items-start justify-between gap-4">
      <div>
        <h3 className="text-base font-bold text-[#10233F]">成交、退款与真实利润趋势</h3>
        <p className="mt-1 text-[12px] font-semibold text-[#66768F]">按日观察成交额、退款金额与真实利润变化，识别增长是否真正沉淀为利润。</p>
      </div>
      <span className="rounded-full bg-[#1677FF]/8 px-3 py-1 text-[11px] font-bold text-[#1677FF]">近 7 日</span>
    </div>
    <TrendLegend mode={preset.mode} />
    <InteractiveLineChart data={preset.chart} mode={preset.mode} heightClass="h-[260px]" />
    <div className="mt-4 grid grid-cols-7 gap-2">
      {preset.chart.map((item) => (
        <div key={item.date} className="rounded-[16px] border border-[#4984FF]/10 bg-white/64 p-3 text-[11px] font-bold">
          <div className="text-[#66768F]">{item.date}</div>
          <div className="mt-2 text-[#1677FF]">{formatYuan(item.grossSales)}</div>
          <div className="mt-1 text-[#FF8A1F]">退 {formatYuan(item.refundAmount)}</div>
          <div className={`mt-1 ${item.netProfit < 0 ? "text-[#FF4D4F]" : "text-[#25C46A]"}`}>利 {formatYuan(item.netProfit)}</div>
        </div>
      ))}
    </div>
  </section>
);

type ProfitWaterfallRow = {
  key: string;
  label: string;
  amount: number;
  remaining: number;
  tone: "blue" | "green" | "orange" | "red";
  trace?: string;
  note?: string;
};

const getProfitWaterfallRows = (preset: DashboardPreset): ProfitWaterfallRow[] => {
  const { metrics } = preset;
  let remaining = metrics.grossSales;
  const deductions: Array<Omit<ProfitWaterfallRow, "remaining">> = [
    { key: "refund", label: "退款冲减", amount: -metrics.refundAmount, tone: "orange", trace: "追溯订单 / SKU / 店铺", note: "占成交额比例" },
    { key: "productCost", label: "商品成本", amount: -metrics.productCost, tone: "blue", note: "占成交额比例" },
    { key: "platformFees", label: "平台扣点", amount: -metrics.platformFees, tone: "blue", note: "平台佣金与交易服务费" },
    { key: "adSpend", label: "投放费用", amount: -metrics.adSpend, tone: "orange", trace: "追溯渠道 / 计划 / 素材", note: `投放效率 ROAS ${metrics.roas.toFixed(2)}，仅作投放参考` },
    { key: "fulfillment", label: "物流仓储", amount: -metrics.fulfillmentCost, tone: "blue", note: "履约与仓配成本" },
    { key: "afterSales", label: "售后赔付", amount: -metrics.afterSalesCompensation, tone: "orange", trace: "追溯售后工单 / 商品" },
    { key: "returnDamage", label: "退货折损", amount: -metrics.returnDamageCost, tone: "orange", trace: "追溯退货商品 / 仓库" },
    { key: "labor", label: "人工运营", amount: -metrics.laborOperationCost, tone: "blue", note: "客服、运营、仓库人员分摊" },
    { key: "tax", label: "税费及其他", amount: -metrics.taxAndOtherCost, tone: "orange", trace: "追溯计提口径 / 主体 / 期间" },
  ];

  return [
    { key: "grossSales", label: "成交额", amount: metrics.grossSales, remaining: metrics.grossSales, tone: "blue", note: "全平台支付成交总额" },
    ...deductions.map((item) => {
      remaining += item.amount;
      return { ...item, remaining };
    }),
    {
      key: "netProfit",
      label: "真实利润",
      amount: metrics.netProfit,
      remaining: metrics.netProfit,
      tone: metrics.netProfit < 0 ? "red" : "green",
      note: "扣除全部真实经营费用后的结果",
    },
  ];
};

const getProfitScoreBreakdown = (preset: DashboardPreset) =>
  preset.mode === "risk"
    ? [
        { label: "净利率", desc: "低", deduct: 25, tone: "red" as const },
        { label: "退款率", desc: "偏高", deduct: 18, tone: "orange" as const },
        { label: "投放费用占比", desc: "偏高", deduct: 15, tone: "orange" as const },
        { label: "税费及其他", desc: "偏高", deduct: 8, tone: "orange" as const },
        { label: "售后与退货折损", desc: "偏高", deduct: 12, tone: "orange" as const },
      ]
    : [
        { label: "净利率", desc: "健康", deduct: 4, tone: "green" as const },
        { label: "退款率", desc: "可控", deduct: 3, tone: "green" as const },
        { label: "投放费用占比", desc: "正常", deduct: 4, tone: "green" as const },
        { label: "税费及其他", desc: "已计入", deduct: 2, tone: "blue" as const },
        { label: "售后与退货折损", desc: "较低", deduct: 2, tone: "green" as const },
      ];

const profitToneClass = {
  blue: "text-[#1677FF] bg-[#1677FF]/8 border-[#1677FF]/14",
  green: "text-[#18A957] bg-[#25C46A]/9 border-[#25C46A]/16",
  orange: "text-[#D66A00] bg-[#FF8A1F]/10 border-[#FF8A1F]/18",
  red: "text-[#FF4D4F] bg-[#FF4D4F]/9 border-[#FF4D4F]/18",
};

const ProfitStructureDetail = ({ preset }: { preset: DashboardPreset }) => {
  const { metrics } = preset;
  const rows = getProfitWaterfallRows(preset);
  const deductions = rows.filter((row) => row.amount < 0);
  const maxAmount = Math.max(...rows.map((row) => Math.abs(row.amount)), 1);
  const scoreRows = getProfitScoreBreakdown(preset);
  const afterSalesTotal = metrics.afterSalesCompensation + metrics.returnDamageCost;
  const isLoss = metrics.netProfit < 0;
  const costShareRows = [
    { label: "商品成本占比", value: metrics.productCost, tone: "blue" as const },
    { label: "退款冲减占比", value: metrics.refundAmount, tone: "orange" as const },
    { label: "投放费用占比", value: metrics.adSpend, tone: "orange" as const },
    { label: "平台扣点占比", value: metrics.platformFees, tone: "blue" as const },
    { label: "物流仓储占比", value: metrics.fulfillmentCost, tone: "blue" as const },
    { label: "售后赔付占比", value: metrics.afterSalesCompensation, tone: "orange" as const },
    { label: "税费及其他占比", value: metrics.taxAndOtherCost, tone: "orange" as const },
    { label: "人工运营占比", value: metrics.laborOperationCost, tone: "blue" as const },
  ];
  const groupedCosts = [
    { title: "收入与冲减", rows: [{ label: "成交额", value: metrics.grossSales, tone: "blue" as const }, { label: "退款冲减", value: -metrics.refundAmount, tone: "orange" as const, trace: "追溯" }] },
    { title: "经营成本", rows: [{ label: "商品成本", value: -metrics.productCost, tone: "blue" as const }, { label: "平台扣点", value: -metrics.platformFees, tone: "blue" as const }, { label: "物流仓储", value: -metrics.fulfillmentCost, tone: "blue" as const }] },
    { title: "销售费用", rows: [{ label: "投放费用", value: -metrics.adSpend, tone: "orange" as const, trace: "追溯" }, { label: "投放效率", value: metrics.roas, tone: "blue" as const, suffix: " ROAS" }] },
    { title: "履约与售后", rows: [{ label: "售后赔付", value: -metrics.afterSalesCompensation, tone: "orange" as const, trace: "追溯" }, { label: "退货折损", value: -metrics.returnDamageCost, tone: "orange" as const, trace: "追溯" }] },
    { title: "期间费用与其他", rows: [{ label: "人工运营", value: -metrics.laborOperationCost, tone: "blue" as const }, { label: "税费及其他", value: -metrics.taxAndOtherCost, tone: "orange" as const, trace: "追溯" }] },
    { title: "最终结果", rows: [{ label: "真实利润", value: metrics.netProfit, tone: isLoss ? "red" as const : "green" as const }, { label: "净利率", value: metrics.netMargin, tone: isLoss ? "red" as const : "green" as const, suffix: "%" }] },
  ];

  return (
    <div className="grid gap-4">
      <section className="grid grid-cols-[0.82fr_1.18fr] gap-4">
        <div className="grid gap-4">
          <section className="glass-card-v2 p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[12px] font-bold text-[#66768F]">核心结论</div>
                <h3 className="mt-1 text-[20px] font-black text-[#10233F]">真实利润是否健康</h3>
              </div>
              <span className="rounded-full border border-[#1677FF]/14 bg-[#1677FF]/8 px-3 py-1 text-[11px] font-black text-[#1677FF]">按统一财务口径计算</span>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <ProfitHeroMetric label="真实利润" value={formatCurrency(metrics.netProfit)} tone={isLoss ? "red" : "green"} />
              <ProfitHeroMetric label="净利率" value={`${metrics.netMargin.toFixed(2)}%`} tone={isLoss ? "red" : "green"} />
              <ProfitHeroMetric label="利润质量评分" value={`${metrics.profitScore} / 100`} tone={metrics.profitScore < 60 ? "orange" : "green"} />
              <ProfitHeroMetric label="退款率" value={`${metrics.refundRate.toFixed(2)}%`} tone={metrics.refundRate > 10 ? "orange" : "green"} />
            </div>
            <div className="mt-4 rounded-[18px] border border-[#FF8A1F]/16 bg-[#FFF7ED]/78 px-4 py-3 text-[13px] font-bold leading-relaxed text-[#9A4D00]">
              核心问题：退款与投放消耗叠加，真实利润由盈转亏。
            </div>
          </section>

          <section className="glass-card-v2 p-5">
            <div className="flex items-end justify-between gap-3">
              <div>
                <div className="text-[12px] font-bold text-[#66768F]">评分构成</div>
                <div className="mt-1 text-[34px] font-black leading-none text-[#10233F]">{metrics.profitScore}<span className="text-[16px] text-[#66768F]"> / 100</span></div>
              </div>
              <div className="h-16 w-16 rounded-full border-[8px] border-[#FF8A1F]/24 border-t-[#FF8A1F] bg-white shadow-soft" />
            </div>
            <div className="mt-4 grid gap-2">
              {scoreRows.map((item) => (
                <div key={item.label} className="grid grid-cols-[1fr_auto] items-center gap-3 rounded-[14px] border border-[#4984FF]/8 bg-white/68 px-3 py-2.5">
                  <div className="min-w-0">
                    <div className="text-[12px] font-bold text-[#10233F]">{item.label}</div>
                    <div className={`mt-0.5 text-[11px] font-bold ${item.tone === "red" ? "text-[#FF4D4F]" : item.tone === "orange" ? "text-[#D66A00]" : item.tone === "green" ? "text-[#18A957]" : "text-[#1677FF]"}`}>{item.desc}</div>
                  </div>
                  <span className={`rounded-full border px-2.5 py-1 text-[11px] font-black ${profitToneClass[item.tone]}`}>扣 {item.deduct} 分</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="glass-card-v2 p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-[18px] font-black text-[#10233F]">真实利润瀑布图</h3>
              <p className="mt-1 text-[12px] font-semibold text-[#66768F]">从成交额开始逐层扣减，直到最终真实利润。</p>
            </div>
            <span className={`rounded-full border px-3 py-1 text-[11px] font-black ${isLoss ? "border-[#FF4D4F]/18 bg-[#FF4D4F]/9 text-[#FF4D4F]" : "border-[#25C46A]/16 bg-[#25C46A]/9 text-[#18A957]"}`}>
              {isLoss ? "真实利润为负" : "真实利润为正"}
            </span>
          </div>
          <div className="mt-4 grid gap-2.5">
            {rows.map((row, index) => {
              const width = clamp((Math.abs(row.amount) / maxAmount) * 100, row.key === "netProfit" ? 8 : 12, 100);
              const isDeduction = row.amount < 0;
              return (
                <div key={row.key} className="rounded-[16px] border border-[#4984FF]/8 bg-white/70 px-3 py-2.5">
                  <div className="grid grid-cols-[92px_1fr_116px_114px] items-center gap-3">
                    <div>
                      <div className="text-[12px] font-black text-[#10233F]">{row.label}</div>
                      <div className="mt-0.5 text-[10px] font-bold text-[#7B8EA8]">{index === 0 ? "起点" : row.key === "netProfit" ? "结果" : "扣减"}</div>
                    </div>
                    <div className="min-w-0">
                      <div className="h-4 overflow-hidden rounded-full bg-[#EAF2FF]">
                        <div className={`h-full rounded-full ${row.tone === "red" ? "bg-[#FF4D4F]" : row.tone === "orange" ? "bg-[#FF8A1F]" : row.tone === "green" ? "bg-[#25C46A]" : "bg-[#1677FF]"}`} style={{ width: `${width}%` }} />
                      </div>
                      <div className="mt-1 truncate text-[10px] font-semibold text-[#7B8EA8]">{row.note}</div>
                    </div>
                    <div className={`text-right text-[13px] font-black ${isDeduction || row.tone === "red" ? "text-[#FF4D4F]" : row.tone === "green" ? "text-[#18A957]" : "text-[#1677FF]"}`}>
                      {isDeduction ? `-${formatYuan(Math.abs(row.amount))}` : formatYuan(row.amount)}
                    </div>
                    <div className="text-right">
                      <div className={`text-[12px] font-black ${row.remaining < 0 ? "text-[#FF4D4F]" : "text-[#10233F]"}`}>{formatYuan(row.remaining)}</div>
                      {row.trace && <button type="button" className="mt-1 rounded-full border border-[#1677FF]/14 bg-[#1677FF]/8 px-2 py-0.5 text-[10px] font-black text-[#1677FF]">查看来源</button>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </section>

      <section className="grid grid-cols-[0.95fr_1.05fr] gap-4">
        <section className="glass-card-v2 p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-[17px] font-black text-[#10233F]">成本结构占比</h3>
              <p className="mt-1 text-[12px] font-semibold text-[#66768F]">口径：占成交额比例。</p>
            </div>
          </div>
          <div className="mt-4 grid gap-3">
            {costShareRows.map((item) => {
              const ratio = (item.value / metrics.grossSales) * 100;
              return (
                <div key={item.label}>
                  <div className="mb-1.5 flex items-center justify-between text-[12px] font-bold">
                    <span className="text-[#42526A]">{item.label}</span>
                    <span className={item.tone === "orange" ? "text-[#D66A00]" : "text-[#1677FF]"}>{ratio.toFixed(2)}%</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-[#EAF2FF]">
                    <div className={`h-full rounded-full ${item.tone === "orange" ? "bg-[#FF8A1F]" : "bg-[#1677FF]"}`} style={{ width: `${clamp(ratio * 2.1, 5, 100)}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="glass-card-v2 p-5">
          <h3 className="text-[17px] font-black text-[#10233F]">利润恶化原因拆解</h3>
          <div className="mt-4 grid gap-2.5">
            {[
              `退款冲减金额较高，占成交额 ${((metrics.refundAmount / metrics.grossSales) * 100).toFixed(2)}%。`,
              `投放费用占比 ${metrics.adSpendRatio.toFixed(1)}%，消耗偏重。`,
              `售后赔付与退货折损合计 ${formatYuan(afterSalesTotal)}，继续侵蚀利润。`,
              `税费及其他费用占比 ${((metrics.taxAndOtherCost / metrics.grossSales) * 100).toFixed(1)}%，需要纳入真实利润口径。`,
              "商品成本与平台扣点叠加后，剩余利润空间不足。",
            ].map((item, index) => (
              <div key={item} className="flex gap-3 rounded-[15px] border border-[#4984FF]/8 bg-white/70 px-3 py-2.5">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#1677FF]/9 text-[11px] font-black text-[#1677FF]">{index + 1}</span>
                <span className="text-[12px] font-bold leading-relaxed text-[#42526A]">{item}</span>
              </div>
            ))}
          </div>
        </section>
      </section>

      <section className="glass-card-v2 p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-[17px] font-black text-[#10233F]">真实利润拆解与追溯入口</h3>
            <p className="mt-1 text-[12px] font-semibold text-[#66768F]">按收入、成本、销售费用、售后履约和期间费用分组，可继续追溯来源。</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3">
          {groupedCosts.map((group) => (
            <article key={group.title} className="rounded-[18px] border border-[#4984FF]/10 bg-white/68 p-4">
              <h4 className="text-[13px] font-black text-[#10233F]">{group.title}</h4>
              <div className="mt-3 grid gap-2">
                {group.rows.map((row) => (
                  <div key={`${group.title}-${row.label}`} className="flex items-center justify-between gap-3 rounded-[12px] bg-[#F7FAFF] px-3 py-2">
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-[#66768F]">{row.label}</div>
                      {row.trace && <button type="button" className="mt-1 text-[10px] font-black text-[#1677FF]">追溯</button>}
                    </div>
                    <div className={`shrink-0 text-right text-[12px] font-black ${row.tone === "red" ? "text-[#FF4D4F]" : row.tone === "green" ? "text-[#18A957]" : row.tone === "orange" ? "text-[#D66A00]" : "text-[#1677FF]"}`}>
                      {row.suffix === "%" ? `${Number(row.value).toFixed(2)}%` : row.suffix === " ROAS" ? `${Number(row.value).toFixed(2)}` : Number(row.value) < 0 ? `-${formatYuan(Math.abs(Number(row.value)))}` : formatYuan(Number(row.value))}
                      {row.suffix === " ROAS" && <span className="ml-1 text-[10px] text-[#66768F]">ROAS</span>}
                    </div>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};

const ProfitHeroMetric = ({ label, value, tone }: { label: string; value: string; tone: "blue" | "green" | "orange" | "red" }) => (
  <div className={`rounded-[18px] border p-4 ${profitToneClass[tone]}`}>
    <div className="text-[11px] font-bold opacity-75">{label}</div>
    <div className="mt-2 text-[24px] font-black leading-none">{value}</div>
  </div>
);

const MetricsDetailBoard = ({ preset, initialTab }: { preset: DashboardPreset; initialTab: MetricTab }) => {
  const [tab, setTab] = useState<MetricTab>(initialTab);
  useEffect(() => setTab(initialTab), [initialTab, preset.mode]);
  const detailData = useMemo(() => buildKpiDetailData(preset), [preset]);
  const current = detailData[tab];

  return (
    <section className="grid gap-4">
      <div className="glass-card-v2 p-5">
        <div className="flex flex-wrap gap-2">
          {Object.entries(detailData).map(([key, item]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key as MetricTab)}
              className={`rounded-full border px-4 py-2 text-xs font-bold transition ${tab === key ? "border-transparent bg-[#1677FF] text-white shadow-[0_12px_26px_-18px_rgba(22,119,255,0.9)]" : "border-[#4984FF]/12 bg-white/70 text-[#66768F] hover:text-[#1677FF]"}`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-[0.82fr_1.18fr] gap-4">
          <div className="rounded-[22px] border border-[#4984FF]/10 bg-white/66 p-5">
            <div className="text-[12px] font-bold text-[#66768F]">当前指标总览</div>
            <div className={`mt-3 text-[34px] font-bold leading-none ${metricToneText[current.tone]}`}>{current.total}</div>
            <div className="mt-3 text-[12px] font-bold text-[#66768F]">
              较昨日 <TrendText value={current.trend} forceBad={tab === "refund" || current.trend === "由盈转亏"} />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {current.summary.map((item) => (
                <MetricSummaryChip key={item.label} item={item} />
              ))}
            </div>
          </div>
          <div className="rounded-[22px] border border-[#4984FF]/10 bg-white/66 p-5">
            <div className="flex items-center justify-between text-[12px] font-bold text-[#66768F]">
              <span>{current.chartTitle}</span>
              <span>近 7 日</span>
            </div>
            <MetricSpecificTrendChart detail={current} />
          </div>
        </div>
      </div>
      <section className="glass-card-v2 p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-[#10233F]">四平台拆分</h3>
            <p className="mt-1 text-[12px] font-semibold text-[#66768F]">{current.platformSubtitle}</p>
          </div>
          <span className={`rounded-full border px-3 py-1 text-[11px] font-bold ${metricTonePill[current.tone]}`}>{current.focusLabel}</span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {current.platformBreakdown.map((item) => (
            <MetricPlatformCard key={item.platform} item={item} />
          ))}
        </div>
      </section>
      <section className="rounded-[24px] border border-[#1677FF]/10 bg-[#1677FF]/6 p-5">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/80 text-[#1677FF] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <div className="text-[14px] font-bold text-[#10233F]">{current.judgement.title}</div>
            <p className="mt-1 text-[12px] font-semibold leading-relaxed text-[#42526A]">{current.judgement.desc}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {current.judgement.actions.map((action) => (
                <span key={action} className="rounded-full border border-white/70 bg-white/70 px-3 py-1 text-[11px] font-bold text-[#1677FF]">
                  {action}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>
    </section>
  );
};

type MetricTone = "blue" | "green" | "orange" | "red";
type KpiDetailField = { label: string; value: string; tone?: MetricTone };
type KpiDetailPlatform = {
  platform: string;
  status: string;
  tone: MetricTone;
  primaryLabel: string;
  primaryValue: string;
  shareLabel: string;
  share: number;
  fields: KpiDetailField[];
  ai: string;
};
type KpiDetailSection = {
  label: string;
  total: string;
  trend: string;
  tone: MetricTone;
  focusLabel: string;
  chartTitle: string;
  platformSubtitle: string;
  summary: KpiDetailField[];
  trendData: { date: string; primary: number; secondary: number; third?: number }[];
  trendLabels: { primary: string; secondary: string; third?: string };
  chartType: MetricTab;
  platformBreakdown: KpiDetailPlatform[];
  judgement: { title: string; desc: string; actions: string[] };
};

const metricToneText: Record<MetricTone, string> = {
  blue: "text-[#1677FF]",
  green: "text-[#25C46A]",
  orange: "text-[#FF8A1F]",
  red: "text-[#FF4D4F]",
};

const metricTonePill: Record<MetricTone, string> = {
  blue: "border-[#1677FF]/12 bg-[#1677FF]/8 text-[#1677FF]",
  green: "border-[#25C46A]/15 bg-[#25C46A]/10 text-[#18A957]",
  orange: "border-[#FFB45C]/18 bg-[#FFB45C]/12 text-[#D66A00]",
  red: "border-[#FF4D4F]/18 bg-[#FF4D4F]/10 text-[#FF4D4F]",
};

const MetricSummaryChip = ({ item }: { item: KpiDetailField }) => (
  <div className="rounded-[16px] border border-[#4984FF]/10 bg-white/68 px-3 py-2">
    <div className="text-[10px] font-bold text-[#7B8EA8]">{item.label}</div>
    <div className={`mt-1 text-[14px] font-bold ${metricToneText[item.tone ?? "blue"]}`}>{item.value}</div>
  </div>
);

const MetricPlatformCard = ({ item }: { item: KpiDetailPlatform }) => (
  <article className="rounded-[22px] border border-[#4984FF]/10 bg-white/68 p-4 transition hover:-translate-y-0.5 hover:border-[#1677FF]/20 hover:shadow-[0_18px_40px_-28px_rgba(22,119,255,0.8)]">
    <div className="flex items-start justify-between gap-3">
      <PlatformBadge platform={item.platform} size="table" />
      <span className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${metricTonePill[item.tone]}`}>{item.status}</span>
    </div>
    <div className="mt-4 flex items-end justify-between gap-3">
      <div>
        <div className="text-[11px] font-bold text-[#7B8EA8]">{item.primaryLabel}</div>
        <div className={`mt-1 text-[24px] font-bold leading-none ${metricToneText[item.tone]}`}>{item.primaryValue}</div>
      </div>
      <div className="text-right text-[11px] font-bold text-[#66768F]">
        <div>{item.shareLabel}</div>
        <div className="mt-1 text-[#10233F]">{item.share.toFixed(1)}%</div>
      </div>
    </div>
    <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#EAF2FF]">
      <div className="h-full rounded-full" style={{ width: `${clamp(item.share, 4, 100)}%`, background: platformColor(item.platform) }} />
    </div>
    <div className="mt-3 grid grid-cols-3 gap-2">
      {item.fields.map((field) => (
        <RoiMini key={field.label} label={field.label} value={field.value} />
      ))}
    </div>
    <div className="mt-3 rounded-[14px] bg-[#F7FAFF] px-3 py-2 text-[11px] font-semibold leading-relaxed text-[#42526A]">
      AI 判断：{item.ai}
    </div>
  </article>
);

const buildKpiDetailData = (preset: DashboardPreset): Record<MetricTab, KpiDetailSection> => {
  const platforms = getPlatformBreakdown(preset);
  const refundItems = preset.refundWarningBoard.items;
  const totalOrders = preset.metrics.orderCount;
  const totalVisitors = preset.visitors;
  const totalSales = preset.metrics.grossSales;
  const totalRefund = preset.metrics.refundAmount;
  const totalProfit = preset.metrics.netProfit;
  const refundOrdersByPlatform = new Map<string, number>();
  const abnormalSkuByPlatform = new Map<string, number>();
  const abnormalRefundByPlatform = new Map<string, number>();
  const issueByPlatform = new Map<string, RefundWarningItem>();
  refundItems.forEach((item) => {
    refundOrdersByPlatform.set(item.platform, (refundOrdersByPlatform.get(item.platform) ?? 0) + item.refundOrders);
    abnormalSkuByPlatform.set(item.platform, (abnormalSkuByPlatform.get(item.platform) ?? 0) + 1);
    abnormalRefundByPlatform.set(item.platform, (abnormalRefundByPlatform.get(item.platform) ?? 0) + item.refundAmount);
    const previous = issueByPlatform.get(item.platform);
    if (!previous || item.refundAmount > previous.refundAmount) issueByPlatform.set(item.platform, item);
  });
  const refundOrdersTotal = platforms.reduce((sum, item) => sum + (refundOrdersByPlatform.get(item.platform) ?? Math.round(item.orderCount * item.refundRate * 0.01)), 0);
  const lowProfitOrderRatio = preset.mode === "risk" ? 18.6 : 5.4;
  const orderQualityScore = preset.mode === "risk" ? 58 : 87;
  const conversionRate = (totalOrders / totalVisitors) * 100;
  const revenuePerVisitor = totalSales / totalVisitors;
  const trafficQualityScore = preset.mode === "risk" ? 61 : 85;
  const negativeSkuCount = [...preset.profitRankingBoard.lowProfits, ...preset.profitRankingBoard.topProfits].filter((item) => item.netProfit < 0).length + (preset.mode === "risk" ? 5 : 0);
  const highestProfitPlatform = [...platforms].sort((a, b) => b.netProfit - a.netProfit)[0];
  const lowestProfitPlatform = [...platforms].sort((a, b) => a.netProfit - b.netProfit)[0];
  const costSplit = allocatePlatformProfitCosts(platforms, preset);

  const orderTrend = preset.chart.map((point, index) => {
    const wave = [0.97, 1.02, 0.99, 1.04, 1.01, 1.05, 1.03][index] ?? 1;
    const orders = Math.round((point.grossSales / preset.metrics.avgOrderValue) * wave);
    return { date: point.date, primary: orders, secondary: Math.round(orders * (point.refundAmount / point.grossSales)) };
  });
  const visitorTrend = preset.chart.map((point, index) => {
    const trafficWave = [0.98, 1.04, 1.01, 1.06, 1.02, 1.05, 1.03][index] ?? 1;
    const visitors = Math.round((point.grossSales / totalSales) * totalVisitors * trafficWave);
    const orders = Math.round((point.grossSales / preset.metrics.avgOrderValue) * ([0.99, 1.01, 0.98, 1.03, 1.02, 1.04, 1.0][index] ?? 1));
    return { date: point.date, primary: visitors, secondary: (orders / visitors) * 100 };
  });
  const refundTrend = preset.chart.map((point) => ({ date: point.date, primary: point.refundAmount, secondary: (point.refundAmount / point.grossSales) * 100 }));
  const profitTrend = preset.chart.map((point) => ({ date: point.date, primary: point.netProfit, secondary: point.grossSales }));

  const orderPlatforms: KpiDetailPlatform[] = platforms.map((item) => {
    const refundOrders = refundOrdersByPlatform.get(item.platform) ?? Math.round(item.orderCount * item.refundRate * 0.01);
    const ratio = preset.mode === "risk" ? (item.platform === "抖音" ? 26 : item.platform === "淘宝" ? 21 : item.platform === "拼多多" ? 16 : 10) : item.platform === "抖音" ? 8 : item.platform === "淘宝" ? 6 : 4;
    const status = item.orderCount > totalOrders * 0.28 && item.netProfit < 0 ? "低质量放量" : item.refundRate > (preset.mode === "risk" ? 10 : 5.5) ? "订单质量偏低" : ratio > 14 ? "结构待优化" : "健康增长";
    const tone: MetricTone = status === "健康增长" ? "green" : status === "结构待优化" ? "orange" : "red";
    return {
      platform: item.platform,
      status,
      tone,
      primaryLabel: "订单数",
      primaryValue: formatNumber(item.orderCount),
      shareLabel: "订单占比",
      share: (item.orderCount / totalOrders) * 100,
      fields: [
        { label: "成交额", value: formatYuan(item.sales) },
        { label: "客单价", value: formatYuan(item.sales / item.orderCount) },
        { label: "退款订单", value: formatNumber(refundOrders) },
        { label: "退款率", value: `${item.refundRate.toFixed(1)}%` },
        { label: "利润贡献", value: formatYuan(item.netProfit) },
        { label: "低利订单", value: `${ratio.toFixed(1)}%` },
      ],
      ai:
        status === "健康增长"
          ? "订单增长与真实利润同步，退款订单占比可控，当前放量质量较好。"
          : status === "低质量放量"
            ? "订单增长没有转化为利润贡献，新增订单可能来自低利润 SKU，建议暂停扩量。"
            : "订单增长伴随退款或低利润订单上升，需要优化商品结构和投放入口。",
    };
  });

  const visitorPlatforms: KpiDetailPlatform[] = platforms.map((item) => {
    const platformConversion = (item.orderCount / item.visitors) * 100;
    const status = item.visitors > totalVisitors * 0.28 && item.netProfit < 0 ? "低效流量" : item.refundRate > (preset.mode === "risk" ? 10 : 6) ? "人群需优化" : platformConversion < conversionRate * 0.92 ? "转化偏低" : "高质量流量";
    const tone: MetricTone = status === "高质量流量" ? "green" : status === "转化偏低" ? "orange" : "red";
    return {
      platform: item.platform,
      status,
      tone,
      primaryLabel: "访客数",
      primaryValue: formatNumber(item.visitors),
      shareLabel: "流量占比",
      share: (item.visitors / totalVisitors) * 100,
      fields: [
        { label: "转化率", value: `${platformConversion.toFixed(2)}%` },
        { label: "订单数", value: formatNumber(item.orderCount) },
        { label: "成交额", value: formatYuan(item.sales) },
        { label: "客单价", value: formatYuan(item.sales / item.orderCount) },
        { label: "退款率", value: `${item.refundRate.toFixed(1)}%` },
        { label: "利润贡献", value: formatYuan(item.netProfit) },
      ],
      ai:
        status === "高质量流量"
          ? "访客增长能够稳定转化为订单和利润，当前流量质量较好。"
          : status === "低效流量"
            ? "访客增长没有带来利润增长，建议收窄投放人群并排查低转化素材。"
            : "流量入口存在转化或售后匹配问题，需要优化人群和商品承接页。",
    };
  });

  const refundPlatforms: KpiDetailPlatform[] = platforms.map((item) => {
    const issue = issueByPlatform.get(item.platform);
    const refundOrders = refundOrdersByPlatform.get(item.platform) ?? Math.round(item.orderCount * item.refundRate * 0.01);
    const abnormalRefund = abnormalRefundByPlatform.get(item.platform) ?? Math.round(item.refundAmount * (preset.mode === "risk" ? 0.48 : 0.22));
    const abnormalRatio = (abnormalRefund / Math.max(1, item.refundAmount)) * 100;
    const status = issue?.severity === "critical" ? "异常集中退款" : issue?.severity === "high" ? "高风险" : item.refundRate > (preset.mode === "risk" ? 10 : 5.5) ? "退款激增" : item.refundRate > 5 ? "关注" : "正常";
    const tone: MetricTone = status === "正常" ? "green" : status === "关注" ? "orange" : "red";
    return {
      platform: item.platform,
      status,
      tone,
      primaryLabel: "退款金额",
      primaryValue: formatYuan(item.refundAmount),
      shareLabel: "退款占比",
      share: (item.refundAmount / totalRefund) * 100,
      fields: [
        { label: "退款订单", value: formatNumber(refundOrders) },
        { label: "退款率", value: `${item.refundRate.toFixed(2)}%` },
        { label: "异常 SKU", value: `${abnormalSkuByPlatform.get(item.platform) ?? 0} 个` },
        { label: "异常贡献", value: `${abnormalRatio.toFixed(1)}%` },
        { label: "主要原因", value: issue?.issueText ?? (preset.mode === "risk" ? "退款上升" : "轻微波动") },
        { label: "严重程度", value: status },
      ],
      ai: issue
        ? `${issue.sku} 出现${issue.issueText}，${issue.reason}`
        : preset.mode === "risk"
          ? "退款金额上升较快，需要继续排查 SKU 与售后原因。"
          : "退款水平处于健康区间，暂未形成集中异常。",
    };
  });

  const profitPlatforms: KpiDetailPlatform[] = platforms.map((item) => {
    const split = costSplit[item.platform];
    const status = item.netProfit < 0 ? "亏损" : item.netMargin < 2 ? "接近盈亏线" : item.netMargin < 8 ? "利润收窄" : "稳定盈利";
    const finalStatus = preset.mode === "risk" && item.netProfit < 0 && item.sales > totalSales * 0.25 ? "由盈转亏" : status;
    const tone: MetricTone = finalStatus === "稳定盈利" ? "green" : finalStatus === "利润收窄" || finalStatus === "接近盈亏线" ? "orange" : "red";
    return {
      platform: item.platform,
      status: finalStatus,
      tone,
      primaryLabel: "真实利润",
      primaryValue: formatYuan(item.netProfit),
      shareLabel: "利润占比",
      share: (Math.abs(item.netProfit) / Math.max(1, platforms.reduce((sum, row) => sum + Math.abs(row.netProfit), 0))) * 100,
      fields: [
        { label: "成交额", value: formatYuan(item.sales) },
        { label: "退款金额", value: formatYuan(item.refundAmount) },
        { label: "商品成本", value: formatYuan(split.productCost) },
        { label: "平台扣点", value: formatYuan(split.platformFees) },
        { label: "投放费用", value: formatYuan(item.adSpend) },
        { label: "税费及其他", value: formatYuan(split.taxAndOtherCost) },
        { label: "净利率", value: `${item.netMargin.toFixed(2)}%` },
      ],
      ai:
        item.netProfit < 0
          ? "成交额仍有贡献，但退款、投放与售后成本同步偏高，真实利润已被吞噬。"
          : item.netMargin < 8
            ? "当前仍盈利，但净利率收窄，需要控制投放和退款成本。"
            : "利润贡献稳定，成本结构健康，可作为稳定经营平台继续维护。",
    };
  });

  return {
    orders: {
      label: "订单数",
      total: formatNumber(totalOrders),
      trend: preset.trends.orderCount,
      tone: "blue",
      focusLabel: "订单质量诊断",
      chartTitle: "订单数与退款订单趋势",
      platformSubtitle: "围绕订单占比、客单价、退款订单和利润贡献判断订单增长质量",
      summary: [
        { label: "平均客单价", value: formatYuan(preset.metrics.avgOrderValue), tone: "blue" },
        { label: "退款订单数", value: formatNumber(refundOrdersTotal), tone: preset.mode === "risk" ? "red" : "orange" },
        { label: "低利润订单占比", value: `${lowProfitOrderRatio.toFixed(1)}%`, tone: preset.mode === "risk" ? "red" : "green" },
        { label: "订单质量评分", value: `${orderQualityScore} 分`, tone: preset.mode === "risk" ? "orange" : "green" },
      ],
      trendData: orderTrend,
      trendLabels: { primary: "订单数", secondary: "退款订单" },
      chartType: "orders",
      platformBreakdown: orderPlatforms,
      judgement: {
        title: preset.mode === "risk" ? "订单增长质量偏低" : "订单增长质量健康",
        desc:
          preset.mode === "risk"
            ? "抖音订单增长明显，但退款率和低利润订单占比同步升高，新增订单质量偏低，建议暂停低利润 SKU 扩量。"
            : "订单增长主要来自京东和淘宝，退款率保持稳定，真实利润同步提升，订单质量较健康。",
        actions: preset.mode === "risk" ? ["暂停低利润 SKU 扩量", "复查新增订单来源", "提高高利润 SKU 占比"] : ["保持健康放量", "继续优化高客单 SKU", "观察轻微退款商品"],
      },
    },
    visitors: {
      label: "访客数",
      total: formatNumber(totalVisitors),
      trend: preset.trends.visitors,
      tone: "blue",
      focusLabel: "流量质量诊断",
      chartTitle: "访客数与转化率趋势",
      platformSubtitle: "围绕流量占比、转化率、成交贡献和退款率判断流量是否有效",
      summary: [
        { label: "整体转化率", value: `${conversionRate.toFixed(2)}%`, tone: "blue" },
        { label: "成交订单数", value: formatNumber(totalOrders), tone: "green" },
        { label: "人均成交贡献", value: formatYuan(revenuePerVisitor), tone: "blue" },
        { label: "流量质量评分", value: `${trafficQualityScore} 分`, tone: preset.mode === "risk" ? "orange" : "green" },
      ],
      trendData: visitorTrend,
      trendLabels: { primary: "访客数", secondary: "转化率" },
      chartType: "visitors",
      platformBreakdown: visitorPlatforms,
      judgement: {
        title: preset.mode === "risk" ? "新增流量人群匹配度不足" : "流量增长能带来有效转化",
        desc:
          preset.mode === "risk"
            ? "抖音访客增长较快，但转化率下降且退款率升高，说明新增流量人群匹配度不足，建议收窄投放人群。"
            : "访客增长主要来自淘宝和京东，转化率稳定提升，流量质量较好，可继续保持当前获客节奏。",
        actions: preset.mode === "risk" ? ["收窄投放人群", "复查低转化素材", "保留高利润流量入口"] : ["保持获客节奏", "优化抖音承接页", "放大高转化入口"],
      },
    },
    refund: {
      label: "退款金额",
      total: formatYuan(totalRefund),
      trend: preset.trends.refundAmount,
      tone: preset.mode === "risk" ? "red" : "orange",
      focusLabel: "退款异常诊断",
      chartTitle: "退款金额与退款率趋势",
      platformSubtitle: "围绕退款金额、异常 SKU、退款原因和严重程度定位售后风险来源",
      summary: [
        { label: "退款率", value: `${preset.metrics.refundRate.toFixed(2)}%`, tone: preset.mode === "risk" ? "red" : "green" },
        { label: "退款订单数", value: formatNumber(refundOrdersTotal), tone: preset.mode === "risk" ? "red" : "orange" },
        { label: "异常 SKU 数", value: `${preset.refundWarningBoard.abnormalSkuCount} 个`, tone: preset.mode === "risk" ? "red" : "orange" },
        { label: "异常退款贡献", value: formatYuan(preset.refundWarningBoard.abnormalRefundAmount), tone: preset.mode === "risk" ? "red" : "orange" },
      ],
      trendData: refundTrend,
      trendLabels: { primary: "退款金额", secondary: "退款率" },
      chartType: "refund",
      platformBreakdown: refundPlatforms,
      judgement: {
        title: preset.mode === "risk" ? "退款异常正在侵蚀利润" : "退款处于健康区间",
        desc:
          preset.mode === "risk"
            ? "淘宝退款金额集中在无线降噪蓝牙耳机 Pro，近 48 小时退款订单异常增加，主要原因为音质与延迟问题，建议暂停该 SKU 投放并排查批次。"
            : "当前退款率处于健康区间，仅少量 SKU 出现轻微退款上升，建议继续观察售后原因。",
        actions: preset.mode === "risk" ? ["暂停异常 SKU 投放", "排查批次质量", "生成售后分层方案"] : ["补充详情页说明", "观察轻微异常 SKU", "优化售后 FAQ"],
      },
    },
    profit: {
      label: "真实利润",
      total: formatYuan(totalProfit),
      trend: preset.trends.netProfit,
      tone: totalProfit < 0 ? "red" : "green",
      focusLabel: "利润结构诊断",
      chartTitle: "真实利润与成交额趋势",
      platformSubtitle: "围绕成本拆解、净利率和平台利润贡献判断利润被谁贡献或吞噬",
      summary: [
        { label: "净利率", value: `${preset.metrics.netMargin.toFixed(2)}%`, tone: totalProfit < 0 ? "red" : "green" },
        { label: "最高利润平台", value: `${highestProfitPlatform.platform} ${formatYuan(highestProfitPlatform.netProfit)}`, tone: "green" },
        { label: "最低利润平台", value: `${lowestProfitPlatform.platform} ${formatYuan(lowestProfitPlatform.netProfit)}`, tone: lowestProfitPlatform.netProfit < 0 ? "red" : "orange" },
        { label: "负利润 SKU 数", value: `${negativeSkuCount} 个`, tone: preset.mode === "risk" ? "red" : "orange" },
      ],
      trendData: profitTrend,
      trendLabels: { primary: "真实利润", secondary: "成交额" },
      chartType: "profit",
      platformBreakdown: profitPlatforms,
      judgement: {
        title: preset.mode === "risk" ? "成交增长掩盖真实亏损" : "利润结构整体健康",
        desc:
          preset.mode === "risk"
            ? "抖音和淘宝贡献了主要成交额，但退款金额与投放费用同步偏高，导致真实利润为负，建议优先处理低利润 SKU 和低 ROI 投放计划。"
            : "京东和淘宝贡献了主要真实利润，净利率保持稳定，抖音投放效率略低但未影响整体盈利。",
        actions: preset.mode === "risk" ? ["处理低利润榜前 5", "压降高退款 SKU", "下调低效投放计划"] : ["放量高利润 SKU", "控制低利润投放", "保持成本结构"],
      },
    },
  };
};

const MetricSpecificTrendChart = ({ detail }: { detail: KpiDetailSection }) => {
  const width = 620;
  const height = 178;
  const pad = { left: 18, right: 26, top: 18, bottom: 24 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const xFor = (index: number) => pad.left + (plotW / Math.max(1, detail.trendData.length - 1)) * index;
  const normalize = (values: number[], invert = true) => {
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = max - min || 1;
    return values.map((value) => pad.top + (invert ? 1 - (value - min) / span : (value - min) / span) * plotH);
  };
  const pathFrom = (values: number[]) => {
    const ys = normalize(values);
    return ys.map((y, index) => `${index === 0 ? "M" : "L"} ${xFor(index).toFixed(1)} ${y.toFixed(1)}`).join(" ");
  };
  const primaryValues = detail.trendData.map((item) => item.primary);
  const secondaryValues = detail.trendData.map((item) => item.secondary);
  const primaryY = normalize(primaryValues);
  const secondaryY = normalize(secondaryValues);
  const barValues = detail.chartType === "orders" ? secondaryValues : detail.chartType === "refund" ? primaryValues : [];
  const barMax = Math.max(...barValues, 1);
  const profitAreaPath =
    detail.chartType === "profit"
      ? `${detail.trendData
          .map((item, index) => `${index === 0 ? "M" : "L"} ${xFor(index).toFixed(1)} ${normalize(detail.trendData.map((row) => row.secondary))[index].toFixed(1)}`)
          .join(" ")} L ${xFor(detail.trendData.length - 1).toFixed(1)} ${height - pad.bottom} L ${xFor(0).toFixed(1)} ${height - pad.bottom} Z`
      : "";
  const mainColor = detail.chartType === "profit" ? (detail.tone === "red" ? "#FF4D4F" : "#25C46A") : "#1677FF";
  const secondaryColor = detail.chartType === "refund" || detail.chartType === "orders" ? "#FF8A1F" : "#25C46A";

  return (
    <div className="mt-3 overflow-hidden rounded-[18px] border border-[#4984FF]/10 bg-[#F8FBFF] px-3 pb-2 pt-3">
      <div className="mb-2 flex flex-wrap items-center gap-3 text-[10px] font-bold text-[#66768F]">
        <span className="inline-flex items-center gap-1.5">
          <i className="h-2 w-2 rounded-full" style={{ background: mainColor }} />
          {detail.trendLabels.primary}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <i className="h-2 w-2 rounded-full" style={{ background: detail.chartType === "profit" ? "#B8D8FF" : secondaryColor }} />
          {detail.trendLabels.secondary}
        </span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-[178px] w-full overflow-hidden">
        <defs>
          <linearGradient id={`metricArea-${detail.chartType}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#1677FF" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#1677FF" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {[0, 1, 2].map((line) => (
          <line key={line} x1={pad.left} x2={width - pad.right} y1={pad.top + (plotH / 2) * line} y2={pad.top + (plotH / 2) * line} stroke="#DDEBFF" strokeDasharray="4 6" />
        ))}
        {detail.chartType === "profit" && <path d={profitAreaPath} fill={`url(#metricArea-${detail.chartType})`} />}
        {barValues.map((value, index) => {
          const barHeight = Math.max(12, (value / barMax) * (plotH * 0.72));
          return (
            <rect
              key={`${detail.chartType}-${index}`}
              x={xFor(index) - 10}
              y={height - pad.bottom - barHeight}
              width={20}
              height={barHeight}
              rx={7}
              fill={detail.chartType === "refund" ? "#FF8A1F" : "#FFB45C"}
              opacity={detail.chartType === "refund" ? 0.78 : 0.58}
            />
          );
        })}
        {detail.chartType !== "refund" && <path d={pathFrom(primaryValues)} fill="none" stroke={mainColor} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />}
        {detail.chartType === "refund" && <path d={pathFrom(secondaryValues)} fill="none" stroke="#FF4D4F" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />}
        {detail.chartType === "visitors" && <path d={pathFrom(secondaryValues)} fill="none" stroke="#25C46A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />}
        {detail.chartType === "profit" &&
          detail.trendData.map((item, index) => (
            <circle key={item.date} cx={xFor(index)} cy={primaryY[index]} r={3.5} fill={item.primary < 0 ? "#FF4D4F" : "#25C46A"} stroke="#fff" strokeWidth="2" />
          ))}
        {detail.chartType === "visitors" &&
          detail.trendData.map((item, index) => <circle key={item.date} cx={xFor(index)} cy={secondaryY[index]} r={3} fill="#25C46A" stroke="#fff" strokeWidth="2" />)}
        {detail.trendData.map((item, index) => (
          <text key={item.date} x={xFor(index)} y={height - 5} textAnchor="middle" className="fill-[#7B8EA8] text-[10px] font-bold">
            {item.date.slice(3)}
          </text>
        ))}
      </svg>
    </div>
  );
};

const platformLogoMap: Record<string, string> = {
  淘宝: "/pingtai/taobao.png",
  京东: "/pingtai/jd.png",
  抖音: "/pingtai/douyin.png",
  拼多多: "/pingtai/pdd.png",
};

const statusToneClass: Record<RoiStatus, string> = {
  healthy: "border-[#25C46A]/15 bg-[#25C46A]/10 text-[#18A957]",
  watch: "border-[#FFB45C]/18 bg-[#FFB45C]/12 text-[#D66A00]",
  warning: "border-[#FF8A1F]/18 bg-[#FF8A1F]/12 text-[#FF8A1F]",
  danger: "border-[#FF4D4F]/18 bg-[#FF4D4F]/10 text-[#FF4D4F]",
};

const severityToneClass: Record<RefundSeverity, string> = {
  low: "border-[#25C46A]/15 bg-[#25C46A]/10 text-[#18A957]",
  medium: "border-[#FFB45C]/18 bg-[#FFB45C]/12 text-[#D66A00]",
  high: "border-[#FF8A1F]/18 bg-[#FF8A1F]/12 text-[#FF8A1F]",
  critical: "border-[#FF4D4F]/18 bg-[#FF4D4F]/10 text-[#FF4D4F]",
};

const severityText: Record<RefundSeverity, string> = {
  low: "轻微",
  medium: "关注",
  high: "高风险",
  critical: "立即处理",
};

const platformColor = (platform: string) =>
  platform === "淘宝" ? "#FF8A1F" : platform === "京东" ? "#E23A3A" : platform === "抖音" ? "#1677FF" : platform === "拼多多" ? "#25C46A" : "#68A8FF";

const PlatformBadge = ({ platform, compact = false, size = "home" }: { platform: string; compact?: boolean; size?: "home" | "detail" | "table" }) => {
  const logo = platformLogoMap[platform];
  const tray = size === "detail" ? "h-11 w-11" : size === "table" ? "h-9 w-9" : compact ? "h-8 w-8" : "h-9 w-9";
  const logoSize = size === "detail" ? "h-8 w-8" : size === "table" ? "h-[26px] w-[26px]" : compact ? "h-5 w-5" : "h-6 w-6";
  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      <span className={`${tray} grid shrink-0 place-items-center rounded-full border border-[#4984FF]/10 bg-white/82 shadow-[inset_0_1px_0_rgba(255,255,255,0.82)]`}>
        {logo ? <img src={logo} alt={`${platform} logo`} className={`${logoSize} object-contain`} /> : <span className={`${logoSize} rounded-full bg-[#1677FF]/10`} />}
      </span>
      <span className={`truncate ${size === "detail" ? "text-[15px]" : ""}`}>{platform}</span>
    </span>
  );
};

const RoiBoard = ({ preset }: { preset: DashboardPreset }) => {
  const { roiBoard } = preset;
  const [warningValue, setWarningValue] = useState(roiBoard.warningValue);
  const [draftValue, setDraftValue] = useState(String(roiBoard.warningValue));
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    setWarningValue(roiBoard.warningValue);
    setDraftValue(String(roiBoard.warningValue));
    setSaved(false);
  }, [roiBoard.warningValue, preset.mode]);
  const platforms = roiBoard.platforms.map((item) => ({ ...item, ...getRoiStatus(item, warningValue, preset.mode) }));
  const saveWarning = () => {
    const next = Number.parseFloat(draftValue);
    if (!Number.isFinite(next) || next <= 0) return;
    setWarningValue(next);
    setDraftValue(next.toFixed(1));
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };
  return (
    <article className="dash-load-stagger glass-card-v2 relative p-6">
      {saved && (
        <div className="absolute right-6 top-5 z-20 rounded-full border border-[#25C46A]/20 bg-white/92 px-3 py-2 text-[12px] font-bold text-[#18A957] shadow-[0_16px_34px_-24px_rgba(24,169,87,0.8)]">
          ROI 预警值已更新
        </div>
      )}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[#10233F]">ROI 聚合看板</h2>
          <p className="mt-1 text-[12px] font-semibold leading-relaxed text-[#66768F]">{roiBoard.summary}</p>
        </div>
        <div className="shrink-0 rounded-[18px] border border-[#1677FF]/12 bg-white/76 p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
          <div className="mb-1 text-[10px] font-bold text-[#66768F]">ROI 预警值设置</div>
          <div className="flex items-center gap-2">
            <select className="h-9 rounded-full border border-[#4984FF]/12 bg-white px-2 text-xs font-bold text-[#10233F]" value={draftValue} onChange={(event) => setDraftValue(event.target.value)}>
              {["6.5", "7.0", "7.5", "8.0", "8.5"].map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <input className="h-9 w-16 rounded-full border border-[#4984FF]/12 bg-white px-2 text-center text-xs font-bold text-[#10233F] outline-none focus:border-[#1677FF]" value={draftValue} onChange={(event) => setDraftValue(event.target.value)} />
            <button type="button" onClick={saveWarning} className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-bold text-white transition ${saved ? "bg-[#25C46A]" : "bg-[#1677FF] hover:bg-[#1268F3]"}`}>
              {saved ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
              {saved ? "已保存" : "保存预警值"}
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3">
        <MetricInset label="投放消耗" value={formatYuan(roiBoard.totalAdSpend)} tone={preset.mode === "risk" ? "orange" : "green"} />
        <MetricInset label="投放成交额" value={formatYuan(roiBoard.totalSales)} tone="green" />
        <MetricInset label="整体 ROI" value={roiBoard.overallRoi.toFixed(2)} tone={roiBoard.overallRoi < warningValue ? "orange" : "green"} />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        {platforms.map((item) => (
          <RoiPlatformCard key={`${item.platform}-${warningValue}-${saved}`} item={item} highlight={saved && item.roi < warningValue} />
        ))}
      </div>
    </article>
  );
};

const getRoiStatus = (item: RoiPlatform, warningValue: number, mode: DashboardMode): Pick<RoiPlatform, "warningValue" | "status" | "statusText"> => {
  const gap = (warningValue - item.roi) / warningValue;
  if (item.roi >= warningValue) return { warningValue, status: "healthy", statusText: item.roi - warningValue < 0.1 ? "接近安全" : "健康" };
  if (mode === "risk" && item.adSpendRatio >= 16) return { warningValue, status: "danger", statusText: "高风险" };
  if (gap > 0.1) return { warningValue, status: "warning", statusText: "预警" };
  return { warningValue, status: "watch", statusText: "观察" };
};

const RoiPlatformCard = ({ item, highlight = false }: { item: RoiPlatform; highlight?: boolean }) => {
  const isAlert = item.roi < item.warningValue;
  return (
    <div className={`relative overflow-hidden rounded-[18px] border border-[#4984FF]/10 bg-white/66 p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.76)] ${highlight ? "roi-card-flash-v2" : ""}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 text-[13px] font-bold text-[#10233F]">
          <PlatformBadge platform={item.platform} />
        </div>
        <span className={`rounded-full border px-2 py-1 text-[10px] font-bold ${statusToneClass[item.status]}`}>{item.statusText}</span>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-[11px] font-bold">
        <RoiMini label="成交额" value={formatYuan(item.sales)} />
        <RoiMini label="投放" value={formatYuan(item.adSpend)} />
        <RoiMini label="预警" value={item.warningValue.toFixed(1)} />
      </div>
      <div className="mt-3 flex items-end justify-between gap-3">
        <div>
          <div className="text-[10px] font-bold text-[#66768F]">平台 ROI</div>
          <div className={`mt-0.5 text-[24px] font-bold leading-none ${isAlert ? "text-[#FF4D4F]" : "text-[#1677FF]"}`}>{item.roi.toFixed(2)}</div>
        </div>
        <div className="text-right">
          <div className="text-[10px] font-bold text-[#66768F]">投放占比</div>
          <div className={`mt-0.5 text-[13px] font-bold ${item.adSpendRatio >= 15 ? "text-[#FF4D4F]" : item.adSpendRatio >= 12 ? "text-[#FF8A1F]" : "text-[#25C46A]"}`}>
            {item.adSpendRatio.toFixed(1)}%
          </div>
        </div>
      </div>
      <div className="mt-3 line-clamp-2 rounded-[14px] bg-[#F7FAFF] px-3 py-2 text-[11px] font-semibold leading-relaxed text-[#66768F]" title={item.aiAdvice}>
        {item.aiAdvice}
      </div>
    </div>
  );
};

const RoiMini = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-[12px] bg-[#F7FAFF] px-2 py-2">
    <div className="text-[10px] text-[#66768F]">{label}</div>
    <div className="mt-0.5 truncate text-[#10233F]">{value}</div>
  </div>
);

const RefundWarningBoard = ({ preset }: { preset: DashboardPreset }) => {
  const { refundWarningBoard } = preset;
  const [filter, setFilter] = useState<RefundWarningItem["issueType"] | "all">("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const filters: Array<{ key: RefundWarningItem["issueType"] | "all"; label: string }> = [
    { key: "all", label: "全部" },
    { key: "abnormal_concentration", label: "异常集中退款" },
    { key: "refund_spike", label: "退款激增" },
    { key: "dispute_high", label: "售后纠纷高" },
    { key: "quality_complaint", label: "质量投诉" },
    { key: "logistics_damage", label: "物流破损" },
  ];
  const rows = filter === "all" ? refundWarningBoard.items : refundWarningBoard.items.filter((item) => item.issueType === filter);
  return (
    <article className="dash-load-stagger glass-card-v2 p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[#10233F]">退货预警看板</h2>
          <p className="mt-1 text-[12px] font-semibold leading-relaxed text-[#66768F]">{refundWarningBoard.summary}</p>
        </div>
        <span className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-bold ${preset.mode === "risk" ? "border-[#FF4D4F]/12 bg-[#FF4D4F]/8 text-[#FF4D4F]" : "border-[#25C46A]/12 bg-[#25C46A]/10 text-[#18A957]"}`}>
          异常 SKU：{refundWarningBoard.abnormalSkuCount}
        </span>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3">
        <MetricInset label="总退款金额" value={formatYuan(refundWarningBoard.totalRefundAmount)} tone={preset.mode === "risk" ? "red" : "orange"} />
        <MetricInset label="异常退款贡献" value={formatYuan(refundWarningBoard.abnormalRefundAmount)} tone={preset.mode === "risk" ? "red" : "orange"} />
        <MetricInset label="贡献占比" value={`${((refundWarningBoard.abnormalRefundAmount / refundWarningBoard.totalRefundAmount) * 100).toFixed(1)}%`} tone={preset.mode === "risk" ? "red" : "green"} />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {filters.map((item) => (
          <button key={item.key} type="button" onClick={() => setFilter(item.key)} className={`rounded-full border px-3 py-1.5 text-[11px] font-bold transition ${filter === item.key ? "border-transparent bg-[#1677FF] text-white" : "border-[#4984FF]/12 bg-white/70 text-[#66768F] hover:text-[#1677FF]"}`}>
            {item.label}
          </button>
        ))}
      </div>
      <div className="mt-4 overflow-hidden rounded-[20px] border border-[#4984FF]/10 bg-white/64">
        <div className="grid grid-cols-[1.35fr_110px_1fr_88px_86px_96px_86px_96px] gap-3 border-b border-[#4984FF]/10 px-4 py-3 text-[11px] font-bold text-[#66768F]">
          <span>SKU</span><span>平台</span><span>店铺</span><span className="text-right">成交额</span><span className="text-right">订单</span><span className="text-right">退款金额</span><span className="text-right">退款率</span><span className="text-right">严重程度</span>
        </div>
        {rows.map((item) => (
          <RefundWarningTableRow key={`${item.sku}-${item.platform}`} item={item} expanded={expanded === `${item.sku}-${item.platform}`} onToggle={() => setExpanded(expanded === `${item.sku}-${item.platform}` ? null : `${item.sku}-${item.platform}`)} />
        ))}
      </div>
    </article>
  );
};

const RefundWarningTableRow = ({ item, expanded, onToggle }: { item: RefundWarningItem; expanded: boolean; onToggle: () => void }) => (
  <div className="border-b border-[#4984FF]/8 last:border-b-0">
    <button type="button" onClick={onToggle} className="grid w-full grid-cols-[1.35fr_110px_1fr_88px_86px_96px_86px_96px] gap-3 px-4 py-3 text-left text-[12px] font-semibold transition hover:bg-[#F7FAFF]">
      <span className="min-w-0">
        <span className="block truncate font-bold text-[#10233F]">{item.sku}</span>
        <span className="mt-1 inline-flex rounded-full bg-[#1677FF]/8 px-2 py-0.5 text-[10px] font-bold text-[#1677FF]">{item.issueText}</span>
      </span>
      <span className="text-[#10233F]"><PlatformBadge platform={item.platform} compact /></span>
      <span className="truncate text-[#66768F]">{item.store}</span>
      <span className="text-right text-[#10233F]">{formatYuan(item.sales)}</span>
      <span className="text-right text-[#66768F]">{formatNumber(item.orderCount)}</span>
      <span className="text-right text-[#FF8A1F]">{formatYuan(item.refundAmount)}</span>
      <span className={`text-right font-bold ${item.refundRate >= 10 ? "text-[#FF4D4F]" : "text-[#25C46A]"}`}>{item.refundRate.toFixed(1)}%</span>
      <span className="text-right"><span className={`rounded-full border px-2 py-1 text-[10px] font-bold ${severityToneClass[item.severity]}`}>{severityText[item.severity]}</span></span>
    </button>
    {expanded && (
      <div className="grid grid-cols-3 gap-3 bg-[#F7FAFF]/70 px-4 pb-4 pt-1 text-[12px] font-semibold leading-relaxed">
        <div className="rounded-[16px] bg-white/80 p-3 text-[#9A5A00]"><b>异常原因：</b>{item.reason}</div>
        <div className="rounded-[16px] bg-white/80 p-3 text-[#42526A]"><b>影响范围：</b>{item.refundOrders} 笔退款订单，贡献退款 {formatYuan(item.refundAmount)}。</div>
        <div className="rounded-[16px] bg-white/80 p-3 text-[#1677FF]"><b>建议动作：</b>{item.aiAdvice}</div>
      </div>
    )}
  </div>
);

const RefundWarningRow = ({ item }: { item: RefundWarningItem }) => (
  <div className="rounded-[18px] border border-[#4984FF]/10 bg-white/68 p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.76)]">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="truncate text-[13px] font-bold text-[#10233F]">{item.sku}</div>
        <div className="mt-1 flex min-w-0 items-center gap-2 text-[10px] font-bold text-[#66768F]">
          <PlatformBadge platform={item.platform} />
          <span className="truncate">{item.store}</span>
        </div>
      </div>
      <div className="flex shrink-0 gap-1.5">
        <span className="rounded-full border border-[#1677FF]/12 bg-[#1677FF]/8 px-2 py-1 text-[10px] font-bold text-[#1677FF]">{item.issueText}</span>
        <span className={`rounded-full border px-2 py-1 text-[10px] font-bold ${severityToneClass[item.severity]}`}>{severityText[item.severity]}</span>
      </div>
    </div>
    <div className="mt-3 grid grid-cols-4 gap-2">
      <RoiMini label="成交额" value={formatYuan(item.sales)} />
      <RoiMini label="退款金额" value={formatYuan(item.refundAmount)} />
      <RoiMini label="退款率" value={`${item.refundRate.toFixed(1)}%`} />
      <RoiMini label="退款订单" value={`${item.refundOrders}/${item.orderCount}`} />
    </div>
    <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] font-semibold leading-relaxed">
      <div className="line-clamp-2 rounded-[14px] bg-[#FFF8EF] px-3 py-2 text-[#9A5A00]" title={item.reason}>分析：{item.reason}</div>
      <div className="line-clamp-2 rounded-[14px] bg-[#F7FAFF] px-3 py-2 text-[#42526A]" title={item.aiAdvice}>建议：{item.aiAdvice}</div>
    </div>
  </div>
);

const getRankingRows = (preset: DashboardPreset) => {
  const normalTopExtra: ProfitRankingItem[] = [
    { sku: "人体工学无线鼠标", platform: "京东", store: "八爪鱼数码旗舰店", sales: 62320, orderCount: 389, refundRate: 2.8, adSpendRatio: 7.6, netMargin: 16.4, netProfit: 10240, status: "稳定盈利", aiAdvice: "低退款且转化稳定，可保持搜索预算。" },
    { sku: "智能恒温暖手宝", platform: "淘宝", store: "八爪鱼智能生活馆", sales: 58420, orderCount: 365, refundRate: 3.4, adSpendRatio: 8.8, netMargin: 15.2, netProfit: 8880, status: "健康", aiAdvice: "季节性需求稳定，可测试组合装。" },
    { sku: "磁吸桌面充电支架", platform: "拼多多", store: "八爪鱼配件旗舰店", sales: 51280, orderCount: 456, refundRate: 3.9, adSpendRatio: 9.6, netMargin: 13.9, netProfit: 7120, status: "正常", aiAdvice: "保持预算，观察同类低价竞争。" },
    { sku: "轻量运动臂包", platform: "抖音", store: "八爪鱼运动数码店", sales: 43240, orderCount: 510, refundRate: 4.2, adSpendRatio: 10.2, netMargin: 12.8, netProfit: 5530, status: "可优化", aiAdvice: "短视频素材可突出容量和防水卖点。" },
    { sku: "Type-C 多口扩展坞", platform: "京东", store: "八爪鱼数码旗舰店", sales: 48620, orderCount: 286, refundRate: 4.8, adSpendRatio: 11.0, netMargin: 10.8, netProfit: 5250, status: "正常", aiAdvice: "关注兼容性咨询，减少售前疑问。" },
  ];
  const normalLowExtra: ProfitRankingItem[] = [
    { sku: "手机镜头保护膜", platform: "拼多多", store: "八爪鱼配件旗舰店", sales: 22600, orderCount: 620, refundRate: 6.4, adSpendRatio: 13.2, netMargin: 2.4, netProfit: 540, status: "低利润", aiAdvice: "建议捆绑销售提高客单价。" },
    { sku: "无线充电底座标准款", platform: "淘宝", store: "八爪鱼数码旗舰店", sales: 31880, orderCount: 214, refundRate: 7.6, adSpendRatio: 14.1, netMargin: 1.0, netProfit: 320, status: "接近盈亏线", aiAdvice: "控制投放，优先处理发热反馈。" },
    { sku: "硅胶理线器套装", platform: "拼多多", store: "八爪鱼家居旗舰店", sales: 18860, orderCount: 720, refundRate: 5.1, adSpendRatio: 12.4, netMargin: 0.8, netProfit: 150, status: "薄利", aiAdvice: "降低券后价波动，避免利润被活动吃掉。" },
    { sku: "桌面手机懒人支架", platform: "抖音", store: "八爪鱼家居旗舰店", sales: 26800, orderCount: 402, refundRate: 8.0, adSpendRatio: 15.6, netMargin: -0.7, netProfit: -190, status: "轻微亏损", aiAdvice: "暂停达人扩量，先优化承重说明。" },
    { sku: "迷你补光灯夹子款", platform: "抖音", store: "八爪鱼直播配件店", sales: 24640, orderCount: 308, refundRate: 8.6, adSpendRatio: 16.1, netMargin: -1.8, netProfit: -440, status: "轻微亏损", aiAdvice: "降低投放出价，排查亮度差评。" },
    { sku: "透明防摔平板壳", platform: "淘宝", store: "八爪鱼配件旗舰店", sales: 21480, orderCount: 272, refundRate: 7.9, adSpendRatio: 14.9, netMargin: -2.1, netProfit: -450, status: "需优化", aiAdvice: "修正型号适配说明。" },
  ];
  const riskTopExtra: ProfitRankingItem[] = [
    { sku: "智能恒温暖手宝", platform: "京东", store: "八爪鱼智能生活馆", sales: 54880, orderCount: 343, refundRate: 5.2, adSpendRatio: 10.2, netMargin: 6.3, netProfit: 3460, status: "盈利收窄", aiAdvice: "可保留预算，但不建议扩量。" },
    { sku: "人体工学无线鼠标", platform: "淘宝", store: "八爪鱼数码旗舰店", sales: 49260, orderCount: 308, refundRate: 6.1, adSpendRatio: 12.0, netMargin: 5.2, netProfit: 2560, status: "低速盈利", aiAdvice: "控制优惠力度，避免利润继续下滑。" },
    { sku: "磁吸桌面充电支架", platform: "拼多多", store: "八爪鱼配件旗舰店", sales: 42100, orderCount: 374, refundRate: 7.2, adSpendRatio: 12.6, netMargin: 4.2, netProfit: 1770, status: "薄利", aiAdvice: "仅保留自然转化较好的计划。" },
    { sku: "Type-C 多口扩展坞", platform: "京东", store: "八爪鱼数码旗舰店", sales: 38620, orderCount: 227, refundRate: 8.1, adSpendRatio: 13.4, netMargin: 3.1, netProfit: 1200, status: "观察", aiAdvice: "兼容性咨询升高，需补充详情页说明。" },
    { sku: "轻量运动臂包", platform: "抖音", store: "八爪鱼运动数码店", sales: 35200, orderCount: 414, refundRate: 8.8, adSpendRatio: 14.2, netMargin: 2.2, netProfit: 780, status: "观察", aiAdvice: "暂停扩量，观察新客退款。" },
  ];
  const riskLowExtra: ProfitRankingItem[] = [
    { sku: "桌面手机懒人支架", platform: "淘宝", store: "八爪鱼家居旗舰店", sales: 32420, orderCount: 486, refundRate: 13.6, adSpendRatio: 18.2, netMargin: -7.6, netProfit: -2460, status: "降低投放", aiAdvice: "承重投诉增加，先下调预算并改详情说明。" },
    { sku: "无线充电底座标准款", platform: "抖音", store: "八爪鱼数码旗舰店", sales: 36880, orderCount: 248, refundRate: 14.1, adSpendRatio: 19.2, netMargin: -6.4, netProfit: -2360, status: "暂停扩量", aiAdvice: "发热反馈明显，暂停达人计划。" },
    { sku: "透明防摔平板壳", platform: "拼多多", store: "八爪鱼配件旗舰店", sales: 29480, orderCount: 373, refundRate: 12.9, adSpendRatio: 17.8, netMargin: -5.9, netProfit: -1740, status: "规格排查", aiAdvice: "型号错配明显，先修正 SKU 映射。" },
    { sku: "手机镜头保护膜", platform: "淘宝", store: "八爪鱼配件旗舰店", sales: 23600, orderCount: 647, refundRate: 11.4, adSpendRatio: 16.6, netMargin: -4.8, netProfit: -1130, status: "控制预算", aiAdvice: "活动利润过薄，停止低价券。" },
    { sku: "迷你补光灯夹子款", platform: "抖音", store: "八爪鱼直播配件店", sales: 24640, orderCount: 308, refundRate: 10.6, adSpendRatio: 17.1, netMargin: -3.6, netProfit: -890, status: "观察止损", aiAdvice: "排查亮度差评并调整素材承诺。" },
  ];
  const topProfits = [...preset.profitRankingBoard.topProfits, ...(preset.mode === "risk" ? riskTopExtra : normalTopExtra)].sort((a, b) => b.netProfit - a.netProfit).slice(0, 10);
  const lowProfits = [...preset.profitRankingBoard.lowProfits, ...(preset.mode === "risk" ? riskLowExtra : normalLowExtra)].sort((a, b) => a.netProfit - b.netProfit).slice(0, 10);
  return { topProfits, lowProfits };
};

const ProfitRankingBoard = ({ preset }: { preset: DashboardPreset }) => {
  const [tab, setTab] = useState<"top" | "bottom">("top");
  const [expanded, setExpanded] = useState(false);
  const [platformFilter, setPlatformFilter] = useState("全部");
  const [statusFilter, setStatusFilter] = useState("全部");
  const [expandedSku, setExpandedSku] = useState<string | null>(null);
  const { topProfits, lowProfits } = getRankingRows(preset);
  const allRows = [...topProfits, ...lowProfits];
  const applyFilters = (rows: ProfitRankingItem[]) =>
    rows.filter((item) => {
      const platformOk = platformFilter === "全部" || item.platform === platformFilter;
      const statusKind = item.netProfit < 0 ? "负利润" : item.netMargin <= 5 ? "低利润" : item.netMargin >= 15 ? "高利润" : "稳定盈利";
      const statusOk = statusFilter === "全部" || statusFilter === statusKind;
      return platformOk && statusOk;
    });
  const filteredBaseRows = applyFilters(tab === "top" ? topProfits : lowProfits);
  const rows = filteredBaseRows.slice(0, expanded ? 10 : 5);
  const top = topProfits[0];
  const low = lowProfits[0];
  const negativeCount = allRows.filter((item) => item.netProfit < 0).length;
  const averageProfit = Math.round(allRows.reduce((sum, item) => sum + item.netProfit, 0) / allRows.length);
  const distribution = getSkuProfitDistribution(preset.mode);
  const platformContrib = getPlatformProfitContribution(preset.mode);
  return (
    <section className="dash-load-stagger grid gap-4">
      <div className="rounded-[24px] border border-[#1677FF]/12 bg-[#1677FF]/6 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.72)]">
        <div className="flex items-center gap-4">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/78 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
            <img src="/logo-transparent.png" alt="八爪鱼 AI" className="h-8 w-8 object-contain" />
          </div>
          <p className="min-w-0 flex-1 text-[13px] font-bold leading-relaxed text-[#42526A]">
            {preset.mode === "risk"
              ? `AI 判断：当前 SKU 利润分化明显，${negativeCount} 个 SKU 已进入负利润区间，亏损主要来自退款率升高、投放占比过高和售后赔付增加。建议优先处理低利润榜前 5 个 SKU。`
              : "AI 判断：当前 SKU 利润结构整体健康，头部商品贡献稳定，仅少量低利润 SKU 需要控制投放和退款。"}
          </p>
          <button type="button" className="shrink-0 rounded-full bg-[#1677FF] px-4 py-2 text-xs font-bold text-white shadow-[0_14px_30px_-22px_rgba(22,119,255,0.9)] transition hover:-translate-y-0.5">
            生成处理方案
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3">
        <RankingStatCard title="最高利润 SKU" name={top.sku} value={formatYuan(top.netProfit)} desc="当前主要利润贡献款" tone="green" />
        <RankingStatCard title="最低利润 SKU" name={low.sku} value={formatYuan(low.netProfit)} desc="优先止损对象" tone="red" />
        <RankingStatCard title="平均 SKU 净利" name="商品结构均值" value={formatYuan(averageProfit)} desc="衡量商品结构健康度" tone="blue" />
        <RankingStatCard title="负利润 SKU 数" name={`占比 ${preset.mode === "risk" ? "18%" : "4%"}`} value={`${negativeCount} 个`} desc="需要重点排查" tone={negativeCount > 1 ? "red" : "orange"} />
      </div>

      <div className="grid grid-cols-[1.05fr_0.95fr] gap-4">
        <SkuProfitDistribution segments={distribution} />
        <PlatformProfitContribution rows={platformContrib} />
      </div>

      <div className="glass-card-v2 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {[
            ["top", "利润最高 TOP"],
            ["bottom", "利润最低 BOTTOM"],
          ].map(([key, label]) => (
            <button key={key} type="button" onClick={() => { setTab(key as "top" | "bottom"); setExpanded(false); setExpandedSku(null); }} className={`rounded-full px-4 py-2 text-xs font-bold transition ${tab === key ? "bg-[#1677FF] text-white" : "bg-white/70 text-[#66768F] hover:text-[#1677FF]"}`}>
              {label}
            </button>
          ))}
        </div>
          <div className="flex items-center gap-2">
            <select value={platformFilter} onChange={(event) => setPlatformFilter(event.target.value)} className="h-9 rounded-full border border-[#4984FF]/12 bg-white/80 px-3 text-xs font-bold text-[#42526A] outline-none">
              {["全部", "淘宝", "京东", "抖音", "拼多多"].map((item) => <option key={item}>{item}</option>)}
            </select>
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="h-9 rounded-full border border-[#4984FF]/12 bg-white/80 px-3 text-xs font-bold text-[#42526A] outline-none">
              {["全部", "高利润", "稳定盈利", "低利润", "负利润"].map((item) => <option key={item}>{item}</option>)}
            </select>
            <button type="button" onClick={() => { setExpanded((value) => !value); setExpandedSku(null); }} className="inline-flex h-9 items-center gap-2 rounded-full bg-[#1677FF] px-4 text-xs font-bold text-white shadow-[0_14px_28px_-22px_rgba(22,119,255,0.9)] transition hover:-translate-y-0.5">
              {expanded ? (tab === "top" ? "收起到前 5" : "收起到后 5") : (tab === "top" ? "展开至前 10" : "展开至后 10")}
              <ChevronRight className={`h-3.5 w-3.5 transition ${expanded ? "-rotate-90" : "rotate-90"}`} />
            </button>
          </div>
        </div>
        <ExpandableRankingTable rows={rows} tone={tab} expandedSku={expandedSku} onToggleSku={(sku) => setExpandedSku(expandedSku === sku ? null : sku)} />
      </div>
    </section>
  );
};

const RankingStatCard = ({ title, name, value, desc, tone }: { title: string; name: string; value: string; desc: string; tone: "green" | "blue" | "orange" | "red" }) => {
  const color = tone === "green" ? "text-[#25C46A]" : tone === "red" ? "text-[#FF4D4F]" : tone === "orange" ? "text-[#FF8A1F]" : "text-[#1677FF]";
  return (
    <div className="rounded-[20px] border border-[#4984FF]/10 bg-white/70 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.78)]">
      <div className="text-[11px] font-bold text-[#66768F]">{title}</div>
      <div className="mt-2 line-clamp-2 min-h-[34px] text-[13px] font-bold leading-snug text-[#10233F]">{name}</div>
      <div className={`mt-2 text-[22px] font-bold leading-none ${color}`}>{value}</div>
      <div className="mt-2 text-[11px] font-semibold text-[#66768F]">{desc}</div>
    </div>
  );
};

const getSkuProfitDistribution = (mode: DashboardMode) =>
  mode === "risk"
    ? [
        { label: "高利润 SKU", count: 3, color: "#25C46A", desc: "净利率高于 15%" },
        { label: "稳定盈利 SKU", count: 7, color: "#16B8A6", desc: "净利率 6%-15%" },
        { label: "低利润 SKU", count: 5, color: "#FF8A1F", desc: "接近盈亏线" },
        { label: "负利润 SKU", count: 9, color: "#FF4D4F", desc: "真实利润为负" },
      ]
    : [
        { label: "高利润 SKU", count: 5, color: "#25C46A", desc: "净利率高于 15%" },
        { label: "稳定盈利 SKU", count: 12, color: "#16B8A6", desc: "净利率 6%-15%" },
        { label: "低利润 SKU", count: 4, color: "#FF8A1F", desc: "接近盈亏线" },
        { label: "负利润 SKU", count: 1, color: "#FF4D4F", desc: "真实利润为负" },
      ];

const SkuProfitDistribution = ({ segments }: { segments: Array<{ label: string; count: number; color: string; desc: string }> }) => {
  const total = segments.reduce((sum, item) => sum + item.count, 0);
  return (
    <div className="glass-card-v2 p-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-[15px] font-bold text-[#10233F]">SKU 利润分布</h3>
          <p className="mt-1 text-[11px] font-semibold text-[#66768F]">按 SKU 真实利润区间观察商品结构</p>
        </div>
        <span className="rounded-full bg-[#1677FF]/8 px-3 py-1 text-[11px] font-bold text-[#1677FF]">{total} 个 SKU</span>
      </div>
      <div className="mt-4 flex h-4 overflow-hidden rounded-full bg-[#EAF2FF]">
        {segments.map((item) => (
          <div key={item.label} title={`${item.label}：${item.count} 个，${item.desc}`} className="h-full first:rounded-l-full last:rounded-r-full" style={{ width: `${(item.count / total) * 100}%`, backgroundColor: item.color }} />
        ))}
      </div>
      <div className="mt-4 grid grid-cols-4 gap-2">
        {segments.map((item) => (
          <div key={item.label} className="rounded-[14px] bg-white/66 px-3 py-2">
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#66768F]"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />{item.label}</div>
            <div className="mt-1 text-[18px] font-bold text-[#10233F]">{item.count}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

const getPlatformProfitContribution = (mode: DashboardMode) =>
  mode === "risk"
    ? [
        { platform: "淘宝", skuCount: 7, profit: -8120, negativeCount: 3 },
        { platform: "京东", skuCount: 5, profit: 9820, negativeCount: 1 },
        { platform: "抖音", skuCount: 6, profit: -6430, negativeCount: 2 },
        { platform: "拼多多", skuCount: 6, profit: -4260, negativeCount: 3 },
      ]
    : [
        { platform: "淘宝", skuCount: 7, profit: 42800, negativeCount: 0 },
        { platform: "京东", skuCount: 6, profit: 36500, negativeCount: 0 },
        { platform: "抖音", skuCount: 5, profit: 21400, negativeCount: 1 },
        { platform: "拼多多", skuCount: 4, profit: 18300, negativeCount: 0 },
      ];

const PlatformProfitContribution = ({ rows }: { rows: Array<{ platform: string; skuCount: number; profit: number; negativeCount: number }> }) => (
  <div className="glass-card-v2 p-5">
    <h3 className="text-[15px] font-bold text-[#10233F]">平台利润贡献</h3>
    <p className="mt-1 text-[11px] font-semibold text-[#66768F]">快速判断哪个平台正在拖累利润</p>
    <div className="mt-3 grid grid-cols-2 gap-2.5">
      {rows.map((item) => (
        <div key={item.platform} className="rounded-[16px] border border-[#4984FF]/10 bg-white/66 p-3">
          <div className="flex items-center justify-between gap-3">
            <PlatformBadge platform={item.platform} size="table" />
            <span className={`text-[14px] font-bold ${item.profit < 0 ? "text-[#FF4D4F]" : "text-[#25C46A]"}`}>{formatYuan(item.profit)}</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] font-bold text-[#66768F]">
            <span>SKU {item.skuCount} 个</span>
            <span className={item.negativeCount > 0 ? "text-[#FF4D4F]" : "text-[#18A957]"}>负利润 {item.negativeCount}</span>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const ExpandableRankingTable = ({ rows, tone, expandedSku, onToggleSku }: { rows: ProfitRankingItem[]; tone: "top" | "bottom"; expandedSku: string | null; onToggleSku: (sku: string) => void }) => (
  <div className={`mt-4 overflow-hidden rounded-[20px] border transition-all duration-300 ${tone === "top" ? "border-[#25C46A]/12 bg-[#25C46A]/5" : "border-[#FF8A1F]/14 bg-[#FF8A1F]/5"}`}>
    <div className="sticky top-0 z-[1] grid grid-cols-[48px_2fr_1fr_1fr_1fr_110px_86px] gap-4 border-b border-[#4984FF]/10 bg-white/78 px-4 py-3 text-[11px] font-bold text-[#66768F] backdrop-blur-xl">
      <span>排名</span><span>商品信息</span><span>成交数据</span><span>风险数据</span><span>利润数据</span><span>状态</span><span className="text-right">展开</span>
    </div>
    <div className="divide-y divide-[#4984FF]/8">
      {rows.map((item, index) => (
        <RankingTableRow key={`${tone}-${item.sku}-${index}`} item={item} index={index} expanded={expandedSku === item.sku} onToggle={() => onToggleSku(item.sku)} />
      ))}
    </div>
  </div>
);

const RankingTableRow = ({ item, index, expanded, onToggle }: { item: ProfitRankingItem; index: number; expanded: boolean; onToggle: () => void }) => {
  const bad = item.netProfit < 0;
  return (
    <div className={`${expanded ? "bg-[#F7FAFF]/86 ring-1 ring-inset ring-[#1677FF]/16" : "bg-white/0"} transition`}>
      <button type="button" onClick={onToggle} className="grid w-full grid-cols-[48px_2fr_1fr_1fr_1fr_110px_86px] gap-4 px-4 py-4 text-left text-[12px] font-semibold transition hover:bg-white/64">
        <span className={`grid h-8 w-8 place-items-center rounded-full text-[12px] font-bold text-white ${bad ? "bg-[#FF4D4F]" : "bg-[#1677FF]"}`}>{index + 1}</span>
        <span className="min-w-0">
          <span className="line-clamp-2 text-[13px] font-bold leading-snug text-[#10233F]">{item.sku}</span>
          <span className="mt-2 flex min-w-0 items-center gap-2 text-[11px] font-bold text-[#66768F]">
            <PlatformBadge platform={item.platform} size="table" />
            <span className="truncate">{item.store}</span>
          </span>
        </span>
        <span>
          <span className="block font-bold text-[#10233F]">{formatYuan(item.sales)}</span>
          <span className="mt-1 block text-[11px] text-[#66768F]">订单 {formatNumber(item.orderCount)}</span>
        </span>
        <span>
          <span className={`block font-bold ${item.refundRate >= 10 ? "text-[#FF4D4F]" : "text-[#25C46A]"}`}>退款 {item.refundRate.toFixed(1)}%</span>
          <span className={`mt-1 block text-[11px] ${item.adSpendRatio >= 15 ? "text-[#FF8A1F]" : "text-[#66768F]"}`}>投放 {item.adSpendRatio.toFixed(1)}%</span>
        </span>
        <span>
          <span className={`block text-[15px] font-bold ${bad ? "text-[#FF4D4F]" : item.netMargin <= 5 ? "text-[#FF8A1F]" : "text-[#25C46A]"}`}>{formatYuan(item.netProfit)}</span>
          <span className="mt-1 block text-[11px] text-[#66768F]">净利率 {item.netMargin.toFixed(1)}%</span>
        </span>
        <span className={`self-start rounded-full px-2.5 py-1 text-center text-[11px] font-bold ${bad ? "bg-[#FF4D4F]/10 text-[#FF4D4F]" : item.netMargin <= 5 ? "bg-[#FF8A1F]/10 text-[#FF8A1F]" : "bg-[#25C46A]/10 text-[#18A957]"}`}>
          {item.status}
        </span>
        <span className="self-center justify-self-end text-[#1677FF]">
          <ChevronRight className={`h-4 w-4 transition ${expanded ? "rotate-90" : ""}`} />
        </span>
      </button>
      {expanded && <SkuCostAnalysis item={item} />}
    </div>
  );
};

const getSkuCostBreakdown = (item: ProfitRankingItem) => {
  const refundAmount = Math.round(item.sales * (item.refundRate / 100));
  const productCost = Math.round(item.sales * (item.netProfit < 0 ? 0.52 : 0.48));
  const platformCommission = Math.round(item.sales * 0.055);
  const adSpend = Math.round(item.sales * (item.adSpendRatio / 100));
  const logistics = Math.round(item.sales * 0.058);
  const afterSales = Math.round(refundAmount * (item.refundRate >= 10 ? 0.34 : 0.18));
  const remaining = Math.max(0, item.sales - refundAmount - productCost - platformCommission - adSpend - logistics - afterSales - item.netProfit);
  const returnDamage = Math.round(remaining * (item.refundRate >= 10 ? 0.28 : 0.18));
  const laborOperation = Math.round(remaining * 0.34);
  const taxAndOther = Math.max(0, remaining - returnDamage - laborOperation);
  return { refundAmount, productCost, platformCommission, adSpend, logistics, afterSales, returnDamage, laborOperation, taxAndOther };
};

const getSkuReason = (item: ProfitRankingItem) => {
  if (item.netProfit < 0) {
    const lossReason = item.refundRate >= 10 && item.adSpendRatio >= 15 ? "退款率高 + 投放占比高" : item.refundRate >= 10 ? "退款率高" : "投放消耗偏高";
    const priority = item.netProfit < -2500 ? "高" : "中";
    return {
      lossReason,
      priority,
      mainCostDriver: `退款金额 ${formatYuan(Math.round(item.sales * item.refundRate / 100))}，投放占比 ${item.adSpendRatio.toFixed(1)}%`,
      reason: item.status.includes("物流") ? "物流破损和包装问题集中，退款与售后处理成本同步增加。" : item.status.includes("质量") ? "质量投诉增加，疑似批次问题推高退款和售后赔付。" : "退款集中在近 48 小时新增订单，且低 ROI 投放持续消耗预算。",
    };
  }
  return {
    lossReason: item.netMargin <= 5 ? "利润偏薄 + 投放消耗偏高" : "利润结构健康",
    priority: item.netMargin <= 5 ? "中" : "低",
    mainCostDriver: `退款率 ${item.refundRate.toFixed(1)}%，投放占比 ${item.adSpendRatio.toFixed(1)}%`,
    reason: item.netMargin <= 5 ? "当前仍未亏损，但活动、投放或退款继续升高会压缩利润。" : "退款率和投放占比处于可控区间，具备稳定利润贡献。",
  };
};

const SkuCostAnalysis = ({ item }: { item: ProfitRankingItem }) => {
  const cost = getSkuCostBreakdown(item);
  const reason = getSkuReason(item);
  const costItems = [
    { label: "成交额", value: item.sales, positive: true },
    { label: "退款金额", value: cost.refundAmount },
    { label: "商品成本", value: cost.productCost },
    { label: "平台佣金", value: cost.platformCommission },
    { label: "投放费用", value: cost.adSpend },
    { label: "物流仓储", value: cost.logistics },
    { label: "售后赔付", value: cost.afterSales },
    { label: "退货折损", value: cost.returnDamage },
    { label: "人工运营", value: cost.laborOperation },
    { label: "税费及其他", value: cost.taxAndOther },
    { label: "真实利润", value: item.netProfit, positive: item.netProfit >= 0, result: true },
  ];
  const max = Math.max(...costItems.map((entry) => Math.abs(entry.value)));
  return (
    <div className="grid grid-cols-[1.25fr_0.95fr] gap-4 px-4 pb-4">
      <div className="rounded-[20px] border border-[#4984FF]/10 bg-white/76 p-4">
        <div className="flex items-center justify-between">
          <div className="text-[13px] font-bold text-[#10233F]">SKU 成本拆解</div>
          <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${item.netProfit < 0 ? "bg-[#FF4D4F]/10 text-[#FF4D4F]" : "bg-[#25C46A]/10 text-[#18A957]"}`}>优先级 {reason.priority}</span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {costItems.map((entry) => (
            <div key={entry.label} className="rounded-[14px] bg-[#F7FAFF] px-3 py-2">
              <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-[#66768F]">
                <span>{entry.label}</span>
                <span className={entry.result ? (item.netProfit < 0 ? "text-[#FF4D4F]" : "text-[#25C46A]") : entry.positive ? "text-[#1677FF]" : "text-[#66768F]"}>{entry.positive ? formatYuan(entry.value) : `-${formatYuan(entry.value)}`}</span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#EAF2FF]">
                <div className={`h-full rounded-full ${entry.result ? (item.netProfit < 0 ? "bg-[#FF4D4F]" : "bg-[#25C46A]") : entry.positive ? "bg-[#1677FF]" : "bg-[#FFB45C]"}`} style={{ width: `${Math.max(8, Math.min(100, (Math.abs(entry.value) / max) * 100))}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-[20px] border border-[#4984FF]/10 bg-white/76 p-4">
        <div className="grid gap-2 text-[12px] font-semibold leading-relaxed">
          <div className="rounded-[14px] bg-[#FFF8EF] px-3 py-2 text-[#9A5A00]"><b>异常原因：</b>{reason.reason}</div>
          <div className="rounded-[14px] bg-[#F7FAFF] px-3 py-2 text-[#42526A]"><b>主要成本驱动：</b>{reason.lossReason}，{reason.mainCostDriver}</div>
          <div className="rounded-[14px] bg-[#1677FF]/7 px-3 py-2 text-[#1677FF]"><b>AI 建议：</b>{item.aiAdvice}</div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {["查看退款明细", item.netProfit < 0 ? "降低投放预算" : "优化投放结构", "生成处理方案"].map((action, index) => (
            <button key={action} type="button" className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition ${index === 2 ? "bg-[#1677FF] text-white" : "bg-[#1677FF]/8 text-[#1677FF] hover:bg-[#1677FF] hover:text-white"}`}>
              {action}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

const ProfitRankingRow = ({ item, index }: { item: ProfitRankingItem; index: number }) => {
  const profitTone = item.netProfit < 0 ? "text-[#FF4D4F]" : item.netMargin <= 5 ? "text-[#FF8A1F]" : "text-[#25C46A]";
  return (
    <div className="p-3.5">
      <div className="grid grid-cols-[28px_1fr_96px] items-start gap-3">
        <span className={`grid h-7 w-7 place-items-center rounded-full text-[11px] font-bold text-white ${item.netProfit < 0 ? "bg-[#FF4D4F]" : "bg-[#1677FF]"}`}>{index + 1}</span>
        <div className="min-w-0">
          <div className="truncate text-[13px] font-bold text-[#10233F]">{item.sku}</div>
          <div className="mt-1 flex min-w-0 items-center gap-2 text-[10px] font-bold text-[#66768F]">
            <PlatformBadge platform={item.platform} />
            <span className="truncate">{item.store}</span>
          </div>
        </div>
        <div className={`text-right text-[15px] font-bold ${profitTone}`}>{formatYuan(item.netProfit)}</div>
      </div>
      <div className="mt-3 grid grid-cols-5 gap-2">
        <RoiMini label="成交额" value={formatYuan(item.sales)} />
        <RoiMini label="订单" value={formatNumber(item.orderCount)} />
        <RoiMini label="退款率" value={`${item.refundRate.toFixed(1)}%`} />
        <RoiMini label="投放占比" value={`${item.adSpendRatio.toFixed(1)}%`} />
        <RoiMini label="净利率" value={`${item.netMargin.toFixed(1)}%`} />
      </div>
      <div className="mt-3 flex items-center gap-2">
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${item.netProfit < 0 ? "bg-[#FF4D4F]/10 text-[#FF4D4F]" : item.netMargin <= 5 ? "bg-[#FF8A1F]/10 text-[#FF8A1F]" : "bg-[#25C46A]/10 text-[#18A957]"}`}>
          {item.status}
        </span>
        <span className="min-w-0 truncate text-[11px] font-semibold text-[#66768F]" title={item.aiAdvice}>{item.aiAdvice}</span>
      </div>
    </div>
  );
};

const CostFlowCard = ({ preset }: { preset: DashboardPreset }) => {
  const { metrics } = preset;
  const costs = [
    { label: "商品成本", value: metrics.productCost },
    { label: "平台扣点", value: metrics.platformFees },
    { label: "投放费用", value: metrics.adSpend },
    { label: "物流仓储", value: metrics.fulfillmentCost },
    { label: "售后赔付", value: metrics.afterSalesCompensation },
    { label: "退货折损", value: metrics.returnDamageCost },
    { label: "人工运营", value: metrics.laborOperationCost },
    { label: "税费及其他", value: metrics.taxAndOtherCost },
  ];
  return (
    <article className="dash-load-stagger glass-card-v2 p-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-base font-bold text-[#10233F]">真实利润拆解</h2>
          <p className="mt-1 text-[12px] font-semibold text-[#66768F]">成交额扣除退款、商品成本、平台扣点、投放、履约、售后、折损、人工运营与税费及其他</p>
        </div>
        <span className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${preset.mode === "risk" ? "border-[#FF8A1F]/14 bg-[#FF8A1F]/10 text-[#FF8A1F]" : "border-[#25C46A]/14 bg-[#25C46A]/10 text-[#18A957]"}`}>
          ROAS {metrics.roas.toFixed(2)}
        </span>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3">
        {[
          { label: "投放费用", value: metrics.adSpend, tone: "orange" },
          { label: "投放消耗占比", value: `${metrics.adSpendRatio.toFixed(1)}%`, tone: preset.mode === "risk" ? "orange" : "green" },
          { label: "净利率", value: `${metrics.netMargin.toFixed(2)}%`, tone: metrics.netMargin < 0 ? "red" : "green" },
        ].map((item) => (
          <div key={item.label} className="rounded-[18px] border border-[#4984FF]/10 bg-white/62 px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.76)]">
            <div className="text-[11px] font-bold text-[#66768F]">{item.label}</div>
            <div className={`mt-1 text-[18px] font-bold leading-none ${item.tone === "orange" ? "text-[#FF8A1F]" : item.tone === "red" ? "text-[#FF4D4F]" : "text-[#25C46A]"}`}>
              {typeof item.value === "number" ? formatCurrency(item.value) : item.value}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        {costs.map((item) => (
          <div key={item.label} className="flex items-center justify-between rounded-[16px] border border-[#4984FF]/8 bg-[#F7FAFF]/70 px-3.5 py-2.5 text-[12px] font-bold">
            <span className="text-[#66768F]">{item.label}</span>
            <span className="text-[#10233F]">-{formatCurrency(item.value)}</span>
          </div>
        ))}
      </div>
    </article>
  );
};

const RefundCard = ({ preset }: { preset: DashboardPreset }) => {
  const worst = preset.topProducts.reduce((top, item) => (item.refundRate > top.refundRate ? item : top), preset.topProducts[0]);
  return (
    <article className="dash-load-stagger glass-card-v2 p-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-base font-bold text-[#10233F]">退款与售后监控</h2>
          <p className="mt-1 text-[12px] font-semibold text-[#66768F]">高退款 SKU 与售后赔付同步识别</p>
        </div>
        <span className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${preset.mode === "risk" ? "pulse-risk-badge border-[#FF8A1F]/14 bg-[#FF8A1F]/10 text-[#FF8A1F]" : "border-[#25C46A]/14 bg-[#25C46A]/10 text-[#18A957]"}`}>
          {preset.mode === "risk" ? "需处理" : "可控"}
        </span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-[18px] border border-[#FF8A1F]/12 bg-[#FF8A1F]/7 px-4 py-3">
          <div className="text-[11px] font-bold text-[#66768F]">今日退款金额</div>
          <div className="mt-1 text-[20px] font-bold leading-none text-[#FF8A1F]">
            <AnimatedCurrency value={preset.metrics.refundAmount} />
          </div>
        </div>
        <div className="rounded-[18px] border border-[#FF4D4F]/12 bg-[#FF4D4F]/7 px-4 py-3">
          <div className="text-[11px] font-bold text-[#66768F]">最高退款率 SKU</div>
          <div className="mt-1 text-[20px] font-bold leading-none text-[#FF4D4F]">{worst.refundRate.toFixed(1)}%</div>
        </div>
      </div>
      <div className="mt-4 space-y-2.5">
        {preset.topProducts.map((item) => (
          <div key={item.product} className="rounded-[16px] border border-[#4984FF]/8 bg-white/68 px-3.5 py-2.5">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="truncate text-[12px] font-bold text-[#10233F]">{item.product}</div>
                <div className="mt-1 truncate text-[10px] font-bold text-[#66768F]">{item.store} · 投放占比 {item.adSpendRatio.toFixed(1)}%</div>
              </div>
              <div className="shrink-0 text-right">
                <div className={`text-[12px] font-bold ${item.refundRate >= 10 ? "text-[#FF4D4F]" : "text-[#25C46A]"}`}>{item.refundRate.toFixed(1)}%</div>
                <div className={`mt-1 text-[10px] font-bold ${item.profit < 0 ? "text-[#FF4D4F]" : "text-[#25C46A]"}`}>{formatCurrency(item.profit)}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </article>
  );
};

const TopProductTable = ({ preset }: { preset: DashboardPreset }) => (
  <section className="dash-load-stagger glass-card-v2 mt-4 p-6">
    <div className="flex items-start justify-between gap-4">
      <div>
        <h2 className="text-base font-bold text-[#10233F]">TOP5 商品真实利润表</h2>
        <p className="mt-1 text-[12px] font-semibold text-[#66768F]">按成交额、退款率、投放消耗和真实利润统一判断经营状态</p>
      </div>
      <span className={`rounded-full border px-3 py-1.5 text-[11px] font-bold ${preset.mode === "risk" ? "border-[#FF4D4F]/12 bg-[#FF4D4F]/8 text-[#FF4D4F]" : "border-[#25C46A]/12 bg-[#25C46A]/10 text-[#18A957]"}`}>
        {publicScenarioLabel(preset.mode).tag}
      </span>
    </div>
    <div className="mt-4 overflow-hidden rounded-[18px] border border-[#4984FF]/10 bg-white/64">
      <div className="grid grid-cols-[1.4fr_1fr_110px_90px_100px_94px] gap-3 border-b border-[#4984FF]/10 px-4 py-3 text-[11px] font-bold text-[#66768F]">
        <span>商品</span>
        <span>店铺</span>
        <span className="text-right">成交额</span>
        <span className="text-right">退款率</span>
        <span className="text-right">真实利润</span>
        <span className="text-right">状态</span>
      </div>
      {preset.topProducts.map((item) => (
        <div key={item.product} className="grid grid-cols-[1.4fr_1fr_110px_90px_100px_94px] gap-3 border-b border-[#4984FF]/8 px-4 py-3 text-[12px] font-semibold last:border-b-0">
          <span className="truncate font-bold text-[#10233F]">{item.product}</span>
          <span className="truncate text-[#66768F]">{item.store}</span>
          <span className="text-right text-[#10233F]">{formatCurrency(item.grossSales)}</span>
          <span className={`text-right ${item.refundRate >= 10 ? "text-[#FF4D4F]" : "text-[#25C46A]"}`}>{item.refundRate.toFixed(1)}%</span>
          <span className={`text-right font-bold ${item.profit < 0 ? "text-[#FF4D4F]" : "text-[#25C46A]"}`}>{formatCurrency(item.profit)}</span>
          <span className={`text-right font-bold ${item.profit < 0 ? "text-[#FF4D4F]" : item.status === "建议放量" ? "text-[#1677FF]" : "text-[#18A957]"}`}>{item.status}</span>
        </div>
      ))}
    </div>
  </section>
);

const InsightBlock = ({ type, label, value }: { type: InsightTagType; label: string; value: string }) => {
  const Icon = type === "danger" || type === "warning" ? AlertTriangle : type === "success" ? TrendingUp : FileText;
  const toneClass = {
    danger: "pulse-risk-badge border-[#FF4D4F]/12 bg-[#FF4D4F]/6 text-[#FF4D4F]",
    warning: "pulse-risk-badge border-[#FF8A1F]/14 bg-[#FF8A1F]/7 text-[#FF8A1F]",
    success: "border-[#25C46A]/12 bg-[#25C46A]/8 text-[#18A957]",
    primary: "border-[#1677FF]/12 bg-[#1677FF]/7 text-[#1677FF]",
  }[type];

  return (
    <div className={`flex items-center gap-3 rounded-[16px] border px-3.5 py-3 ${toneClass}`}>
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-current/10 bg-white/58 shadow-[inset_0_1px_0_rgba(255,255,255,0.72)]">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <div className="text-[11px] font-bold text-[#66768F]">{label}</div>
        <div className="mt-1 truncate text-[14px] font-bold">{value}</div>
      </div>
    </div>
  );
};

const ScoreLine = ({ label, value, width, tone }: { label: string; value: string; width: string; tone: "red" | "orange" | "green" }) => (
  <div>
    <div className="flex items-center justify-between text-[12px] font-bold">
      <span className="text-[#66768F]">{label}</span>
      <span className={tone === "red" ? "text-[#FF4D4F]" : tone === "orange" ? "text-[#FF8A1F]" : "text-[#25C46A]"}>{value}</span>
    </div>
    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#EAF2FF]">
      <div className={`h-full rounded-full transition-all duration-700 ${tone === "red" ? "bg-[#FF4D4F]" : tone === "orange" ? "bg-[#FF8A1F]" : "bg-[#25C46A]"}`} style={{ width }} />
    </div>
  </div>
);

const TrendText = ({ value, forceBad = false, light = false }: { value: string; forceBad?: boolean; light?: boolean }) => {
  const bad = forceBad || value.includes("-") || value === "由盈转亏";
  const goodClass = light ? "text-[#8CFFB8]" : "text-[#25C46A]";
  const badClass = light ? "text-[#FFE1BE]" : "text-[#FF4D4F]";
  return (
    <span className={`inline-flex items-center gap-0.5 font-bold ${bad ? badClass : goodClass}`}>
      {bad ? <TrendingDown className="h-3 w-3" /> : <TrendingUp className="h-3 w-3" />}
      {value}
    </span>
  );
};

const SparkLine = ({ tone, token }: { tone: string; token: number }) => {
  const color = tone === "orange" ? "#FF8A1F" : tone === "red" ? "#FF4D4F" : tone === "green" ? "#25C46A" : "#68A8FF";
  const lift = Math.abs(token % 11);
  const path = `M4 24 C13 ${20 - lift * 0.2} 18 23 26 17 S40 ${22 - lift * 0.18} 49 14 S63 15 76 ${9 - lift * 0.12}`;
  return (
    <svg className="sparkline-v2 h-5 w-16 overflow-visible" viewBox="0 0 80 32" aria-hidden="true">
      <path key={path} d={path} fill="none" stroke={color} strokeLinecap="round" strokeWidth="2.4" />
      <circle cx="76" cy={9 - lift * 0.12} r="2.8" fill="#fff" stroke={color} strokeWidth="2" />
    </svg>
  );
};

import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Bot,
  CheckCircle2,
  CircleDollarSign,
  Database,
  FileText,
  Gauge,
  Layers,
  Loader2,
  PieChart as PieChartIcon,
  Radar as RadarIcon,
  Sparkles,
  Table2,
  Target,
  X,
} from "lucide-react";
import type { ReactNode } from "react";
import { Fragment, useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";

const aiSteps = [
  "连接平台数据源",
  "同步核心业务数据",
  "统一口径与去重归因",
  "计算经营指标",
  "生成图表与 AI 结论",
];

const reportWorkflowSteps = [
  {
    title: "连接平台数据源",
    desc: "正在接入淘宝、京东、抖音、拼多多等平台数据",
    icon: Layers,
    threshold: 18,
  },
  {
    title: "同步核心业务数据",
    desc: "正在读取订单、广告、退款、库存、会员与财务数据",
    icon: Database,
    threshold: 36,
  },
  {
    title: "统一口径与去重归因",
    desc: "正在校验平台口径并消除重复交易，打通订单、回款、退款与平台费用",
    icon: Target,
    threshold: 54,
  },
  {
    title: "计算经营指标",
    desc: "正在计算平台利润、SKU 利润、售后风险、ROI 与现金流健康度",
    icon: Gauge,
    threshold: 78,
  },
  {
    title: "生成图表与 AI 结论",
    desc: "正在生成专业经营报表、图表与 AI 分析结论",
    icon: Sparkles,
    threshold: 100,
  },
];

const platformPipeline = [
  { name: "淘宝", status: "已入池" },
  { name: "京东", status: "已连接" },
  { name: "抖音", status: "同步中" },
  { name: "拼多多", status: "已入池" },
  { name: "其他渠道", status: "已连接" },
];

const dataFlowCards = [
  { title: "订单流", status: "已归档", value: "已同步 12.8 万笔订单", lines: ["支付订单去重", "跨平台成交归因"] },
  { title: "广告流", status: "解析中", value: "正在归因广告投放", lines: ["计划 ROI 计算", "素材组消耗入池"] },
  { title: "库存流", status: "同步中", value: "正在计算周转天数", lines: ["SKU 库存压力", "补货策略推演"] },
  { title: "售后流", status: "解析中", value: "正在解析退款 / 仅退款", lines: ["退款风险识别", "售后损耗入账"] },
  { title: "会员流", status: "已归档", value: "已关联会员复购标签", lines: ["复购贡献", "高价值客群"] },
  { title: "现金流", status: "同步中", value: "正在核对回款节奏", lines: ["现金流健康度", "平台费用对账"] },
];

const inferenceItems = [
  { label: "平台利润分析中", state: "done" },
  { label: "SKU 利润排序中", state: "active" },
  { label: "售后风险聚类中", state: "active" },
  { label: "AI 建议生成中", state: "pending" },
];

const REPORT_AMOUNT_SCALE = 0.1;
const scaleReportAmount = (value: number) => Number((value * REPORT_AMOUNT_SCALE).toFixed(2));
const scaleReportCount = (value: number) => Math.round(value * REPORT_AMOUNT_SCALE);

const summaryCards = [
  { label: "近 7 日 GMV", value: "793.7 万", delta: "+14.6%", trend: "up", icon: CircleDollarSign },
  { label: "净销售额", value: "751.0 万", delta: "+13.9%", trend: "up", icon: BarChart3 },
  { label: "真实利润", value: "89.2 万", delta: "+16.8%", trend: "up", icon: Sparkles },
  { label: "真实利润率", value: "11.2%", delta: "+0.9pct", trend: "up", icon: Gauge },
  { label: "广告 ROI", value: "3.96", delta: "+0.21", trend: "up", icon: Target },
  { label: "复购率", value: "34.8%", delta: "+3.2pct", trend: "up", icon: Layers },
  { label: "退款金额", value: "42.7 万", delta: "+8.9%", trend: "up", icon: ArrowDownRight },
  { label: "库存周转", value: "22.6 天", delta: "-2.4 天", trend: "down", icon: RadarIcon },
];

const trendData = [
  { day: "6/12", sales: 96.8, profit: 10.8, target: 92, cash: 7.4 },
  { day: "6/13", sales: 104.6, profit: 11.7, target: 96, cash: 8.1 },
  { day: "6/14", sales: 98.3, profit: 10.5, target: 99, cash: 7.8 },
  { day: "6/15", sales: 112.7, profit: 12.6, target: 104, cash: 9.6 },
  { day: "6/16", sales: 116.5, profit: 13.0, target: 108, cash: 10.2 },
  { day: "6/17", sales: 124.4, profit: 14.1, target: 112, cash: 11.8 },
  { day: "6/18", sales: 140.4, profit: 16.5, target: 118, cash: 13.6 },
];

const channelBars = [
  { channel: "淘宝", revenue: 286, profit: 59, roi: 4.2, visitors: 18.2, conversion: 12.8 },
  { channel: "京东", revenue: 218, profit: 26, roi: 3.8, visitors: 13.8, conversion: 10.9 },
  { channel: "抖音", revenue: 194, profit: 16, roi: 4.6, visitors: 16.6, conversion: 14.6 },
  { channel: "拼多多", revenue: 93, profit: -11, roi: 2.9, visitors: 11.9, conversion: 8.7 },
];

const platformLogos: Record<string, string> = {
  淘宝: "/pingtai/taobao.png",
  京东: "/pingtai/jd.png",
  抖音: "/pingtai/douyin.png",
  拼多多: "/pingtai/pdd.png",
};

const rawPlatformComparisonData = [
  {
    platform: "淘宝",
    revenue: 2860,
    cost: 2270,
    realProfit: 590,
    profitRate: 20.6,
    refundRate: 3.2,
    onlyRefundRate: 0.8,
    afterSalesLossRate: 4.1,
    afterSalesGrossErosion: 7.0,
    roi: 4.2,
    orders: 46280,
    avgOrder: 618,
    status: "利润健康",
    statusTone: "healthy",
    highlight: "利润率最高",
    costs: { product: 1180, ad: 681.0, service: 143, fulfillment: 180, refund: 118, adjustment: -32 },
  },
  {
    platform: "京东",
    revenue: 2180,
    cost: 1920,
    realProfit: 260,
    profitRate: 11.9,
    refundRate: 4.5,
    onlyRefundRate: 1.1,
    afterSalesLossRate: 5.3,
    afterSalesGrossErosion: 9.4,
    roi: 3.8,
    orders: 31940,
    avgOrder: 682,
    status: "稳定盈利",
    statusTone: "stable",
    highlight: "履约稳定",
    costs: { product: 940, ad: 573.7, service: 131, fulfillment: 190, refund: 116, adjustment: -30.7 },
  },
  {
    platform: "抖音",
    revenue: 1940,
    cost: 1780,
    realProfit: 160,
    profitRate: 8.2,
    refundRate: 12.8,
    onlyRefundRate: 3.6,
    afterSalesLossRate: 13.9,
    afterSalesGrossErosion: 24.1,
    roi: 4.6,
    orders: 38610,
    avgOrder: 502,
    status: "高增长但利润偏薄",
    statusTone: "thin",
    highlight: "ROI 最高",
    costs: { product: 820, ad: 421.7, service: 116, fulfillment: 245, refund: 270, adjustment: -92.7 },
  },
  {
    platform: "拼多多",
    revenue: 930,
    cost: 1040,
    realProfit: -110,
    profitRate: -11.8,
    refundRate: 22.4,
    onlyRefundRate: 9.8,
    afterSalesLossRate: 18.6,
    afterSalesGrossErosion: 34.6,
    roi: 2.9,
    orders: 23760,
    avgOrder: 391,
    status: "亏损预警 / 售后拖累亏损",
    statusTone: "risk",
    highlight: "退款率最高",
    costs: { product: 430, ad: 320.7, service: 56, fulfillment: 135, refund: 173, adjustment: -74.7 },
  },
];

const platformComparisonData = rawPlatformComparisonData.map((item) => ({
  ...item,
  revenue: scaleReportAmount(item.revenue),
  cost: scaleReportAmount(item.cost),
  realProfit: scaleReportAmount(item.realProfit),
  orders: scaleReportCount(item.orders),
  costs: {
    product: scaleReportAmount(item.costs.product),
    ad: scaleReportAmount(item.costs.ad),
    service: scaleReportAmount(item.costs.service),
    fulfillment: scaleReportAmount(item.costs.fulfillment),
    refund: scaleReportAmount(item.costs.refund),
    adjustment: scaleReportAmount(item.costs.adjustment),
  },
}));

const platformCostStructureData = platformComparisonData.map((item) => ({
  platform: item.platform,
  商品成本: item.costs.product,
  广告投放: item.costs.ad,
  平台服务: item.costs.service,
  履约物流: item.costs.fulfillment,
  售后综合损耗: item.costs.refund,
}));

const platformAiConclusions = [
  "淘宝不是 GMV 增长最快的平台，但真实利润率达到 20.6%，会员复购和高客单套装支撑了本周期主要利润，应优先保住高毛利曝光。",
  "抖音 ROI 达到 4.6，看起来投放效率最高，但直播履约、售后承诺和退货损耗把真实利润率压到 8.2%，需要从“只看 ROI”改为“ROI + 售后损耗”联合判断。",
  "拼多多不是没有订单，而是低客单价叠加 22.4% 退款率、9.8% 仅退款率和 18.6% 售后综合损耗率，导致真实利润倒挂 -11.0 万。",
  "京东整体保持稳定盈利，但履约物流和平台服务费偏重，利润提升空间主要来自仓配效率和服务费优化。",
  "当前经营优先级建议：淘宝保利润，抖音控投流与售后，京东降履约成本，拼多多先冻结亏损补贴和高退货 SKU。",
];

const aiHighlightTerms = ["真实利润率", "ROI", "售后损耗", "仅退款率", "真实利润倒挂", "-11.0 万", "22.4% 退款率", "9.8% 仅退款率"];

const renderHighlightedConclusion = (text: string) => {
  const pattern = new RegExp(`(${aiHighlightTerms.map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");
  return text.split(pattern).map((part, index) =>
    aiHighlightTerms.includes(part) ? (
      <span key={`${part}-${index}`} className="font-bold text-blue-700">
        {part}
      </span>
    ) : (
      part
    )
  );
};

const formatWanCurrency = (value: number) => `${value < 0 ? "-" : ""}¥${Math.abs(value).toLocaleString()}`;

const reportDataCheck = {
  platformGmv: platformComparisonData.reduce((sum, item) => sum + item.revenue, 0),
  platformRealProfit: platformComparisonData.reduce((sum, item) => sum + item.realProfit, 0),
  platformAdSpend: platformComparisonData.reduce((sum, item) => sum + item.costs.ad, 0),
  adOutput: platformComparisonData.reduce((sum, item) => sum + item.revenue, 0),
  gmvAdjustment: 2.68,
  profitAdjustment: -0.76,
};

const totalAdRoi = Number((reportDataCheck.adOutput / reportDataCheck.platformAdSpend).toFixed(2));

const comboData = [
  { category: "核心爆品", sales: 3180, margin: 42, refund: 3.8 },
  { category: "增长新品", sales: 1720, margin: 35, refund: 5.1 },
  { category: "清仓尾货", sales: 860, margin: 18, refund: 8.6 },
  { category: "会员复购", sales: 1220, margin: 47, refund: 2.9 },
  { category: "直播专供", sales: 954, margin: 31, refund: 6.4 },
];

const pieData = [
  { name: "商品成本", value: 337, color: "#2563eb" },
  { name: "广告投放", value: 199.7, color: "#06b6d4" },
  { name: "平台服务", value: 44.6, color: "#8b5cf6" },
  { name: "履约物流", value: 75, color: "#10b981" },
  { name: "售后综合损耗", value: 67.7, color: "#f97316" },
  { name: "真实利润", value: 89.2, color: "#f59e0b" },
];

const funnelData = [
  { stage: "曝光", value: 106, rate: "100%" },
  { stage: "访问", value: 60.5, rate: "57.1%" },
  { stage: "加购", value: 17.8, rate: "29.4%" },
  { stage: "下单", value: 1.63, rate: "9.2%" },
  { stage: "支付", value: 1.41, rate: "86.5%" },
];

const radarData = [
  { metric: "增长", current: 88, benchmark: 76 },
  { metric: "利润", current: 82, benchmark: 72 },
  { metric: "转化", current: 79, benchmark: 69 },
  { metric: "复购", current: 74, benchmark: 66 },
  { metric: "售后", current: 68, benchmark: 71 },
  { metric: "库存", current: 77, benchmark: 70 },
];

const skuScatter = [
  { name: "耳机 Pro", margin: 31.8, refund: 13.6, revenue: 1285 },
  { name: "手表 S9", margin: 43.8, refund: 2.6, revenue: 1102 },
  { name: "蓝牙音箱", margin: 36.4, refund: 4.8, revenue: 925 },
  { name: "充电器", margin: 24.5, refund: 22.4, revenue: 812 },
  { name: "人体工学键盘", margin: 41.2, refund: 3.4, revenue: 655 },
  { name: "摄像头 Mini", margin: 33.1, refund: 6.2, revenue: 537 },
];

const heatmapRows = [
  { label: "淘宝", values: [82, 76, 92, 91, 84, 86] },
  { label: "京东", values: [74, 70, 78, 83, 76, 78] },
  { label: "抖音", values: [91, 85, 68, 74, 92, 66] },
  { label: "拼多多", values: [62, 58, 34, 61, 58, 42] },
];

const heatmapCols = ["曝光", "转化", "毛利", "复购", "ROI", "售后"];

const channelTable = [
  { channel: "淘宝", gmv: "286.0 万", orders: "4,628", conversion: "12.8%", roi: "4.20", profit: "59.0 万", advice: "真实利润率 20.6%，退款率 3.2%、仅退款率 0.8%，建议维持会员复购与高毛利套装曝光。" },
  { channel: "京东", gmv: "218.0 万", orders: "3,194", conversion: "10.9%", roi: "3.80", profit: "26.0 万", advice: "稳定盈利但成本偏重，优先优化平台服务费和仓配履约效率。" },
  { channel: "抖音", gmv: "194.0 万", orders: "3,861", conversion: "14.6%", roi: "4.60", profit: "16.0 万", advice: "ROI 最高但真实利润率仅 8.2%，需用 ROI + 售后损耗联合判断。" },
  { channel: "拼多多", gmv: "93.0 万", orders: "2,376", conversion: "8.7%", roi: "2.90", profit: "-11.0 万", advice: "22.4% 退款率与 9.8% 仅退款率导致倒挂，应冻结低价补贴和高退货 SKU。" },
];

const skuTable = [
  { sku: "智能手表 S9", channel: "淘宝", revenue: "110.2 万", realProfit: "22.8 万", realProfitValue: 22.8, refund: "1.6%", stock: "21 天", ai: "会员复购与客单价稳定，是淘宝利润核心 SKU。" },
  { sku: "人体工学键盘", channel: "淘宝", revenue: "65.5 万", realProfit: "13.3 万", realProfitValue: 13.3, refund: "2.1%", stock: "16 天", ai: "利润率稳定，可作为高毛利套装承接款。" },
  { sku: "便携蓝牙音箱", channel: "京东", revenue: "92.5 万", realProfit: "10.5 万", realProfitValue: 10.5, refund: "3.2%", stock: "27 天", ai: "价格带稳定，建议继续优化平台服务费占比。" },
  { sku: "无线降噪耳机 Pro", channel: "抖音", revenue: "128.5 万", realProfit: "9.6 万", realProfitValue: 9.6, refund: "13.6%", stock: "18 天", ai: "成交强但直播承诺差异带来退货，需保留高 ROI 素材、压低低效场次。" },
  { sku: "智能摄像头 Mini", channel: "京东", revenue: "53.7 万", realProfit: "4.8 万", realProfitValue: 4.8, refund: "5.1%", stock: "29 天", ai: "售后咨询偏高，应补充安装指引与客服话术。" },
  { sku: "高速氮化镓充电器", channel: "拼多多", revenue: "81.2 万", realProfit: "-3.7 万", realProfitValue: -3.7, refund: "22.4%", stock: "34 天", ai: "低价补贴叠加仅退款和高退货导致倒挂，建议暂停亏损活动坑位。" },
];

const rankedSkuTable = [...skuTable].sort((a, b) => b.realProfitValue - a.realProfitValue);

type SkuProfitStatus = "高利润" | "稳定盈利" | "利润偏薄" | "亏损预警" | "严重亏损" | "高退款" | "库存风险";

type SkuProfitItem = {
  sku: string;
  platform: string;
  category: string;
  gmv: number;
  productCost: number;
  adCost: number;
  platformFee: number;
  fulfillment: number;
  afterSalesLoss: number;
  realProfit: number;
  profitRate: number;
  refundRate: number;
  onlyRefundRate: number;
  afterSalesLossRate: number;
  afterSalesGrossErosion: number;
  roi: number;
  stockDays: number;
  status: SkuProfitStatus;
  advice: string;
  reason: string;
};

const rawSkuProfitItems: SkuProfitItem[] = [
  { sku: "智能手表 S9", platform: "淘宝", category: "智能穿戴", gmv: 1102.3, productCost: 455.6, adCost: 228.8, platformFee: 55.1, fulfillment: 72.4, afterSalesLoss: 62.0, realProfit: 228.4, profitRate: 20.7, refundRate: 2.6, onlyRefundRate: 0.6, afterSalesLossRate: 5.6, afterSalesGrossErosion: 9.6, roi: 4.8, stockDays: 21, status: "高利润", advice: "加量曝光", reason: "会员复购和高客单套装贡献稳定利润。" },
  { sku: "人体工学键盘", platform: "淘宝", category: "办公外设", gmv: 654.9, productCost: 266.4, adCost: 145.5, platformFee: 32.7, fulfillment: 41.2, afterSalesLoss: 36.5, realProfit: 132.6, profitRate: 20.2, refundRate: 3.4, onlyRefundRate: 0.9, afterSalesLossRate: 5.6, afterSalesGrossErosion: 9.4, roi: 4.5, stockDays: 16, status: "高利润", advice: "扩展套装", reason: "利润率稳定，适合加入键鼠套装和会员复购池。" },
  { sku: "便携蓝牙音箱", platform: "京东", category: "数码影音", gmv: 924.8, productCost: 382.0, adCost: 237.1, platformFee: 55.5, fulfillment: 86.7, afterSalesLoss: 58.2, realProfit: 105.3, profitRate: 11.4, refundRate: 4.8, onlyRefundRate: 1.2, afterSalesLossRate: 6.3, afterSalesGrossErosion: 10.7, roi: 3.9, stockDays: 27, status: "稳定盈利", advice: "优化服务费", reason: "京东客单稳定，但平台服务和履约成本偏高。" },
  { sku: "无线降噪耳机 Pro", platform: "抖音", category: "数码影音", gmv: 1284.6, productCost: 529.5, adCost: 279.3, platformFee: 77.1, fulfillment: 156.8, afterSalesLoss: 145.5, realProfit: 96.4, profitRate: 7.5, refundRate: 13.6, onlyRefundRate: 4.2, afterSalesLossRate: 11.3, afterSalesGrossErosion: 19.3, roi: 4.6, stockDays: 18, status: "利润偏薄", advice: "保留高 ROI 素材", reason: "直播成交强，但售后承诺和履约费用压低利润率。" },
  { sku: "会员复购充电套装", platform: "淘宝", category: "充电配件", gmv: 486.2, productCost: 206.4, adCost: 113.1, platformFee: 24.3, fulfillment: 28.4, afterSalesLoss: 25.3, realProfit: 88.7, profitRate: 18.2, refundRate: 2.4, onlyRefundRate: 0.7, afterSalesLossRate: 5.2, afterSalesGrossErosion: 9.0, roi: 4.3, stockDays: 14, status: "高利润", advice: "加入复购池", reason: "复购用户转化稳定，适合会员券和套装加量。" },
  { sku: "高速氮化镓充电器", platform: "拼多多", category: "充电配件", gmv: 812.2, productCost: 364.8, adCost: 214.0, platformFee: 48.7, fulfillment: 86.3, afterSalesLoss: 135.2, realProfit: -36.8, profitRate: -4.5, refundRate: 24.6, onlyRefundRate: 11.2, afterSalesLossRate: 19.8, afterSalesGrossErosion: 30.2, roi: 3.0, stockDays: 34, status: "亏损预警", advice: "暂停亏损坑位", reason: "低价补贴叠加高仅退款，活动坑位已经倒挂。" },
  { sku: "低价数据线套装", platform: "拼多多", category: "充电配件", gmv: 376.5, productCost: 162.8, adCost: 96.4, platformFee: 22.6, fulfillment: 45.1, afterSalesLoss: 78.0, realProfit: -28.4, profitRate: -7.5, refundRate: 28.2, onlyRefundRate: 13.6, afterSalesLossRate: 22.1, afterSalesGrossErosion: 36.5, roi: 2.7, stockDays: 41, status: "亏损预警", advice: "停止补贴", reason: "低客单商品被补贴和仅退款吃掉毛利。" },
  { sku: "直播专供耳机青春版", platform: "抖音", category: "数码影音", gmv: 642.1, productCost: 278.6, adCost: 188.1, platformFee: 38.5, fulfillment: 71.4, afterSalesLoss: 78.1, realProfit: -12.6, profitRate: -2.0, refundRate: 18.9, onlyRefundRate: 5.8, afterSalesLossRate: 17.4, afterSalesGrossErosion: 21.5, roi: 3.4, stockDays: 24, status: "亏损预警", advice: "复核主播承诺", reason: "主播承诺与详情页口径不一致，退货损耗偏高。" },
  { sku: "清仓摄像头旧款", platform: "京东", category: "智能安防", gmv: 288.4, productCost: 132.7, adCost: 48.9, platformFee: 17.3, fulfillment: 46.5, afterSalesLoss: 52.8, realProfit: -9.8, profitRate: -3.4, refundRate: 9.6, onlyRefundRate: 2.1, afterSalesLossRate: 11.8, afterSalesGrossErosion: 33.9, roi: 3.2, stockDays: 68, status: "库存风险", advice: "清库存止损", reason: "旧款库存天数过高，清仓残值不足以覆盖履约成本。" },
  { sku: "迷你蓝牙音箱低配版", platform: "拼多多", category: "数码影音", gmv: 196.8, productCost: 83.4, adCost: 52.7, platformFee: 11.8, fulfillment: 22.9, afterSalesLoss: 33.4, realProfit: -7.4, profitRate: -3.8, refundRate: 21.5, onlyRefundRate: 8.9, afterSalesLossRate: 18.1, afterSalesGrossErosion: 29.5, roi: 2.6, stockDays: 47, status: "亏损预警", advice: "下架低配款", reason: "低配款差评和规格误解集中，售后损耗过高。" },
  { sku: "智能体脂秤 Pro", platform: "淘宝", category: "健康家电", gmv: 438.6, productCost: 176.2, adCost: 92.4, platformFee: 21.9, fulfillment: 26.5, afterSalesLoss: 29.7, realProfit: 91.9, profitRate: 21.0, refundRate: 2.8, onlyRefundRate: 0.8, afterSalesLossRate: 6.8, afterSalesGrossErosion: 11.3, roi: 4.7, stockDays: 19, status: "高利润", advice: "加量", reason: "健康类复购和高毛利配件组合表现稳定。" },
  { sku: "会员专享耳机套装", platform: "淘宝", category: "数码影音", gmv: 522.4, productCost: 219.5, adCost: 118.7, platformFee: 26.1, fulfillment: 31.4, afterSalesLoss: 35.2, realProfit: 91.5, profitRate: 17.5, refundRate: 3.6, onlyRefundRate: 0.9, afterSalesLossRate: 6.7, afterSalesGrossErosion: 11.6, roi: 4.4, stockDays: 17, status: "高利润", advice: "保留投放", reason: "会员权益明确，退货低于行业均值。" },
  { sku: "智能门锁旗舰版", platform: "京东", category: "智能家居", gmv: 768.2, productCost: 336.1, adCost: 187.4, platformFee: 46.1, fulfillment: 74.3, afterSalesLoss: 42.8, realProfit: 81.5, profitRate: 10.6, refundRate: 4.1, onlyRefundRate: 0.8, afterSalesLossRate: 5.6, afterSalesGrossErosion: 9.9, roi: 4.1, stockDays: 25, status: "稳定盈利", advice: "保持", reason: "高客单稳定，但安装履约成本需要继续压缩。" },
  { sku: "无线键鼠办公套装", platform: "淘宝", category: "办公外设", gmv: 372.8, productCost: 151.4, adCost: 78.3, platformFee: 18.6, fulfillment: 23.8, afterSalesLoss: 21.6, realProfit: 79.1, profitRate: 21.2, refundRate: 2.2, onlyRefundRate: 0.6, afterSalesLossRate: 5.8, afterSalesGrossErosion: 9.8, roi: 4.8, stockDays: 15, status: "高利润", advice: "扩展套装", reason: "套装提高客单价，适合继续做组合销售。" },
  { sku: "高端快充移动电源", platform: "淘宝", category: "充电配件", gmv: 416.5, productCost: 177.0, adCost: 95.0, platformFee: 20.8, fulfillment: 27.1, afterSalesLoss: 28.2, realProfit: 68.4, profitRate: 16.4, refundRate: 3.9, onlyRefundRate: 1.0, afterSalesLossRate: 6.8, afterSalesGrossErosion: 11.8, roi: 4.4, stockDays: 20, status: "高利润", advice: "加量曝光", reason: "高端价格带可承接利润，退款可控。" },
  { sku: "京东延保摄像头套装", platform: "京东", category: "智能安防", gmv: 612.0, productCost: 270.8, adCost: 161.0, platformFee: 36.7, fulfillment: 58.9, afterSalesLoss: 32.6, realProfit: 52.0, profitRate: 8.5, refundRate: 4.6, onlyRefundRate: 1.0, afterSalesLossRate: 5.3, afterSalesGrossErosion: 9.6, roi: 3.8, stockDays: 28, status: "稳定盈利", advice: "优化履约", reason: "履约偏重但售后风险可控。" },
  { sku: "直播智能手表标准版", platform: "抖音", category: "智能穿戴", gmv: 586.4, productCost: 248.8, adCost: 151.6, platformFee: 35.2, fulfillment: 67.4, afterSalesLoss: 42.7, realProfit: 40.7, profitRate: 6.9, refundRate: 10.8, onlyRefundRate: 3.1, afterSalesLossRate: 7.3, afterSalesGrossErosion: 12.7, roi: 3.9, stockDays: 18, status: "利润偏薄", advice: "控制投放", reason: "成交可以，但直播间投放和履约压缩利润。" },
  { sku: "儿童定位手表", platform: "京东", category: "智能穿戴", gmv: 348.7, productCost: 151.5, adCost: 86.0, platformFee: 20.9, fulfillment: 32.8, afterSalesLoss: 24.0, realProfit: 33.5, profitRate: 9.6, refundRate: 5.2, onlyRefundRate: 1.3, afterSalesLossRate: 6.9, afterSalesGrossErosion: 12.2, roi: 4.1, stockDays: 31, status: "稳定盈利", advice: "提高转化", reason: "客单较好，页面信任信息仍有提升空间。" },
  { sku: "会员复购保护壳套装", platform: "淘宝", category: "手机配件", gmv: 206.4, productCost: 76.8, adCost: 44.1, platformFee: 10.3, fulfillment: 14.2, afterSalesLoss: 11.8, realProfit: 49.2, profitRate: 23.8, refundRate: 1.9, onlyRefundRate: 0.5, afterSalesLossRate: 5.7, afterSalesGrossErosion: 9.1, roi: 4.7, stockDays: 12, status: "高利润", advice: "加入复购池", reason: "低售后、高复购，适合会员池长期承接。" },
  { sku: "京东旗舰路由器", platform: "京东", category: "网络设备", gmv: 498.6, productCost: 214.2, adCost: 124.7, platformFee: 29.9, fulfillment: 46.8, afterSalesLoss: 31.4, realProfit: 51.6, profitRate: 10.3, refundRate: 4.9, onlyRefundRate: 1.1, afterSalesLossRate: 6.3, afterSalesGrossErosion: 11.0, roi: 4.0, stockDays: 26, status: "稳定盈利", advice: "保持", reason: "品牌词效率稳定，履约成本中等。" },
  { sku: "淘宝旗舰路由器套装", platform: "淘宝", category: "网络设备", gmv: 446.2, productCost: 185.5, adCost: 98.1, platformFee: 22.3, fulfillment: 29.4, afterSalesLoss: 25.2, realProfit: 85.7, profitRate: 19.2, refundRate: 3.1, onlyRefundRate: 0.7, afterSalesLossRate: 5.6, afterSalesGrossErosion: 9.7, roi: 4.5, stockDays: 18, status: "高利润", advice: "加量", reason: "套装组合拉高毛利，售后稳定。" },
  { sku: "智能摄像头 Mini", platform: "京东", category: "智能安防", gmv: 536.5, productCost: 242.8, adCost: 134.1, platformFee: 32.2, fulfillment: 53.8, afterSalesLoss: 25.4, realProfit: 48.2, profitRate: 9.0, refundRate: 6.2, onlyRefundRate: 1.6, afterSalesLossRate: 4.7, afterSalesGrossErosion: 8.6, roi: 4.0, stockDays: 29, status: "稳定盈利", advice: "补充安装指引", reason: "安装咨询偏高，但利润仍稳定。" },
  { sku: "抖音无线麦克风", platform: "抖音", category: "直播配件", gmv: 456.0, productCost: 191.5, adCost: 116.9, platformFee: 27.4, fulfillment: 52.0, afterSalesLoss: 35.2, realProfit: 33.0, profitRate: 7.2, refundRate: 11.7, onlyRefundRate: 3.4, afterSalesLossRate: 7.7, afterSalesGrossErosion: 13.3, roi: 3.9, stockDays: 22, status: "利润偏薄", advice: "优化详情页", reason: "功能预期不一致导致售后咨询偏高。" },
  { sku: "淘宝桌面收纳套装", platform: "淘宝", category: "办公外设", gmv: 228.6, productCost: 91.2, adCost: 48.6, platformFee: 11.4, fulfillment: 17.3, afterSalesLoss: 13.2, realProfit: 46.9, profitRate: 20.5, refundRate: 2.7, onlyRefundRate: 0.6, afterSalesLossRate: 5.8, afterSalesGrossErosion: 9.6, roi: 4.7, stockDays: 13, status: "高利润", advice: "扩展套装", reason: "低售后、低履约，适合搭配办公外设销售。" },
  { sku: "京东大容量移动电源", platform: "京东", category: "充电配件", gmv: 402.4, productCost: 184.5, adCost: 100.6, platformFee: 24.1, fulfillment: 38.6, afterSalesLoss: 24.8, realProfit: 29.8, profitRate: 7.4, refundRate: 6.9, onlyRefundRate: 1.8, afterSalesLossRate: 6.2, afterSalesGrossErosion: 11.4, roi: 4.0, stockDays: 33, status: "利润偏薄", advice: "优化履约", reason: "重量带来履约成本，需复核仓配路径。" },
  { sku: "抖音直播补光灯", platform: "抖音", category: "直播配件", gmv: 318.8, productCost: 129.4, adCost: 91.1, platformFee: 19.1, fulfillment: 33.8, afterSalesLoss: 29.7, realProfit: 15.7, profitRate: 4.9, refundRate: 12.4, onlyRefundRate: 3.8, afterSalesLossRate: 9.3, afterSalesGrossErosion: 15.7, roi: 3.5, stockDays: 30, status: "利润偏薄", advice: "降投放", reason: "ROI 边际下降，退货来自亮度预期差。" },
  { sku: "拼多多基础耳机", platform: "拼多多", category: "数码影音", gmv: 258.4, productCost: 112.6, adCost: 71.8, platformFee: 15.5, fulfillment: 28.6, afterSalesLoss: 43.5, realProfit: -13.6, profitRate: -5.3, refundRate: 23.2, onlyRefundRate: 10.1, afterSalesLossRate: 16.8, afterSalesGrossErosion: 29.8, roi: 2.8, stockDays: 39, status: "亏损预警", advice: "调整价格", reason: "低客单价下补贴和售后赔付吞噬利润。" },
  { sku: "淘宝高端支架套装", platform: "淘宝", category: "直播配件", gmv: 184.2, productCost: 72.4, adCost: 39.2, platformFee: 9.2, fulfillment: 12.4, afterSalesLoss: 10.1, realProfit: 40.9, profitRate: 22.2, refundRate: 2.1, onlyRefundRate: 0.4, afterSalesLossRate: 5.5, afterSalesGrossErosion: 9.0, roi: 4.7, stockDays: 11, status: "高利润", advice: "加量曝光", reason: "高毛利小件，履约成本低。" },
  { sku: "抖音运动耳机 Lite", platform: "抖音", category: "数码影音", gmv: 378.5, productCost: 161.2, adCost: 112.6, platformFee: 22.7, fulfillment: 42.4, afterSalesLoss: 35.1, realProfit: 4.5, profitRate: 1.2, refundRate: 14.1, onlyRefundRate: 4.6, afterSalesLossRate: 9.3, afterSalesGrossErosion: 16.2, roi: 3.4, stockDays: 26, status: "利润偏薄", advice: "限制投流", reason: "素材跑量后 ROI 下降，利润接近打平。" },
  { sku: "京东办公摄像头 Pro", platform: "京东", category: "智能安防", gmv: 326.8, productCost: 145.0, adCost: 79.7, platformFee: 19.6, fulfillment: 36.5, afterSalesLoss: 22.4, realProfit: 23.6, profitRate: 7.2, refundRate: 6.1, onlyRefundRate: 1.4, afterSalesLossRate: 6.9, afterSalesGrossErosion: 12.3, roi: 4.1, stockDays: 35, status: "利润偏薄", advice: "提高客单", reason: "履约偏重，适合与延保或支架做搭售。" },
  { sku: "拼多多入门摄像头", platform: "拼多多", category: "智能安防", gmv: 312.0, productCost: 139.2, adCost: 84.3, platformFee: 18.7, fulfillment: 37.4, afterSalesLoss: 54.1, realProfit: -21.7, profitRate: -7.0, refundRate: 25.6, onlyRefundRate: 11.8, afterSalesLossRate: 17.3, afterSalesGrossErosion: 31.3, roi: 2.6, stockDays: 44, status: "亏损预警", advice: "优化详情页", reason: "安装门槛和低价承诺导致仅退款集中。" },
  { sku: "淘宝智能插座套装", platform: "淘宝", category: "智能家居", gmv: 268.9, productCost: 111.6, adCost: 58.2, platformFee: 13.4, fulfillment: 18.8, afterSalesLoss: 15.0, realProfit: 51.9, profitRate: 19.3, refundRate: 2.9, onlyRefundRate: 0.8, afterSalesLossRate: 5.6, afterSalesGrossErosion: 9.5, roi: 4.6, stockDays: 18, status: "高利润", advice: "加入复购池", reason: "智能家居套装复购好，售后低。" },
  { sku: "抖音智能摄像头直播款", platform: "抖音", category: "智能安防", gmv: 512.6, productCost: 225.6, adCost: 143.8, platformFee: 30.8, fulfillment: 61.2, afterSalesLoss: 51.9, realProfit: -0.7, profitRate: -0.1, refundRate: 16.8, onlyRefundRate: 5.1, afterSalesLossRate: 10.1, afterSalesGrossErosion: 18.1, roi: 3.6, stockDays: 32, status: "高退款", advice: "复核承诺", reason: "直播演示场景与用户安装条件不匹配。" },
  { sku: "京东商务键盘", platform: "京东", category: "办公外设", gmv: 284.0, productCost: 124.0, adCost: 68.3, platformFee: 17.0, fulfillment: 27.6, afterSalesLoss: 18.3, realProfit: 28.8, profitRate: 10.1, refundRate: 4.7, onlyRefundRate: 1.1, afterSalesLossRate: 6.4, afterSalesGrossErosion: 11.4, roi: 4.2, stockDays: 24, status: "稳定盈利", advice: "保持", reason: "客诉可控，适合作为京东稳定利润款。" },
  { sku: "拼多多清仓支架", platform: "拼多多", category: "直播配件", gmv: 166.4, productCost: 71.0, adCost: 45.2, platformFee: 10.0, fulfillment: 21.6, afterSalesLoss: 32.8, realProfit: -14.2, profitRate: -8.5, refundRate: 26.4, onlyRefundRate: 12.9, afterSalesLossRate: 19.7, afterSalesGrossErosion: 34.4, roi: 2.4, stockDays: 72, status: "库存风险", advice: "清库存止损", reason: "清仓残值低，库存和仅退款双重拖累。" },
  { sku: "淘宝旗舰蓝牙音箱", platform: "淘宝", category: "数码影音", gmv: 336.6, productCost: 143.8, adCost: 74.8, platformFee: 16.8, fulfillment: 22.6, afterSalesLoss: 19.7, realProfit: 58.9, profitRate: 17.5, refundRate: 3.5, onlyRefundRate: 0.8, afterSalesLossRate: 5.9, afterSalesGrossErosion: 10.2, roi: 4.5, stockDays: 20, status: "高利润", advice: "保留投放", reason: "高端款利润稳定，适合继续做内容种草。" },
  { sku: "抖音低价补光灯 mini", platform: "抖音", category: "直播配件", gmv: 212.8, productCost: 89.4, adCost: 64.5, platformFee: 12.8, fulfillment: 27.9, afterSalesLoss: 31.2, realProfit: -13.0, profitRate: -6.1, refundRate: 20.4, onlyRefundRate: 6.8, afterSalesLossRate: 14.7, afterSalesGrossErosion: 25.3, roi: 3.3, stockDays: 38, status: "亏损预警", advice: "暂停活动", reason: "低价款承接低质量流量，售后损耗过高。" },
  { sku: "京东家庭路由器标准版", platform: "京东", category: "网络设备", gmv: 288.2, productCost: 127.4, adCost: 72.0, platformFee: 17.3, fulfillment: 29.1, afterSalesLoss: 19.0, realProfit: 23.4, profitRate: 8.1, refundRate: 5.9, onlyRefundRate: 1.3, afterSalesLossRate: 6.6, afterSalesGrossErosion: 11.8, roi: 4.0, stockDays: 30, status: "稳定盈利", advice: "优化成本", reason: "履约和平台服务费偏高但仍稳定盈利。" },
  { sku: "拼多多手机壳盲盒", platform: "拼多多", category: "手机配件", gmv: 142.6, productCost: 52.1, adCost: 41.8, platformFee: 8.6, fulfillment: 18.4, afterSalesLoss: 37.5, realProfit: -15.8, profitRate: -11.1, refundRate: 31.8, onlyRefundRate: 16.2, afterSalesLossRate: 26.3, afterSalesGrossErosion: 41.4, roi: 2.2, stockDays: 53, status: "严重亏损", advice: "下架", reason: "盲盒预期差导致高仅退款，建议直接下架。" },
  { sku: "淘宝高端手机壳套装", platform: "淘宝", category: "手机配件", gmv: 164.8, productCost: 61.5, adCost: 35.8, platformFee: 8.2, fulfillment: 11.6, afterSalesLoss: 8.4, realProfit: 39.3, profitRate: 23.8, refundRate: 1.8, onlyRefundRate: 0.4, afterSalesLossRate: 5.1, afterSalesGrossErosion: 8.1, roi: 4.6, stockDays: 10, status: "高利润", advice: "加量", reason: "高毛利小件，适合与手机配件组合加量。" },
  { sku: "抖音达人耳机联名款", platform: "抖音", category: "数码影音", gmv: 428.6, productCost: 183.7, adCost: 125.0, platformFee: 25.7, fulfillment: 47.2, afterSalesLoss: 43.8, realProfit: 3.2, profitRate: 0.7, refundRate: 15.2, onlyRefundRate: 4.9, afterSalesLossRate: 10.2, afterSalesGrossErosion: 17.9, roi: 3.4, stockDays: 23, status: "利润偏薄", advice: "控投放", reason: "达人费和售后承诺挤压真实利润。" },
  { sku: "京东智能插座", platform: "京东", category: "智能家居", gmv: 226.4, productCost: 97.8, adCost: 56.6, platformFee: 13.6, fulfillment: 23.4, afterSalesLoss: 15.2, realProfit: 19.8, profitRate: 8.7, refundRate: 5.4, onlyRefundRate: 1.2, afterSalesLossRate: 6.7, afterSalesGrossErosion: 11.8, roi: 4.0, stockDays: 27, status: "稳定盈利", advice: "保持", reason: "成本可控，继续优化详情页转化。" },
  { sku: "拼多多低价快充头", platform: "拼多多", category: "充电配件", gmv: 232.1, productCost: 98.4, adCost: 65.3, platformFee: 13.9, fulfillment: 28.7, afterSalesLoss: 54.2, realProfit: -28.4, profitRate: -12.2, refundRate: 29.6, onlyRefundRate: 14.4, afterSalesLossRate: 23.4, afterSalesGrossErosion: 40.6, roi: 2.5, stockDays: 58, status: "严重亏损", advice: "停止补贴", reason: "低价补贴无法覆盖售后和物流，需停止活动。" },
  { sku: "淘宝直播支架 Pro", platform: "淘宝", category: "直播配件", gmv: 248.0, productCost: 102.4, adCost: 55.1, platformFee: 12.4, fulfillment: 16.8, afterSalesLoss: 14.2, realProfit: 47.1, profitRate: 19.0, refundRate: 2.9, onlyRefundRate: 0.8, afterSalesLossRate: 5.7, afterSalesGrossErosion: 9.8, roi: 4.5, stockDays: 15, status: "高利润", advice: "加量曝光", reason: "适合直播设备套装组合销售。" },
  { sku: "抖音清仓耳机尾货", platform: "抖音", category: "数码影音", gmv: 188.4, productCost: 88.2, adCost: 55.4, platformFee: 11.3, fulfillment: 24.0, afterSalesLoss: 39.6, realProfit: -30.1, profitRate: -16.0, refundRate: 27.4, onlyRefundRate: 8.8, afterSalesLossRate: 21.0, afterSalesGrossErosion: 39.5, roi: 2.9, stockDays: 76, status: "严重亏损", advice: "清库存止损", reason: "尾货残值低且售后高，继续投流会扩大亏损。" },
  { sku: "京东高端体脂秤", platform: "京东", category: "健康家电", gmv: 304.8, productCost: 134.6, adCost: 74.3, platformFee: 18.3, fulfillment: 31.0, afterSalesLoss: 21.8, realProfit: 24.8, profitRate: 8.1, refundRate: 5.8, onlyRefundRate: 1.4, afterSalesLossRate: 7.2, afterSalesGrossErosion: 12.8, roi: 4.1, stockDays: 32, status: "稳定盈利", advice: "优化成本", reason: "京东履约成本偏重，仍具稳定利润。" },
  { sku: "拼多多清仓蓝牙音箱", platform: "拼多多", category: "数码影音", gmv: 178.2, productCost: 78.6, adCost: 49.4, platformFee: 10.7, fulfillment: 25.8, afterSalesLoss: 45.2, realProfit: -31.5, profitRate: -17.7, refundRate: 33.4, onlyRefundRate: 17.6, afterSalesLossRate: 25.4, afterSalesGrossErosion: 45.4, roi: 2.4, stockDays: 83, status: "严重亏损", advice: "下架", reason: "清仓低价叠加高仅退款，售后吃掉近半毛利。" },
  { sku: "淘宝会员数据线三件套", platform: "淘宝", category: "充电配件", gmv: 176.3, productCost: 69.8, adCost: 38.9, platformFee: 8.8, fulfillment: 12.6, afterSalesLoss: 9.4, realProfit: 36.8, profitRate: 20.9, refundRate: 2.2, onlyRefundRate: 0.5, afterSalesLossRate: 5.3, afterSalesGrossErosion: 8.8, roi: 4.5, stockDays: 12, status: "高利润", advice: "加入复购池", reason: "会员加购强，低售后、复购明确。" },
  { sku: "抖音儿童手表基础版", platform: "抖音", category: "智能穿戴", gmv: 268.2, productCost: 119.6, adCost: 82.4, platformFee: 16.1, fulfillment: 31.2, afterSalesLoss: 33.6, realProfit: -14.7, profitRate: -5.5, refundRate: 19.6, onlyRefundRate: 6.4, afterSalesLossRate: 12.5, afterSalesGrossErosion: 22.6, roi: 3.3, stockDays: 36, status: "亏损预警", advice: "限制投流", reason: "定位功能预期差导致退货和客服补偿。" },
  { sku: "京东智能门铃", platform: "京东", category: "智能家居", gmv: 196.6, productCost: 86.4, adCost: 49.2, platformFee: 11.8, fulfillment: 21.0, afterSalesLoss: 13.4, realProfit: 14.8, profitRate: 7.5, refundRate: 6.8, onlyRefundRate: 1.6, afterSalesLossRate: 6.8, afterSalesGrossErosion: 12.2, roi: 4.0, stockDays: 34, status: "利润偏薄", advice: "提高客单", reason: "安装和履约成本偏高，适合搭售安装服务。" },
  { sku: "拼多多手机膜十片装", platform: "拼多多", category: "手机配件", gmv: 121.4, productCost: 43.8, adCost: 37.0, platformFee: 7.3, fulfillment: 18.2, afterSalesLoss: 30.6, realProfit: -15.5, profitRate: -12.8, refundRate: 30.2, onlyRefundRate: 15.1, afterSalesLossRate: 25.2, afterSalesGrossErosion: 39.4, roi: 2.1, stockDays: 49, status: "严重亏损", advice: "下架", reason: "超低客单无法覆盖物流和售后赔付。" },
  { sku: "淘宝商务鼠标 Pro", platform: "淘宝", category: "办公外设", gmv: 156.8, productCost: 63.2, adCost: 34.1, platformFee: 7.8, fulfillment: 10.9, afterSalesLoss: 8.8, realProfit: 32.0, profitRate: 20.4, refundRate: 2.4, onlyRefundRate: 0.6, afterSalesLossRate: 5.6, afterSalesGrossErosion: 9.4, roi: 4.6, stockDays: 13, status: "高利润", advice: "扩展套装", reason: "适合与键盘套装搭售。" },
  { sku: "抖音网红蓝牙音箱", platform: "抖音", category: "数码影音", gmv: 356.4, productCost: 152.5, adCost: 108.0, platformFee: 21.4, fulfillment: 41.2, afterSalesLoss: 42.0, realProfit: -8.7, profitRate: -2.4, refundRate: 17.8, onlyRefundRate: 5.6, afterSalesLossRate: 11.8, afterSalesGrossErosion: 20.6, roi: 3.3, stockDays: 27, status: "高退款", advice: "优化详情页", reason: "音质预期差和直播承诺导致售后抬升。" },
  { sku: "京东无线耳机标准版", platform: "京东", category: "数码影音", gmv: 318.0, productCost: 143.2, adCost: 79.5, platformFee: 19.1, fulfillment: 32.0, afterSalesLoss: 22.6, realProfit: 21.6, profitRate: 6.8, refundRate: 7.2, onlyRefundRate: 1.8, afterSalesLossRate: 7.1, afterSalesGrossErosion: 12.9, roi: 4.0, stockDays: 30, status: "利润偏薄", advice: "优化服务费", reason: "利润偏薄但仍可通过服务费和履约提效修复。" },
  { sku: "拼多多旧款路由器", platform: "拼多多", category: "网络设备", gmv: 154.6, productCost: 68.2, adCost: 42.4, platformFee: 9.3, fulfillment: 24.0, afterSalesLoss: 38.1, realProfit: -27.4, profitRate: -17.7, refundRate: 32.0, onlyRefundRate: 14.8, afterSalesLossRate: 24.6, afterSalesGrossErosion: 44.1, roi: 2.3, stockDays: 91, status: "严重亏损", advice: "清库存止损", reason: "旧款性能预期差和库存积压同时拖累利润。" },
  { sku: "淘宝智能门铃套装", platform: "淘宝", category: "智能家居", gmv: 214.2, productCost: 88.4, adCost: 47.1, platformFee: 10.7, fulfillment: 15.6, afterSalesLoss: 12.2, realProfit: 40.2, profitRate: 18.8, refundRate: 2.8, onlyRefundRate: 0.7, afterSalesLossRate: 5.7, afterSalesGrossErosion: 9.7, roi: 4.5, stockDays: 18, status: "高利润", advice: "加量", reason: "套装和安装指引明确，售后低。" },
  { sku: "京东儿童摄像头", platform: "京东", category: "智能安防", gmv: 242.2, productCost: 109.4, adCost: 60.6, platformFee: 14.5, fulfillment: 25.8, afterSalesLoss: 17.6, realProfit: 14.3, profitRate: 5.9, refundRate: 7.5, onlyRefundRate: 1.9, afterSalesLossRate: 7.3, afterSalesGrossErosion: 13.3, roi: 4.0, stockDays: 37, status: "利润偏薄", advice: "优化详情页", reason: "隐私和安装疑问增加客服成本。" },
  { sku: "拼多多低价保护壳", platform: "拼多多", category: "手机配件", gmv: 96.5, productCost: 34.0, adCost: 29.3, platformFee: 5.8, fulfillment: 14.6, afterSalesLoss: 24.8, realProfit: -12.0, profitRate: -12.4, refundRate: 29.0, onlyRefundRate: 13.8, afterSalesLossRate: 25.7, afterSalesGrossErosion: 39.7, roi: 2.2, stockDays: 45, status: "严重亏损", advice: "停止补贴", reason: "客单过低，平台活动补贴不可持续。" },
];

const skuProfitItems: SkuProfitItem[] = rawSkuProfitItems.map((item) => ({
  ...item,
  gmv: scaleReportAmount(item.gmv),
  productCost: scaleReportAmount(item.productCost),
  adCost: scaleReportAmount(item.adCost),
  platformFee: scaleReportAmount(item.platformFee),
  fulfillment: scaleReportAmount(item.fulfillment),
  afterSalesLoss: scaleReportAmount(item.afterSalesLoss),
  realProfit: scaleReportAmount(item.realProfit),
}));

const skuProfitSummary = [
  { label: "已分析 SKU", value: "50 个", tone: "blue", icon: Table2 },
  { label: "贡献 80% 利润 SKU", value: "12 个", tone: "success", icon: Sparkles },
  { label: "低利润预警 SKU", value: "9 个", tone: "warning", icon: Gauge },
  { label: "亏损 SKU", value: "6 个", tone: "risk", icon: ArrowDownRight },
];

const adTable = [
  { campaign: "淘宝会员复购与搜索", spend: "68.1 万", revenue: "286.0 万", roi: "4.20", cpc: "1.24", action: "保持投放节奏，预算优先给高毛利套装。" },
  { campaign: "抖音直播间加热", spend: "42.2 万", revenue: "194.0 万", roi: "4.60", cpc: "1.68", action: "只保留高转化素材组，限制低 ROI 直播场次。" },
  { campaign: "京东搜索关键词", spend: "57.4 万", revenue: "218.0 万", roi: "3.80", cpc: "2.12", action: "优化高 CPC 关键词，保留品牌词和高客单词。" },
  { campaign: "拼多多低价补贴", spend: "32.1 万", revenue: "93.0 万", roi: "2.90", cpc: "0.91", action: "停止亏损补贴，优先处理退款率超过 10% 的活动。" },
];

const serviceTable = [
  { issue: "低价 SKU 规格不符 / 仅退款集中", count: 532, amount: "17.3 万", channel: "拼多多", level: "高", action: "重写规格图，暂停高退款活动坑位，收缩低价补贴 SKU。" },
  { issue: "直播承诺差异 / 售后预期不一致", count: 494, amount: "27.0 万", channel: "抖音", level: "高", action: "统一主播口径，复核达人承诺与权益清单，限制低 ROI 场次。" },
  { issue: "物流延迟 / 履约费用偏高", count: 144, amount: "11.6 万", channel: "京东", level: "中", action: "优化仓配路径，复核平台服务费和履约成本。" },
  { issue: "会员券误用退单", count: 148, amount: "11.8 万", channel: "淘宝", level: "低", action: "优化券门槛提示，减少非质量型退款。" },
];

const analysisBlocks = [
  {
    title: "增长判断",
    body: "AI 判断近 7 日 GMV 合计 793.7 万，其中四大平台贡献 791.0 万，剩余 2.7 万为其他渠道与四舍五入口径。淘宝贡献最高真实利润，抖音贡献高 ROI 流量，但拼多多高售后损耗抵消了部分增长收益。",
  },
  {
    title: "利润结构",
    body: "商品成本约 337.0 万，广告投放约 199.7 万，售后综合损耗约 67.7 万。抖音投放效率高但履约与售后成本偏重，拼多多 ROI 仅 2.9 且真实利润为负，建议将低效补贴预算迁移到淘宝高利润款和抖音高转化素材组。",
  },
  {
    title: "转化漏斗",
    body: "访问到加购的转化率为 29.3%，低于抖音直播间支付转化表现。核心瓶颈集中在商品详情页信任信息与促销权益解释，建议补充对比图、售后承诺和用户评价标签。",
  },
  {
    title: "库存与现金流",
    body: "库存周转下降至 22.6 天，现金回款曲线持续上行。耳机 Pro 与人体工学键盘处于可补货区间，充电器与清仓尾货需要降速清理，避免拖累现金转换周期。",
  },
  {
    title: "风险预警",
    body: "拼多多订单退款率达到 22.4%，仅退款率 9.8%，高速氮化镓充电器单品退款率 22.4%，已经形成利润倒挂。抖音直播承诺差异带来 12.8% 退款率，需在 48 小时内统一主播口径和活动权益。",
  },
  {
    title: "执行建议",
    body: "未来 7 天建议先暂停拼多多低价补贴活动和退款率超过 18% 的 SKU，优先处理仅退款集中问题；淘宝继续保留高毛利套装和会员复购曝光；抖音只保留 ROI 高于 4.5 且售后损耗率低于 12% 的素材组；京东重点优化仓配费用和平台服务费。预计可将整体真实利润率从 11.2% 稳定提升到 12.0% 左右。",
  },
];

type AiReportModalProps = {
  open: boolean;
  onClose: () => void;
};

export const AiReportModal = ({ open, onClose }: AiReportModalProps) => {
  const [progress, setProgress] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    if (!open) {
      setProgress(0);
      setIsComplete(false);
      return;
    }

    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const nextProgress = Math.min(100, Math.round((elapsed / 4200) * 100));
      setProgress(nextProgress);
      if (nextProgress >= 100) {
        setIsComplete(true);
        window.clearInterval(timer);
      }
    }, 90);

    return () => window.clearInterval(timer);
  }, [open]);

  const activeStep = useMemo(() => {
    const index = Math.min(aiSteps.length - 1, Math.floor((progress / 100) * aiSteps.length));
    return aiSteps[index];
  }, [progress]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] bg-slate-950/35 backdrop-blur-xl" onClick={onClose}>
      <div className="demo-viewport" data-demo-follow="off">
        <div data-demo-camera-root className="demo-camera">
          <div className="h-full overflow-y-auto scrollbar-thin">
            <div className="mx-auto w-full max-w-[1560px] px-6 py-6">
              <div
                className="report-shell overflow-hidden rounded-[22px] border border-white/70 bg-white/95 shadow-[0_42px_120px_-74px_rgba(30,64,175,0.9)]"
                onClick={(event) => event.stopPropagation()}
              >
                <ReportHeader progress={progress} isComplete={isComplete} activeStep={activeStep} onClose={onClose} />
                {!isComplete ? <GeneratingState progress={progress} activeStep={activeStep} /> : <ReportContent />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ReportHeader = ({
  progress,
  isComplete,
  activeStep,
  onClose,
}: {
  progress: number;
  isComplete: boolean;
  activeStep: string;
  onClose: () => void;
}) => (
  <div className="border-b border-slate-200 bg-gradient-to-r from-white via-sky-50 to-blue-50 px-6 py-5">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <div className="flex items-center gap-2 text-xs font-semibold text-blue-600">
          <Bot className="h-4 w-4" />
          Octopus AI 智能经营报告
          <span className="rounded-md bg-blue-100 px-2 py-0.5 text-[11px] text-blue-700">近 7 日 · 2026/06/12 - 2026/06/18</span>
          <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] text-emerald-700">已接入 6 类数据源</span>
          {!isComplete && <span className="rounded-md bg-cyan-100 px-2 py-0.5 text-[11px] text-cyan-700">当前阶段：{activeStep}</span>}
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-950">全渠道利润、增长质量与风险分析报表</h1>
        <p className="mt-1 max-w-4xl text-sm leading-relaxed text-slate-600">
          已接入多平台订单、广告、库存、售后、会员与现金流数据，正在自动生成趋势、结构、平台对比、SKU 利润分析与 AI 经营结论。
        </p>
      </div>
      <button
        type="button"
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:border-blue-200 hover:text-slate-900"
        aria-label="关闭报表"
        onClick={onClose}
      >
        <X className="h-4 w-4" />
      </button>
    </div>

    <div className="mt-5">
      <div className="mb-2 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 font-medium text-slate-700">
          {isComplete ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <Loader2 className="h-4 w-4 animate-spin text-blue-500" />}
          {isComplete ? "报表已生成，已输出 14 个图表/表格模块" : "正在推演渠道归因、现金流、转化漏斗与补货策略"}
        </div>
        <span className="font-semibold text-blue-600">{progress}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-200">
        <div className="report-progress h-full rounded-full bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-400" style={{ width: `${progress}%` }} />
      </div>
    </div>
  </div>
);

const GeneratingState = ({ progress, activeStep }: { progress: number; activeStep: string }) => (
  <div className="relative grid min-h-[680px] grid-cols-1 gap-6 overflow-hidden bg-slate-50/70 p-6 xl:grid-cols-[0.86fr_1.14fr]">
    <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,transparent_0%,rgba(59,130,246,0.05)_45%,transparent_72%)]" />

    <section className="relative rounded-2xl border border-slate-200 bg-white/82 p-5 shadow-soft backdrop-blur-xl">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-500/25">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <div className="text-sm font-bold text-slate-950">AI 正在整理信息</div>
          <div className="text-xs text-slate-500">多智能体协同生成中</div>
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {reportWorkflowSteps.map((step, index) => {
          const done = progress >= step.threshold;
          const active = !done && step.title === activeStep;
          const pending = !done && !active;
          const Icon = step.icon;

          return (
            <div
              key={step.title}
              className={`report-step relative overflow-hidden rounded-2xl border px-4 py-4 transition ${
                done
                  ? "border-emerald-200 bg-emerald-50/90 text-emerald-700"
                  : active
                    ? "border-blue-200 bg-blue-50 text-blue-700 shadow-[0_18px_52px_-34px_rgba(37,99,235,0.7)]"
                    : "border-slate-200 bg-white/70 text-slate-500"
              }`}
              style={{ animationDelay: `${index * 72}ms` }}
            >
              {index < reportWorkflowSteps.length - 1 && <span className="absolute left-[31px] top-[52px] h-full w-px bg-slate-200" />}
              <div className="relative flex gap-3">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                    done ? "bg-emerald-500 text-white" : active ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-400"
                  }`}
                >
                  {done ? <CheckCircle2 className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-sm font-bold">
                    {step.title}
                    {active && <span className="h-2 w-2 rounded-full bg-blue-500 shadow-[0_0_0_5px_rgba(59,130,246,0.15)] report-pulse-dot" />}
                  </div>
                  <p className={`mt-1 text-xs leading-relaxed ${pending ? "text-slate-400" : done ? "text-emerald-700/80" : "text-blue-700/80"}`}>{step.desc}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>

    <section className="relative overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-br from-white via-blue-50/90 to-cyan-50/85 p-6 shadow-soft">
      <div className="report-orbit" />
      <div className="relative">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm font-bold text-slate-950">多平台数据接入</div>
            <div className="text-xs text-slate-500">淘宝、京东、抖音、拼多多与其他渠道正在汇聚到统一经营口径</div>
          </div>
          <div className="rounded-full border border-blue-100 bg-white/70 px-3 py-1 text-xs font-bold text-blue-600">当前进度 {progress}%</div>
        </div>

        <div className="relative grid grid-cols-2 gap-3 md:grid-cols-5">
          {platformPipeline.map((platform, index) => (
            <div key={platform.name} className="report-platform-badge rounded-2xl border border-white/80 bg-white/78 p-3 shadow-sm" style={{ animationDelay: `${index * 110}ms` }}>
              <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${platform.status === "同步中" ? "bg-blue-500 report-pulse-dot" : "bg-emerald-500"}`} />
                <span className="text-sm font-black text-slate-900">{platform.name}</span>
              </div>
              <div className="mt-2 rounded-full bg-blue-50 px-2 py-1 text-[10px] font-bold text-blue-600">{platform.status}</div>
            </div>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {dataFlowCards.map((card, index) => (
            <div key={card.title} className="report-data-card rounded-2xl border border-white/80 bg-white/78 p-4 shadow-soft" style={{ animationDelay: `${index * 120}ms` }}>
              <div className="flex items-center justify-between gap-3">
                <div className="text-sm font-black text-blue-700">{card.title}</div>
                <span className={`rounded-full px-2 py-1 text-[10px] font-bold ${card.status === "已归档" ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"}`}>{card.status}</span>
              </div>
              <div className="report-flow-block mt-3 h-12 rounded-xl bg-gradient-to-r from-blue-100 via-cyan-100 to-emerald-100" />
              <div className="mt-3 text-xs font-semibold text-slate-700">{card.value}</div>
              <div className="mt-2 space-y-1.5">
                {card.lines.map((line) => (
                  <div key={line} className="flex items-center gap-2 text-[11px] text-slate-500">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                    {line}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 rounded-2xl border border-blue-200 bg-white/82 p-5 shadow-sm">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <div className="text-sm font-bold text-slate-950">AI 推理与图表生成中</div>
              <div className="mt-1 text-xs text-slate-500">正在生成平台对比、SKU 利润分析、风险预警与经营建议</div>
            </div>
            <div className="text-xs font-semibold text-blue-600">{Math.max(38, progress)}%</div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[0.92fr_1.08fr]">
            <div className="grid items-end gap-1 rounded-2xl bg-blue-50/70 px-3 pb-3 pt-6" style={{ gridTemplateColumns: "repeat(18, minmax(0, 1fr))" }}>
              {Array.from({ length: 18 }, (_, index) => (
                <span
                  key={index}
                  className="report-eq-bar rounded-full bg-blue-500/80"
                  style={{ height: `${22 + ((index * 19 + progress) % 70)}px`, animationDelay: `${index * 38}ms` }}
                />
              ))}
            </div>
            <div className="grid gap-2">
              {inferenceItems.map((item) => (
                <div key={item.label} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs">
                  <span className="font-semibold text-slate-700">{item.label}</span>
                  {item.state === "done" ? (
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-600"><CheckCircle2 className="h-3.5 w-3.5" />已完成</span>
                  ) : item.state === "active" ? (
                    <span className="inline-flex items-center gap-1 font-bold text-blue-600"><span className="h-2 w-2 rounded-full bg-blue-500 report-pulse-dot" />正在计算</span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-bold text-slate-400"><span className="h-2 w-2 rounded-full bg-slate-300" />等待中</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 text-[11px] font-bold text-blue-700 md:grid-cols-4">
            {["趋势图", "平台对比", "SKU 利润排行榜", "风险预警 / AI 结论"].map((item) => (
              <div key={item} className="rounded-xl bg-blue-50 px-3 py-2 text-center">{item}</div>
            ))}
          </div>
        </div>
      </div>
    </section>
  </div>
);

const ReportContent = () => {
  const [skuExpanded, setSkuExpanded] = useState(false);
  const [skuPlatformFilter, setSkuPlatformFilter] = useState("全部");
  const [skuStatusFilter, setSkuStatusFilter] = useState("全部");
  const [skuSort, setSkuSort] = useState("真实利润从高到低");
  const [skuSearch, setSkuSearch] = useState("");
  const [skuPage, setSkuPage] = useState(1);

  const filteredSkuItems = useMemo(() => {
    const search = skuSearch.trim().toLowerCase();
    const list = skuProfitItems.filter((item) => {
      const platformMatched = skuPlatformFilter === "全部" || item.platform === skuPlatformFilter;
      const statusMatched =
        skuStatusFilter === "全部" ||
        item.status === skuStatusFilter ||
        (skuStatusFilter === "高退款" && item.refundRate >= 15) ||
        (skuStatusFilter === "库存风险" && item.stockDays >= 45);
      const searchMatched = !search || item.sku.toLowerCase().includes(search) || item.category.toLowerCase().includes(search);
      return platformMatched && statusMatched && searchMatched;
    });

    return [...list].sort((a, b) => {
      if (skuSort === "真实利润从低到高") return a.realProfit - b.realProfit;
      if (skuSort === "利润率从高到低") return b.profitRate - a.profitRate;
      if (skuSort === "退款率从高到低") return b.refundRate - a.refundRate;
      if (skuSort === "售后损耗率从高到低") return b.afterSalesLossRate - a.afterSalesLossRate;
      if (skuSort === "库存天数从高到低") return b.stockDays - a.stockDays;
      return b.realProfit - a.realProfit;
    });
  }, [skuPlatformFilter, skuSearch, skuSort, skuStatusFilter]);

  const visibleSkuItems = filteredSkuItems.slice(0, skuPage * 20);

  return (
  <div className="space-y-5 bg-slate-50/70 p-6">
    <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {summaryCards.map((card) => {
        const Icon = card.icon;
        return (
          <div key={card.label} className="report-card rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
            <div className="flex items-center justify-between">
              <div className="text-xs font-medium text-slate-500">{card.label}</div>
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 text-3xl font-bold tracking-tight text-slate-950">{card.value}</div>
            <div className={`mt-2 flex items-center gap-1 text-xs font-semibold ${card.trend === "down" ? "text-emerald-600" : "text-blue-600"}`}>
              {card.trend === "down" ? <ArrowDownRight className="h-3.5 w-3.5" /> : <ArrowUpRight className="h-3.5 w-3.5" />}
              {card.delta}
            </div>
          </div>
        );
      })}
    </section>

    <PlatformComparisonSection />

    <SkuProfitAnalysisSection
      expanded={skuExpanded}
      onToggleExpanded={() => setSkuExpanded((current) => !current)}
      platformFilter={skuPlatformFilter}
      statusFilter={skuStatusFilter}
      sort={skuSort}
      search={skuSearch}
      onPlatformFilterChange={(value) => {
        setSkuPlatformFilter(value);
        setSkuPage(1);
      }}
      onStatusFilterChange={(value) => {
        setSkuStatusFilter(value);
        setSkuPage(1);
      }}
      onSortChange={(value) => {
        setSkuSort(value);
        setSkuPage(1);
      }}
      onSearchChange={(value) => {
        setSkuSearch(value);
        setSkuPage(1);
      }}
      filteredItems={filteredSkuItems}
      visibleItems={visibleSkuItems}
      page={skuPage}
      onLoadMore={() => setSkuPage((current) => current + 1)}
    />

    <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <ChartPanel icon={BarChart3} title="渠道平台 GMV、真实利润与 ROI 柱状图" subtitle="对比各平台成交规模、利润贡献与投放效率">
        <ResponsiveContainer width="100%" height={292}>
          <ComposedChart data={channelBars} margin={{ top: 12, right: 10, left: -8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey="channel" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="left" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} />
            <Legend />
            <Bar yAxisId="left" name="平台 GMV" dataKey="revenue" fill="#2563eb" radius={[6, 6, 0, 0]} />
            <Bar yAxisId="left" name="真实利润" dataKey="profit" fill="#10b981" radius={[6, 6, 0, 0]} />
            <Line yAxisId="right" name="ROI" type="monotone" dataKey="roi" stroke="#f59e0b" strokeWidth={2.5} />
          </ComposedChart>
        </ResponsiveContainer>
      </ChartPanel>

      <ChartPanel icon={PieChartIcon} title="成本与真实利润结构饼图" subtitle="展示核心成本池、售后综合损耗与真实利润分布">
        <ResponsiveContainer width="100%" height={292}>
          <PieChart>
            <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} />
            <Legend />
            <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={66} outerRadius={106} paddingAngle={3}>
              {pieData.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </ChartPanel>
    </section>

    <section className="grid grid-cols-1 gap-5 xl:grid-cols-[0.95fr_1.05fr]">
      <ChartPanel icon={Sparkles} title="品类组合图" subtitle="销售额、毛利率与退款率联合研判">
        <ResponsiveContainer width="100%" height={300}>
          <ComposedChart data={comboData} margin={{ top: 12, right: 10, left: -8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey="category" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="left" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} />
            <Legend />
            <Bar yAxisId="left" name="销售额" dataKey="sales" fill="#38bdf8" radius={[6, 6, 0, 0]} />
            <Line yAxisId="right" name="毛利率" type="monotone" dataKey="margin" stroke="#2563eb" strokeWidth={2.6} />
            <Line yAxisId="right" name="退款率" type="monotone" dataKey="refund" stroke="#f59e0b" strokeWidth={2.3} />
          </ComposedChart>
        </ResponsiveContainer>
      </ChartPanel>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {analysisBlocks.slice(1, 5).map((block) => (
          <AnalysisPanel key={block.title} title={block.title} body={block.body} compact />
        ))}
      </div>
    </section>

    <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
      <ChartPanel icon={Target} title="转化漏斗" subtitle="曝光到支付的关键转化路径">
        <div className="space-y-3">
          {funnelData.map((item, index) => (
            <div key={item.stage}>
              <div className="mb-1 flex justify-between text-xs text-slate-500">
                <span>{item.stage}</span>
                <span>{item.value.toLocaleString()} 万 · {item.rate}</span>
              </div>
              <div className="h-7 overflow-hidden rounded-lg bg-slate-100">
                <div
                  className="h-full rounded-lg bg-gradient-to-r from-blue-600 to-cyan-400"
                  style={{ width: `${Math.max(12, (item.value / funnelData[0].value) * 100)}%`, opacity: 1 - index * 0.08 }}
                />
              </div>
            </div>
          ))}
        </div>
      </ChartPanel>

      <ChartPanel icon={RadarIcon} title="经营健康度雷达图" subtitle="当前表现与行业基准对照">
        <ResponsiveContainer width="100%" height={260}>
          <RadarChart data={radarData}>
            <PolarGrid stroke="#dbeafe" />
            <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: "#475569" }} />
            <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10, fill: "#94a3b8" }} />
            <Radar name="当前" dataKey="current" stroke="#2563eb" fill="#2563eb" fillOpacity={0.24} />
            <Radar name="行业基准" dataKey="benchmark" stroke="#10b981" fill="#10b981" fillOpacity={0.16} />
            <Legend />
            <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} />
          </RadarChart>
        </ResponsiveContainer>
      </ChartPanel>

      <ChartPanel icon={Gauge} title="SKU 利润风险散点图" subtitle="毛利率、退款率与收入规模">
        <ResponsiveContainer width="100%" height={260}>
          <ScatterChart margin={{ top: 12, right: 12, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis type="number" dataKey="margin" name="毛利率" unit="%" tick={{ fontSize: 11, fill: "#64748b" }} />
            <YAxis type="number" dataKey="refund" name="退款率" unit="%" tick={{ fontSize: 11, fill: "#64748b" }} />
            <ZAxis type="number" dataKey="revenue" range={[80, 420]} name="收入" />
            <Tooltip cursor={{ strokeDasharray: "3 3" }} contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} />
            <Scatter name="SKU" data={skuScatter} fill="#2563eb" />
          </ScatterChart>
        </ResponsiveContainer>
      </ChartPanel>
    </section>

    <section className="grid grid-cols-1 gap-5 xl:grid-cols-[0.75fr_1.25fr]">
      <div className="report-card rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-950">
          <Layers className="h-4 w-4 text-blue-600" />
          渠道能力热力矩阵
        </div>
        <div className="grid gap-2" style={{ gridTemplateColumns: "80px repeat(6, minmax(0, 1fr))" }}>
          <div />
          {heatmapCols.map((col) => (
            <div key={col} className="text-center text-[11px] font-semibold text-slate-500">{col}</div>
          ))}
          {heatmapRows.map((row) => (
            <Fragment key={row.label}>
              <div className="flex items-center text-xs font-semibold text-slate-700">{row.label}</div>
              {row.values.map((value, index) => (
                <div
                  key={`${row.label}-${heatmapCols[index]}`}
                  className="flex h-11 items-center justify-center rounded-lg text-xs font-bold text-white"
                  style={{ background: `rgba(37, 99, 235, ${0.28 + value / 145})` }}
                >
                  {value}
                </div>
              ))}
            </Fragment>
          ))}
        </div>
      </div>

      <AnalysisPanel title="AI 综合策略" body={analysisBlocks[5].body} />
    </section>

    <DataTable title="渠道经营明细" subtitle="平台层面 GMV、订单、转化、ROI、利润和 AI 建议" badge="4 个渠道" columns={["渠道", "GMV", "订单", "转化率", "ROI", "利润", "AI 建议"]}>
      {channelTable.map((row) => (
        <tr key={row.channel} className="border-t border-slate-100 text-slate-700">
          <CellText strong>{row.channel}</CellText>
          <CellText>{row.gmv}</CellText>
          <CellText>{row.orders}</CellText>
          <CellText>{row.conversion}</CellText>
          <CellText className="text-blue-600">{row.roi}</CellText>
          <CellText className={row.profit.startsWith("-") ? "text-orange-600" : "text-emerald-600"}>{row.profit}</CellText>
          <CellText>{row.advice}</CellText>
        </tr>
      ))}
    </DataTable>

    <div className="rounded-2xl border border-blue-100 bg-blue-50/70 px-4 py-3 text-xs leading-relaxed text-slate-600">
      SKU 说明：以下为本周期收入贡献较高及风险较高的重点 SKU 样本，不代表全部商品；用于解释平台利润、售后损耗和高风险商品的主要来源。
    </div>

    <DataTable title="重点 SKU 明细与 AI 策略表" subtitle="核心 SKU 样本，综合收入、真实利润、退款率、库存天数和智能建议生成" badge="按真实利润排序" columns={["商品", "主渠道", "收入", "真实利润", "退款率", "库存", "AI 建议"]}>
      {rankedSkuTable.map((row) => (
        <tr key={row.sku} className="border-t border-slate-100 text-slate-700">
          <CellText strong>{row.sku}</CellText>
          <CellText>{row.channel}</CellText>
          <CellText>{row.revenue}</CellText>
          <CellText className={row.realProfit.startsWith("-") ? "text-orange-600" : "text-emerald-600"}>{row.realProfit}</CellText>
          <CellText className="text-amber-600">{row.refund}</CellText>
          <CellText>{row.stock}</CellText>
          <CellText>{row.ai}</CellText>
        </tr>
      ))}
    </DataTable>

    <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <DataTable title="广告投放明细" subtitle="预算、产出、ROI、点击成本和调优动作" badge="4 个计划" columns={["计划", "消耗", "产出", "ROI", "CPC", "建议动作"]}>
        {adTable.map((row) => (
          <tr key={row.campaign} className="border-t border-slate-100 text-slate-700">
            <CellText strong>{row.campaign}</CellText>
            <CellText>{row.spend}</CellText>
            <CellText>{row.revenue}</CellText>
            <CellText className="text-blue-600">{row.roi}</CellText>
            <CellText>{row.cpc}</CellText>
            <CellText>{row.action}</CellText>
          </tr>
        ))}
      </DataTable>

      <DataTable title="售后风险明细" subtitle="退款原因、金额、归属渠道、风险等级和处理动作" badge="4 类风险" columns={["问题", "次数", "金额", "渠道", "等级", "处理动作"]}>
        {serviceTable.map((row) => (
          <tr key={row.issue} className="border-t border-slate-100 text-slate-700">
            <CellText strong>{row.issue}</CellText>
            <CellText>{row.count.toLocaleString()}</CellText>
            <CellText>{row.amount}</CellText>
            <CellText>{row.channel}</CellText>
            <CellText className={row.level === "高" ? "text-red-600" : "text-amber-600"}>{row.level}</CellText>
            <CellText>{row.action}</CellText>
          </tr>
        ))}
      </DataTable>
    </section>

    <DataIntegrityNote />
  </div>
  );
};

const skuStatusClassName: Record<SkuProfitStatus, string> = {
  高利润: "border-emerald-200 bg-emerald-50 text-emerald-700",
  稳定盈利: "border-blue-200 bg-blue-50 text-blue-700",
  利润偏薄: "border-amber-200 bg-amber-50 text-amber-700",
  亏损预警: "border-orange-200 bg-orange-50 text-orange-700",
  严重亏损: "border-red-200 bg-red-50 text-red-700",
  高退款: "border-orange-200 bg-orange-50 text-orange-700",
  库存风险: "border-slate-200 bg-slate-50 text-slate-700",
};

const SkuProfitAnalysisSection = ({
  expanded,
  onToggleExpanded,
  platformFilter,
  statusFilter,
  sort,
  search,
  onPlatformFilterChange,
  onStatusFilterChange,
  onSortChange,
  onSearchChange,
  filteredItems,
  visibleItems,
  page,
  onLoadMore,
}: {
  expanded: boolean;
  onToggleExpanded: () => void;
  platformFilter: string;
  statusFilter: string;
  sort: string;
  search: string;
  onPlatformFilterChange: (value: string) => void;
  onStatusFilterChange: (value: string) => void;
  onSortChange: (value: string) => void;
  onSearchChange: (value: string) => void;
  filteredItems: SkuProfitItem[];
  visibleItems: SkuProfitItem[];
  page: number;
  onLoadMore: () => void;
}) => {
  const profitTop5 = [...skuProfitItems].sort((a, b) => b.realProfit - a.realProfit).slice(0, 5);
  const riskTop5 = [...skuProfitItems].sort((a, b) => a.realProfit - b.realProfit).slice(0, 5);

  return (
    <section className="report-card overflow-hidden rounded-[22px] border border-blue-100 bg-gradient-to-br from-white via-blue-50/70 to-white p-5 shadow-soft">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-lg font-bold tracking-tight text-slate-950">
            <Sparkles className="h-5 w-5 text-blue-600" />
            SKU 级利润分析
          </div>
          <div className="mt-1 text-sm text-slate-500">逐个 SKU 计算真实利润，识别加量机会与亏损风险</div>
        </div>
        <span className="rounded-full border border-blue-100 bg-white/80 px-3 py-1.5 text-xs font-bold text-blue-600 shadow-sm">AI 分析</span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {skuProfitSummary.map((item, index) => {
          const Icon = item.icon;
          const toneClass =
            item.tone === "success"
              ? "text-emerald-600 bg-emerald-50 border-emerald-100"
              : item.tone === "warning"
                ? "text-amber-600 bg-amber-50 border-amber-100"
                : item.tone === "risk"
                  ? "text-orange-600 bg-orange-50 border-orange-100"
                  : "text-blue-600 bg-blue-50 border-blue-100";
          return (
            <div key={item.label} className="report-card rounded-2xl border border-white/80 bg-white/78 p-4 shadow-soft backdrop-blur-xl" style={{ animationDelay: `${index * 70}ms` }}>
              <div className="flex items-center justify-between gap-3">
                <div className="text-xs font-semibold text-slate-500">{item.label}</div>
                <div className={`grid h-9 w-9 place-items-center rounded-xl border ${toneClass}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className={`mt-3 text-3xl font-bold tracking-tight ${item.tone === "risk" ? "text-orange-600" : "text-slate-950"}`}>{item.value}</div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-2">
        <SkuTopList title="利润贡献 TOP 5" subtitle="真正贡献真实利润的加量候选" items={profitTop5} type="profit" />
        <SkuTopList title="亏损风险 TOP 5" subtitle="优先止损、排查售后的风险 SKU" items={riskTop5} type="risk" />
      </div>

      <div className="report-card mt-5 rounded-2xl border border-blue-100 bg-gradient-to-br from-white to-blue-50/80 p-5 shadow-soft">
        <div className="flex items-start gap-4">
          <div className="ai-logo-pulse grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-500/25">
            <Bot className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="text-base font-bold text-slate-950">AI SKU 利润判断</div>
            <p className="mt-2 text-sm leading-7 text-slate-600">
              本周期利润主要由淘宝高客单复购 SKU 贡献，前 12 个 SKU 贡献了 80% 以上真实利润。亏损 SKU 集中在拼多多低价补贴款和抖音直播专供款，核心问题不是销量不足，而是低毛利叠加高退款、仅退款和售后综合损耗。建议优先加量高利润 SKU，同时冻结亏损补贴 SKU。
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 flex justify-center">
        <button
          type="button"
          className="rounded-2xl border border-white/60 bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-500 px-5 py-3 text-sm font-bold text-white shadow-[0_18px_44px_-24px_rgba(37,99,235,0.9)] transition hover:-translate-y-0.5 hover:shadow-[0_24px_54px_-24px_rgba(37,99,235,0.95)]"
          onClick={onToggleExpanded}
        >
          {expanded ? "收起 50 个 SKU 明细" : "展开查看 50 个 SKU 明细"}
        </button>
      </div>

      {expanded && (
        <div className="mt-5 animate-fade-in space-y-5">
          <SkuExpandedCharts items={filteredItems} />
          <SkuFilterBar
            platformFilter={platformFilter}
            statusFilter={statusFilter}
            sort={sort}
            search={search}
            onPlatformFilterChange={onPlatformFilterChange}
            onStatusFilterChange={onStatusFilterChange}
            onSortChange={onSortChange}
            onSearchChange={onSearchChange}
          />
          <SkuProfitMatrix items={visibleItems} totalCount={filteredItems.length} />
          {visibleItems.length < filteredItems.length && (
            <div className="flex justify-center">
              <button type="button" className="rounded-xl border border-blue-100 bg-white/80 px-4 py-2 text-xs font-bold text-blue-600 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200" onClick={onLoadMore}>
                查看更多 · 第 {page} 页 / 共 {Math.ceil(filteredItems.length / 20)} 页
              </button>
            </div>
          )}
          <SkuAiStrategy />
        </div>
      )}
    </section>
  );
};

const SkuTopList = ({ title, subtitle, items, type }: { title: string; subtitle: string; items: SkuProfitItem[]; type: "profit" | "risk" }) => (
  <div className="report-card rounded-2xl border border-slate-200 bg-white/82 p-5 shadow-soft backdrop-blur-xl">
    <div className="flex items-start justify-between gap-3">
      <div>
        <div className="text-sm font-bold text-slate-950">{title}</div>
        <div className="mt-1 text-xs text-slate-500">{subtitle}</div>
      </div>
      <span className={`rounded-md px-2.5 py-1 text-[11px] font-bold ${type === "profit" ? "bg-emerald-50 text-emerald-700" : "bg-orange-50 text-orange-700"}`}>
        TOP 5
      </span>
    </div>
    <div className="mt-4 space-y-3">
      {items.map((item, index) => (
        <div key={item.sku} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3 transition hover:-translate-y-0.5 hover:bg-white hover:shadow-sm" style={{ animationDelay: `${index * 80}ms` }}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className={`grid h-6 w-6 place-items-center rounded-lg text-[11px] font-bold text-white ${type === "profit" ? "bg-emerald-500" : "bg-orange-500"}`}>{index + 1}</span>
                <div className="font-bold text-slate-950">{item.sku}</div>
              </div>
              <div className="mt-1 text-xs text-slate-500">主平台：{item.platform} · {item.category}</div>
            </div>
            <span className={`rounded-full border px-2 py-1 text-[10px] font-bold ${skuStatusClassName[item.status]}`}>{item.advice}</span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
            <MetricBlock label="GMV" value={formatWanCurrency(item.gmv)} className="text-blue-600" />
            <MetricBlock label="真实利润" value={formatWanCurrency(item.realProfit)} className={item.realProfit < 0 ? "text-orange-600" : "text-emerald-600"} />
            <MetricBlock label="利润率" value={`${item.profitRate}%`} className={item.profitRate < 0 ? "text-orange-600" : "text-slate-700"} />
            <MetricBlock label={type === "profit" ? "ROI / 库存" : "退款 / 仅退款"} value={type === "profit" ? `${item.roi.toFixed(1)} · ${item.stockDays}天` : `${item.refundRate}% · ${item.onlyRefundRate}%`} className={type === "profit" ? "text-blue-600" : "text-orange-600"} />
          </div>
          {type === "risk" && (
            <div className="mt-2 rounded-xl border border-orange-100 bg-orange-50/70 px-3 py-2 text-xs text-orange-700">
              售后损耗率 {item.afterSalesLossRate}% · 吃掉毛利 {item.afterSalesGrossErosion}%
            </div>
          )}
        </div>
      ))}
    </div>
  </div>
);

const SkuExpandedCharts = ({ items }: { items: SkuProfitItem[] }) => {
  const profitDistribution = [...skuProfitItems].sort((a, b) => b.realProfit - a.realProfit).map((item, index) => ({ ...item, rank: index + 1, shortName: item.sku.length > 8 ? `${item.sku.slice(0, 8)}…` : item.sku }));
  const afterSalesTop10 = [...skuProfitItems].sort((a, b) => b.afterSalesGrossErosion - a.afterSalesGrossErosion).slice(0, 10);

  return (
    <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
      <ChartPanel icon={BarChart3} title="SKU 利润分布图" subtitle="正利润蓝绿，负利润橙色，显示利润集中与尾部亏损">
        <ResponsiveContainer width="100%" height={270}>
          <BarChart data={profitDistribution} margin={{ top: 12, right: 6, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey="rank" tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} formatter={(value: number) => `${value} 万`} labelFormatter={(rank) => profitDistribution[Number(rank) - 1]?.sku ?? `SKU ${rank}`} />
            <Bar dataKey="realProfit" name="真实利润" radius={[5, 5, 0, 0]}>
              {profitDistribution.map((item) => <Cell key={item.sku} fill={item.realProfit < 0 ? "#f97316" : "#10b981"} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartPanel>

      <ChartPanel icon={Gauge} title="利润率 × 退款率四象限图" subtitle="气泡大小为 GMV，定位加量区与止损区">
        <ResponsiveContainer width="100%" height={270}>
          <ScatterChart margin={{ top: 12, right: 12, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis type="number" dataKey="profitRate" name="利润率" unit="%" tick={{ fontSize: 10, fill: "#64748b" }} />
            <YAxis type="number" dataKey="refundRate" name="退款率" unit="%" tick={{ fontSize: 10, fill: "#64748b" }} />
            <ZAxis type="number" dataKey="gmv" range={[70, 420]} />
            <Tooltip cursor={{ strokeDasharray: "3 3" }} contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} formatter={(value: number, name) => [name === "gmv" ? `${value} 万` : `${value}%`, name]} />
            <Scatter name="SKU" data={items.slice(0, 50)}>
              {items.slice(0, 50).map((item) => <Cell key={item.sku} fill={item.realProfit < 0 ? "#f97316" : item.profitRate >= 15 ? "#10b981" : "#2563eb"} />)}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </ChartPanel>

      <ChartPanel icon={ArrowDownRight} title="售后吃掉毛利排行榜" subtitle="TOP 10 售后侵蚀，拼多多和抖音风险 SKU 靠前">
        <ResponsiveContainer width="100%" height={270}>
          <BarChart data={afterSalesTop10} layout="vertical" margin={{ top: 8, right: 8, left: 28, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="sku" width={118} tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} formatter={(value: number) => `${value}%`} />
            <Bar dataKey="afterSalesGrossErosion" name="售后吃掉毛利" fill="#f97316" radius={[0, 6, 6, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartPanel>
    </section>
  );
};

const SkuFilterBar = ({
  platformFilter,
  statusFilter,
  sort,
  search,
  onPlatformFilterChange,
  onStatusFilterChange,
  onSortChange,
  onSearchChange,
}: {
  platformFilter: string;
  statusFilter: string;
  sort: string;
  search: string;
  onPlatformFilterChange: (value: string) => void;
  onStatusFilterChange: (value: string) => void;
  onSortChange: (value: string) => void;
  onSearchChange: (value: string) => void;
}) => (
  <div className="report-card rounded-2xl border border-slate-200 bg-white/82 p-4 shadow-soft">
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[0.8fr_0.9fr_1.1fr_1.2fr]">
      <ReportSelect label="平台筛选" value={platformFilter} options={["全部", "淘宝", "京东", "抖音", "拼多多"]} onChange={onPlatformFilterChange} />
      <ReportSelect label="状态筛选" value={statusFilter} options={["全部", "高利润", "利润偏薄", "亏损预警", "高退款", "库存风险"]} onChange={onStatusFilterChange} />
      <ReportSelect label="排序方式" value={sort} options={["真实利润从高到低", "真实利润从低到高", "利润率从高到低", "退款率从高到低", "售后损耗率从高到低", "库存天数从高到低"]} onChange={onSortChange} />
      <label className="text-xs font-semibold text-slate-500">
        搜索 SKU
        <input value={search} onChange={(event) => onSearchChange(event.currentTarget.value)} placeholder="输入 SKU 名称或品类" className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100" />
      </label>
    </div>
  </div>
);

const ReportSelect = ({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) => (
  <label className="text-xs font-semibold text-slate-500">
    {label}
    <select value={value} onChange={(event) => onChange(event.currentTarget.value)} className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100">
      {options.map((option) => <option key={option}>{option}</option>)}
    </select>
  </label>
);

const SkuProfitMatrix = ({ items, totalCount }: { items: SkuProfitItem[]; totalCount: number }) => (
  <div className="report-card rounded-2xl border border-slate-200 bg-white/86 p-5 shadow-soft">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <div className="text-sm font-bold text-slate-950">50 个 SKU 利润明细</div>
        <div className="mt-1 text-xs text-slate-500">按真实利润、利润率、退款风险、库存风险与 AI 建议综合排序</div>
      </div>
      <span className="rounded-md bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-600">当前显示 {items.length} / {totalCount}</span>
    </div>
    <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full min-w-[1720px] border-collapse text-left text-xs">
        <thead className="bg-slate-50 font-bold text-slate-500">
          <tr>
            {["SKU 名称", "主平台", "品类", "GMV", "商品成本", "广告投放", "平台服务", "履约物流", "售后综合损耗", "真实利润", "利润率", "退款率", "仅退款率", "售后吃掉毛利", "ROI", "库存天数", "状态", "AI 建议"].map((column) => (
              <th key={column} className="px-3 py-3">{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.sku} className="border-t border-slate-100 text-slate-700 transition hover:bg-blue-50/45">
              <CellText strong>{item.sku}</CellText>
              <CellText>{item.platform}</CellText>
              <CellText>{item.category}</CellText>
              <CellText className="font-bold text-blue-600">{formatWanCurrency(item.gmv)}</CellText>
              <CellText>{formatWanCurrency(item.productCost)}</CellText>
              <CellText>{formatWanCurrency(item.adCost)}</CellText>
              <CellText>{formatWanCurrency(item.platformFee)}</CellText>
              <CellText>{formatWanCurrency(item.fulfillment)}</CellText>
              <CellText className={item.afterSalesLossRate >= 15 ? "font-bold text-orange-600" : ""}>{formatWanCurrency(item.afterSalesLoss)}</CellText>
              <CellText className={`font-bold ${item.realProfit < 0 ? "text-orange-600" : "text-emerald-600"}`}>{formatWanCurrency(item.realProfit)}</CellText>
              <CellText className={`font-bold ${item.profitRate < 0 ? "text-orange-600" : item.profitRate >= 15 ? "text-emerald-600" : "text-blue-600"}`}>{item.profitRate}%</CellText>
              <CellText className={item.refundRate >= 15 ? "font-bold text-orange-600" : ""}>{item.refundRate}%</CellText>
              <CellText className={item.onlyRefundRate >= 6 ? "font-bold text-orange-600" : ""}>{item.onlyRefundRate}%</CellText>
              <CellText className={item.afterSalesGrossErosion >= 25 ? "font-bold text-orange-600" : ""}>{item.afterSalesGrossErosion}%</CellText>
              <CellText className="font-bold text-blue-600">{item.roi.toFixed(1)}</CellText>
              <CellText className={item.stockDays >= 45 ? "font-bold text-slate-700" : ""}>{item.stockDays} 天</CellText>
              <CellText><span className={`rounded-full border px-2 py-1 text-[10px] font-bold ${skuStatusClassName[item.status]}`}>{item.status}</span></CellText>
              <CellText>{item.advice}</CellText>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const SkuAiStrategy = () => {
  const groups = [
    { title: "加量清单", tone: "success", items: ["智能手表 S9：真实利润 22.8 万，退款率 2.6%，库存 21 天，建议增加会员复购曝光。", "人体工学键盘：利润率 20.2%，库存 16 天，适合扩展键鼠套装。", "会员复购充电套装：利润率 18.2%，建议加入复购池。", "智能体脂秤 Pro：利润率 21.0%，可加量健康家电人群包。"] },
    { title: "控投清单", tone: "warning", items: ["直播专供耳机青春版：ROI 3.4 且真实利润 -1.3 万，暂停低 ROI 场次。", "抖音运动耳机 Lite：利润率 1.2%，限制素材放量。", "抖音直播补光灯：退款率 12.4%，先优化详情页再投。", "京东大容量移动电源：履约重，复核仓配成本。"] },
    { title: "售后排查清单", tone: "risk", items: ["高速氮化镓充电器：GMV 81.2 万，但真实利润 -3.7 万，退款率 24.6%，立即复核规格图与售后承诺。", "低价数据线套装：仅退款率 13.6%，停止补贴并重写规格说明。", "直播专供耳机青春版：复核主播承诺与实际权益。", "拼多多入门摄像头：安装门槛导致仅退款集中。"] },
    { title: "止损清单", tone: "risk", items: ["拼多多手机壳盲盒：退款率 31.8%，建议下架。", "拼多多清仓蓝牙音箱：售后吃掉毛利 45.4%，停止清仓投放。", "拼多多旧款路由器：库存 91 天，清库存止损。", "抖音清仓耳机尾货：真实利润率 -16.0%，冻结投放。"] },
  ];

  return (
    <div className="report-card rounded-2xl border border-blue-100 bg-gradient-to-br from-white via-blue-50/80 to-cyan-50/60 p-5 shadow-soft">
      <div className="flex items-center gap-2 text-base font-bold text-slate-950">
        <Bot className="h-5 w-5 text-blue-600" />
        AI SKU 策略建议
      </div>
      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-4">
        {groups.map((group) => (
          <div key={group.title} className="rounded-2xl border border-white/80 bg-white/78 p-4 shadow-sm">
            <div className={`text-sm font-bold ${group.tone === "success" ? "text-emerald-700" : group.tone === "warning" ? "text-amber-700" : "text-orange-700"}`}>{group.title}</div>
            <div className="mt-3 space-y-2">
              {group.items.map((item) => (
                <div key={item} className="rounded-xl bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-600">{item}</div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const statusClassName: Record<string, string> = {
  healthy: "border-emerald-200 bg-emerald-50 text-emerald-700",
  stable: "border-blue-200 bg-blue-50 text-blue-700",
  thin: "border-amber-200 bg-amber-50 text-amber-700",
  risk: "border-orange-200 bg-orange-50 text-orange-700",
};

const demoPlatformIds: Record<string, string> = {
  淘宝: "taobao",
  京东: "jd",
  抖音: "douyin",
  拼多多: "pdd",
};

const PlatformComparisonSection = () => (
  <section data-demo-section="platform-comparison" className="report-card overflow-hidden rounded-[22px] border border-blue-100 bg-gradient-to-br from-white via-blue-50/70 to-white p-5 shadow-soft">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <div className="flex items-center gap-2 text-lg font-bold tracking-tight text-slate-950">
          <BarChart3 className="h-5 w-5 text-blue-600" />
          平台对比分析
        </div>
        <div className="mt-1 text-sm text-slate-500">一屏看清各平台 GMV、成本、真实利润率、仅退款与售后综合损耗</div>
      </div>
      <span className="rounded-full border border-blue-100 bg-white/80 px-3 py-1.5 text-xs font-bold text-blue-600 shadow-sm">AI 分析</span>
    </div>

    <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {platformComparisonData.map((platform, index) => (
        <PlatformOverviewCard key={platform.platform} platform={platform} index={index} />
      ))}
    </div>

    <div className="mt-5">
      <PlatformMatrix />
    </div>

    <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[0.96fr_1.04fr]">
      <PlatformRateChart />
      <PlatformCostStructureChart />
    </div>

    <AfterSalesRiskComparison />

    <PlatformAiConclusionCard />
  </section>
);

const PlatformOverviewCard = ({
  platform,
  index,
}: {
  platform: (typeof platformComparisonData)[number];
  index: number;
}) => {
  const isRisk = platform.realProfit < 0 || platform.refundRate >= 5;

  return (
    <div
      data-demo-card={demoPlatformIds[platform.platform]}
      data-demo-card-focus="local"
      className={`report-card group rounded-2xl border bg-white/78 p-4 shadow-soft backdrop-blur-xl transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-[0_24px_62px_-38px_rgba(37,99,235,0.58)] ${
        isRisk ? "border-orange-200/80" : "border-white/80"
      }`}
      style={{ animationDelay: `${index * 90}ms` }}
    >
      <div className="flex items-start justify-between gap-3">
        <PlatformIdentity platform={platform.platform} />
        <span className={`rounded-full border px-2 py-1 text-[10px] font-bold ${statusClassName[platform.statusTone]}`}>
          {platform.status}
        </span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <MetricBlock label="平台 GMV" value={formatWanCurrency(platform.revenue)} className="text-blue-600" demoMetric="gmv" demoTone="positive" />
        <MetricBlock label="商品成本" value={formatWanCurrency(platform.costs.product)} className="text-slate-700" demoId={`${platform.platform}-商品成本`} />
        <MetricBlock label="广告投放" value={formatWanCurrency(platform.costs.ad)} className="text-cyan-600" demoId={`${platform.platform}-广告投放`} />
        <MetricBlock label="平台服务" value={formatWanCurrency(platform.costs.service)} className="text-violet-600" demoId={`${platform.platform}-平台服务`} />
        <MetricBlock label="履约物流" value={formatWanCurrency(platform.costs.fulfillment)} className="text-slate-700" demoId={`${platform.platform}-履约物流`} />
        <MetricBlock label="售后损耗" value={formatWanCurrency(platform.costs.refund)} className={platform.afterSalesLossRate >= 12 ? "text-orange-600" : "text-slate-700"} demoMetric="after-sale-loss" demoTone={platform.afterSalesLossRate >= 12 ? "risk" : undefined} />
        <MetricBlock label="真实利润" value={formatWanCurrency(platform.realProfit)} className={platform.realProfit < 0 ? "text-orange-600" : "text-emerald-600"} demoMetric="profit" demoTone={platform.realProfit < 0 ? "risk" : "positive"} />
        <MetricBlock label="退款率" value={`${platform.refundRate}%`} className={platform.refundRate >= 12 ? "text-orange-600" : "text-slate-700"} demoMetric="return-rate" demoTone={platform.refundRate >= 12 ? "risk" : undefined} />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <MetricPill label="利润率" value={`${platform.profitRate}%`} tone={platform.profitRate < 0 ? "risk" : platform.profitRate >= 15 ? "success" : "blue"} demoMetric="profit-rate" demoTone={platform.profitRate < 0 ? "risk" : "positive"} />
        <MetricPill label="仅退款率" value={`${platform.onlyRefundRate}%`} tone={platform.onlyRefundRate >= 5 ? "risk" : "blue"} demoId={`${platform.platform}-仅退款率`} demoTone={platform.onlyRefundRate >= 5 ? "risk" : undefined} />
        <MetricPill label="售后损耗率" value={`${platform.afterSalesLossRate}%`} tone={platform.afterSalesLossRate >= 12 ? "risk" : "blue"} demoMetric="after-sale-loss" demoTone={platform.afterSalesLossRate >= 12 ? "risk" : undefined} />
        <MetricPill label="吃掉毛利" value={`${platform.afterSalesGrossErosion}%`} tone={platform.afterSalesGrossErosion >= 20 ? "risk" : "blue"} demoId={`${platform.platform}-吃掉毛利`} demoTone={platform.afterSalesGrossErosion >= 20 ? "risk" : undefined} />
        <MetricPill label="ROI" value={platform.roi.toFixed(1)} tone={platform.roi >= 4 ? "success" : platform.roi < 3 ? "risk" : "blue"} demoMetric="roi" demoTone={platform.roi >= 4 ? "positive" : platform.roi < 3 ? "risk" : undefined} />
        <MetricPill label={platform.highlight} value="" tone={isRisk ? "risk" : "blue"} />
      </div>
    </div>
  );
};

const PlatformMatrix = () => (
  <div className="report-card rounded-2xl border border-slate-200 bg-white/82 p-5 shadow-soft backdrop-blur-xl">
    <div className="flex items-start justify-between gap-4">
      <div>
        <div className="text-sm font-bold text-slate-950">平台详细指标对比</div>
        <div className="mt-1 text-xs text-slate-500">按利润质量优先展示，拆开退款率、仅退款率和售后综合损耗</div>
      </div>
      <span className="rounded-md bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-600">利润率排序</span>
    </div>
    <div className="mt-4 overflow-x-auto">
      <div className="min-w-[1160px]">
        <div className="grid grid-cols-[1.2fr_0.9fr_0.8fr_0.8fr_0.85fr_0.85fr_0.85fr_0.85fr_0.7fr_0.8fr_1.15fr] rounded-xl bg-slate-50 px-3 py-3 text-[11px] font-bold text-slate-500">
          {["平台", "平台 GMV", "真实利润", "利润率", "退款率", "仅退款率", "售后损耗率", "吃掉毛利", "ROI", "客单价", "状态判断"].map((item) => (
            <div key={item}>{item}</div>
          ))}
        </div>
        <div className="divide-y divide-slate-100">
          {platformComparisonData.map((row) => (
            <div key={row.platform} className="grid grid-cols-[1.2fr_0.9fr_0.8fr_0.8fr_0.85fr_0.85fr_0.85fr_0.85fr_0.7fr_0.8fr_1.15fr] items-center px-3 py-3 text-xs text-slate-700">
              <PlatformIdentity platform={row.platform} compact />
              <div className="font-bold text-blue-600">{formatWanCurrency(row.revenue)}</div>
              <div className={`font-bold ${row.realProfit < 0 ? "text-orange-600" : "text-emerald-600"}`}>{formatWanCurrency(row.realProfit)}</div>
              <div className={`font-bold ${row.profitRate < 0 ? "text-orange-600" : row.profitRate >= 15 ? "text-emerald-600" : "text-blue-600"}`}>{row.profitRate}%</div>
              <div className={row.refundRate >= 12 ? "font-bold text-orange-600" : "font-semibold text-slate-700"}>{row.refundRate}%</div>
              <div className={row.onlyRefundRate >= 5 ? "font-bold text-orange-600" : "font-semibold text-slate-700"}>{row.onlyRefundRate}%</div>
              <div className={row.afterSalesLossRate >= 12 ? "font-bold text-orange-600" : "font-semibold text-slate-700"}>{row.afterSalesLossRate}%</div>
              <div className={row.afterSalesGrossErosion >= 20 ? "font-bold text-orange-600" : "font-semibold text-slate-700"}>{row.afterSalesGrossErosion}%</div>
              <div className="font-bold text-blue-600">{row.roi.toFixed(1)}</div>
              <div>¥{row.avgOrder}</div>
              <div>
                <span className={`rounded-full border px-2 py-1 text-[10px] font-bold ${statusClassName[row.statusTone]}`}>{row.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
    <div className="mt-5 rounded-2xl bg-gradient-to-br from-blue-50/70 via-white/55 to-sky-50/50 p-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm font-bold text-slate-950">
            <BarChart3 className="h-4 w-4 text-blue-600" />
            平台 GMV、成本与真实利润对比
          </div>
          <div className="mt-1 text-xs text-slate-500">单位：万元，拼多多真实利润为负值向下显示</div>
        </div>
        <span className="rounded-md bg-blue-50 px-2 py-1 text-[11px] font-bold text-blue-600">AI 分析</span>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[1fr_260px]">
        <div className="min-h-[288px]">
          <PlatformRevenueCostProfitChart />
        </div>
        <div className="flex flex-col justify-between gap-3 rounded-2xl bg-white/62 p-4 text-xs leading-relaxed text-slate-600 shadow-sm">
          <div>
            <div className="text-sm font-bold text-slate-950">图表判断</div>
            <div className="mt-2">
              淘宝 GMV 与真实利润匹配度最好，抖音虽然 GMV 不低但利润柱明显偏薄，拼多多真实利润已经跌到 0 轴下方。
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <MetricBlock label="最高利润率" value="淘宝 20.6%" className="text-emerald-600" />
            <MetricBlock label="亏损平台" value="拼多多 -¥110" className="text-orange-600" />
          </div>
        </div>
      </div>
    </div>
  </div>
);

const PlatformRevenueCostProfitChart = () => (
  <>
    <ResponsiveContainer width="100%" height={288}>
      <BarChart data={platformComparisonData} margin={{ top: 14, right: 12, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
        <XAxis dataKey="platform" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} formatter={(value: number) => `${value} 万`} />
        <Legend />
        <Bar name="平台 GMV" dataKey="revenue" fill="#2563eb" radius={[6, 6, 0, 0]} />
        <Bar name="成本" dataKey="cost" fill="#64748b" radius={[6, 6, 0, 0]} />
        <Bar name="真实利润" dataKey="realProfit" radius={[6, 6, 0, 0]}>
          {platformComparisonData.map((entry) => (
            <Cell key={entry.platform} fill={entry.realProfit < 0 ? "#f97316" : "#10b981"} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
    <div className="mt-3 rounded-xl border border-blue-100 bg-blue-50/70 px-3 py-2 text-xs leading-relaxed text-slate-600">
      抖音 ROI 高但真实利润偏薄，淘宝利润柱最稳，拼多多已经出现负利润，需要优先排查仅退款和售后综合损耗。
    </div>
  </>
);

const PlatformRateChart = () => (
  <ChartPanel icon={Gauge} title="平台真实利润率与退款率对比" subtitle="柱状图为真实利润率，折线为退款率">
    <ResponsiveContainer width="100%" height={300}>
      <ComposedChart data={platformComparisonData} margin={{ top: 14, right: 10, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
        <XAxis dataKey="platform" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
        <YAxis yAxisId="left" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
        <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} formatter={(value: number) => `${value}%`} />
        <Legend />
        <Bar yAxisId="left" name="真实利润率" dataKey="profitRate" radius={[6, 6, 0, 0]}>
          {platformComparisonData.map((entry) => (
            <Cell key={entry.platform} fill={entry.profitRate < 0 ? "#f97316" : "#2563eb"} />
          ))}
        </Bar>
        <Line yAxisId="right" name="退款率" type="monotone" dataKey="refundRate" stroke="#f59e0b" strokeWidth={2.6} dot={{ r: 4, fill: "#f59e0b" }} activeDot={{ r: 5 }} />
      </ComposedChart>
    </ResponsiveContainer>
    <div className="mt-3 rounded-xl border border-orange-100 bg-orange-50/70 px-3 py-2 text-xs font-semibold leading-relaxed text-orange-700">
      平台真实利润率与退款率存在明显分化，拼多多需优先处理仅退款和低价 SKU 售后问题。
    </div>
  </ChartPanel>
);

const PlatformCostStructureChart = () => (
  <ChartPanel icon={Layers} title="各平台成本结构拆解" subtitle="横向堆叠展示商品、投放、服务、履约和售后综合损耗">
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={platformCostStructureData} layout="vertical" margin={{ top: 14, right: 16, left: 6, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
        <XAxis type="number" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
        <YAxis type="category" dataKey="platform" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} width={62} />
        <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} formatter={(value: number) => `${value} 万`} />
        <Legend />
        <Bar dataKey="商品成本" stackId="cost" fill="#2563eb" radius={[6, 0, 0, 6]} />
        <Bar dataKey="广告投放" stackId="cost" fill="#06b6d4" />
        <Bar dataKey="平台服务" stackId="cost" fill="#8b5cf6" />
        <Bar dataKey="履约物流" stackId="cost" fill="#94a3b8" />
        <Bar dataKey="售后综合损耗" stackId="cost" fill="#f97316" radius={[0, 6, 6, 0]} />
      </BarChart>
    </ResponsiveContainer>
  </ChartPanel>
);

const AfterSalesRiskComparison = () => (
  <div className="report-card mt-5 rounded-2xl border border-orange-100 bg-white/86 p-5 shadow-soft backdrop-blur-xl">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <div className="flex items-center gap-2 text-sm font-bold text-slate-950">
          <ArrowDownRight className="h-4 w-4 text-orange-600" />
          售后风险对比
        </div>
        <div className="mt-1 text-xs text-slate-500">拆开退款率、仅退款率、售后综合损耗率和售后吃掉毛利占比</div>
      </div>
      <span className="rounded-md bg-orange-50 px-2.5 py-1 text-[11px] font-bold text-orange-700">售后口径独立核算</span>
    </div>

    <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
      {platformComparisonData.map((platform) => {
        const isHighRisk = platform.platform === "拼多多";
        return (
          <div key={platform.platform} className={`rounded-2xl border p-4 ${isHighRisk ? "border-orange-200 bg-orange-50/70" : "border-slate-200 bg-slate-50/70"}`}>
            <div className="flex items-center justify-between gap-3">
              <PlatformIdentity platform={platform.platform} compact />
              <span className={`rounded-full px-2 py-1 text-[10px] font-bold ${isHighRisk ? "bg-orange-100 text-orange-700" : "bg-blue-50 text-blue-700"}`}>
                {isHighRisk ? "高风险" : platform.platform === "抖音" ? "需控售后" : "可控"}
              </span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <MetricBlock label="退款率" value={`${platform.refundRate}%`} className={platform.refundRate >= 12 ? "text-orange-600" : "text-slate-700"} />
              <MetricBlock label="仅退款率" value={`${platform.onlyRefundRate}%`} className={platform.onlyRefundRate >= 5 ? "text-orange-600" : "text-slate-700"} />
              <MetricBlock label="售后损耗率" value={`${platform.afterSalesLossRate}%`} className={platform.afterSalesLossRate >= 12 ? "text-orange-600" : "text-slate-700"} />
              <MetricBlock label="吃掉毛利" value={`${platform.afterSalesGrossErosion}%`} className={platform.afterSalesGrossErosion >= 20 ? "text-orange-600" : "text-slate-700"} />
            </div>
            {isHighRisk && (
              <div className="mt-3 rounded-xl border border-orange-200 bg-white/72 px-3 py-2 text-xs font-semibold leading-relaxed text-orange-700">
                22.4% 退款率 + 9.8% 仅退款率，售后已吃掉约 34.6% 毛利。
              </div>
            )}
          </div>
        );
      })}
    </div>
  </div>
);

const PlatformAiConclusionCard = () => (
  <div data-demo-section="platform-conclusion" className="report-card mt-5 rounded-2xl border border-blue-100 bg-gradient-to-br from-white via-blue-50/80 to-cyan-50/60 p-5 shadow-soft">
    <div className="flex items-start gap-4">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-500/25">
        <Bot className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-base font-bold text-slate-950">AI 平台经营结论</div>
        <div className="mt-4 grid gap-2">
          {platformAiConclusions.map((item, index) => (
            <div key={item} className="flex gap-3 rounded-xl border border-white/80 bg-white/78 px-3 py-2.5 text-sm leading-6 text-slate-600 shadow-sm" style={{ animationDelay: `${index * 80}ms` }}>
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[11px] font-bold text-blue-700">{index + 1}</span>
              <span>{renderHighlightedConclusion(item)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

const PlatformIdentity = ({ platform, compact = false }: { platform: string; compact?: boolean }) => {
  const logo = platformLogos[platform];

  return (
    <div className="flex min-w-0 items-center gap-2">
      <div className={`${compact ? "h-8 w-8 rounded-xl" : "h-10 w-10 rounded-2xl"} grid shrink-0 place-items-center border border-blue-100 bg-white shadow-sm`}>
        {logo ? <img src={logo} alt={`${platform} logo`} className={`${compact ? "h-6 w-6" : "h-7 w-7"} object-contain`} /> : <Layers className="h-4 w-4 text-blue-600" />}
      </div>
      <div className="min-w-0">
        <div className={`${compact ? "text-xs" : "text-sm"} truncate font-bold text-slate-950`}>{platform}</div>
        {!compact && <div className="mt-0.5 text-[11px] text-slate-500">平台经营口径</div>}
      </div>
    </div>
  );
};

const MetricBlock = ({ label, value, className = "", demoId, demoMetric, demoTone }: { label: string; value: string; className?: string; demoId?: string; demoMetric?: string; demoTone?: "positive" | "risk" }) => (
  <div data-demo-metric={demoMetric ?? demoId} data-demo-tone={demoTone} className="rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2">
    <div className="text-[10px] font-medium text-slate-500">{label}</div>
    <div className={`mt-1 text-lg font-bold tracking-tight ${className}`}>{value}</div>
  </div>
);

const MetricPill = ({ label, value, tone, demoId, demoMetric, demoTone }: { label: string; value: string; tone: "success" | "blue" | "risk"; demoId?: string; demoMetric?: string; demoTone?: "positive" | "risk" }) => {
  const toneClassName = tone === "success" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : tone === "risk" ? "bg-orange-50 text-orange-700 border-orange-200" : "bg-blue-50 text-blue-700 border-blue-200";

  return (
    <span data-demo-metric={demoMetric ?? demoId} data-demo-tone={demoTone} className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[11px] font-bold ${toneClassName}`}>
      {label}
      {value && <strong>{value}</strong>}
    </span>
  );
};

const DataIntegrityNote = () => (
  <section className="report-card rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
    <div className="flex items-center gap-2 text-sm font-bold text-slate-950">
      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
      数据口径与一致性校验
    </div>
    <div className="mt-3 grid grid-cols-1 gap-3 text-xs leading-relaxed text-slate-600 md:grid-cols-2 xl:grid-cols-4">
      <div className="rounded-xl bg-slate-50 px-3 py-2">
        四大平台 GMV 合计 {reportDataCheck.platformGmv.toLocaleString()} 万，另有其他渠道/四舍五入调整 {reportDataCheck.gmvAdjustment} 万，对应顶部近 7 日 GMV 793.7 万。
      </div>
      <div className="rounded-xl bg-slate-50 px-3 py-2">
        四大平台真实利润合计 {reportDataCheck.platformRealProfit.toLocaleString()} 万，扣除税费及其他调整 {Math.abs(reportDataCheck.profitAdjustment)} 万，对应顶部真实利润 89.2 万。
      </div>
      <div className="rounded-xl bg-slate-50 px-3 py-2">
        广告消耗合计 {reportDataCheck.platformAdSpend.toLocaleString()} 万，广告产出 {reportDataCheck.adOutput.toLocaleString()} 万，整体广告 ROI {totalAdRoi.toFixed(2)}。
      </div>
      <div className="rounded-xl bg-slate-50 px-3 py-2">
        退款率为订单口径，仅退款率单独展示；售后综合损耗率为金额口径，包含退款、退货残值折损、二次物流、运费险和售后赔付。
      </div>
    </div>
  </section>
);

const ChartPanel = ({
  icon: Icon,
  title,
  subtitle,
  children,
}: {
  icon: typeof BarChart3;
  title: string;
  subtitle: string;
  children: ReactNode;
}) => (
  <div className="report-card rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
    <div className="mb-4 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <div className="text-sm font-semibold text-slate-950">{title}</div>
          <div className="text-xs text-slate-500">{subtitle}</div>
        </div>
      </div>
      <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-500">AI 分析</span>
    </div>
    {children}
  </div>
);

const AnalysisPanel = ({ title, body, compact = false }: { title: string; body: string; compact?: boolean }) => (
  <div className={`report-card rounded-2xl border border-blue-100 bg-gradient-to-br from-white to-blue-50/80 p-5 shadow-soft ${compact ? "min-h-[132px]" : ""}`}>
    <div className="flex items-center gap-2 text-sm font-semibold text-slate-950">
      <Sparkles className="h-4 w-4 text-blue-600" />
      {title}
    </div>
    <p className="mt-3 text-sm leading-7 text-slate-600">{body}</p>
  </div>
);

const DataTable = ({
  title,
  subtitle,
  badge,
  columns,
  children,
}: {
  title: string;
  subtitle: string;
  badge: string;
  columns: string[];
  children: ReactNode;
}) => (
  <section className="report-card rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
    <div className="flex items-center justify-between gap-4">
      <div>
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-950">
          <Table2 className="h-4 w-4 text-blue-600" />
          {title}
        </div>
        <div className="mt-1 text-xs text-slate-500">{subtitle}</div>
      </div>
      <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-600">{badge}</span>
    </div>
    <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full min-w-[900px] border-collapse text-left text-sm">
        <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
          <tr>
            {columns.map((column) => (
              <th key={column} className="px-4 py-3">{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  </section>
);

const CellText = ({ children, className = "", strong = false }: { children: ReactNode; className?: string; strong?: boolean }) => (
  <td className={`px-4 py-3 ${strong ? "font-semibold text-slate-950" : ""} ${className}`}>{children}</td>
);

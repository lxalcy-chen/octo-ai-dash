export type DashboardMode = "normal" | "risk";

export type InsightTagType = "success" | "warning" | "primary" | "danger";
export type RoiStatus = "healthy" | "watch" | "warning" | "danger";
export type RefundIssueType =
  | "abnormal_concentration"
  | "refund_spike"
  | "dispute_high"
  | "high_refund_rate"
  | "logistics_damage"
  | "quality_complaint";
export type RefundSeverity = "low" | "medium" | "high" | "critical";

export type RoiPlatform = {
  platform: string;
  sales: number;
  adSpend: number;
  roi: number;
  warningValue: number;
  adSpendRatio: number;
  status: RoiStatus;
  statusText: string;
  aiAdvice: string;
};

export type RefundWarningItem = {
  sku: string;
  platform: string;
  store: string;
  sales: number;
  orderCount: number;
  refundOrders: number;
  refundAmount: number;
  refundRate: number;
  issueType: RefundIssueType;
  issueText: string;
  severity: RefundSeverity;
  reason: string;
  aiAdvice: string;
};

export type ProfitRankingItem = {
  sku: string;
  platform: string;
  store: string;
  sales: number;
  orderCount: number;
  refundRate: number;
  adSpendRatio: number;
  netMargin: number;
  netProfit: number;
  status: string;
  aiAdvice: string;
};

export type ProfitFunnelItem = {
  key: string;
  label: string;
  type: "start" | "deduction" | "profit" | "loss";
  amount: number;
  remaining: number;
  description: string;
};

export type DashboardPreset = {
  mode: DashboardMode;
  label: string;
  subtitle: string;
  aiInsightTitle: string;
  aiInsightDesc: string;
  aiInsightTags: { label: string; value: string; type: InsightTagType }[];
  metrics: {
    grossSales: number;
    orderCount: number;
    avgOrderValue: number;
    fulfilledSales: number;
    effectiveSales: number;
    refundAmount: number;
    refundRate: number;
    productCost: number;
    platformFees: number;
    platformCommission: number;
    adSpend: number;
    fulfillmentCost: number;
    logisticsCost: number;
    afterSalesCompensation: number;
    afterSalesCost: number;
    returnDamageCost: number;
    laborOperationCost: number;
    taxAndOtherCost: number;
    netProfit: number;
    netMargin: number;
    adSpendRatio: number;
    roas: number;
    profitScore: number;
    profitFunnel: ProfitFunnelItem[];
  };
  trends: {
    grossSales: string;
    orderCount: string;
    visitors: string;
    refundAmount: string;
    netProfit: string;
  };
  visitors: number;
  chart: { date: string; grossSales: number; refundAmount: number; netProfit: number }[];
  topProducts: {
    product: string;
    store: string;
    grossSales: number;
    refundRate: number;
    adSpendRatio: number;
    profit: number;
    status: string;
  }[];
  roiBoard: {
    warningValue: number;
    totalAdSpend: number;
    totalSales: number;
    overallRoi: number;
    summary: string;
    platforms: RoiPlatform[];
  };
  refundWarningBoard: {
    totalRefundAmount: number;
    abnormalSkuCount: number;
    abnormalRefundAmount: number;
    summary: string;
    items: RefundWarningItem[];
  };
  profitRankingBoard: {
    summary: string;
    topProfits: ProfitRankingItem[];
    lowProfits: ProfitRankingItem[];
  };
  aiPanel: {
    greeting: string;
    summary: string;
    priorityTitle: string;
    priorityDesc: string;
    priorityTag: string;
    priorityButton: string;
    secondaryTasks: { title: string; desc: string; button: string }[];
    quickQuestions: string[];
  };
};

const buildProfitFunnel = (input: {
  grossSales: number;
  refundAmount: number;
  productCost: number;
  platformFees: number;
  adSpend: number;
  fulfillmentCost: number;
  afterSalesCompensation: number;
  returnDamageCost: number;
  laborOperationCost: number;
  taxAndOtherCost: number;
  netProfit: number;
}): ProfitFunnelItem[] => {
  let remaining = input.grossSales;
  const deductions: Array<{ key: string; label: string; amount: number; description: string }> = [
    { key: "refundAmount", label: "扣除退款", amount: input.refundAmount, description: "退款、仅退款、退货退款" },
    { key: "productCost", label: "扣除商品成本", amount: input.productCost, description: "进货、生产、采购等商品基础成本" },
    { key: "platformFees", label: "扣除平台扣点", amount: input.platformFees, description: "平台佣金、技术服务费、交易手续费、类目扣点" },
    { key: "adSpend", label: "扣除投放费用", amount: input.adSpend, description: "直通车、京准通、巨量千川、多多推广等广告消耗" },
    { key: "fulfillmentCost", label: "扣除物流仓储", amount: input.fulfillmentCost, description: "快递费、仓储费、打包费、履约服务费" },
    { key: "afterSalesCompensation", label: "扣除售后赔付", amount: input.afterSalesCompensation, description: "补偿、优惠券补偿、退差价、客服赔付" },
    { key: "returnDamageCost", label: "扣除退货折损", amount: input.returnDamageCost, description: "退货商品无法二次销售、破损、滞销、报废和库存折损" },
    { key: "laborOperationCost", label: "扣除人工运营", amount: input.laborOperationCost, description: "客服、运营、仓库人员和店铺基础运营分摊" },
    { key: "taxAndOtherCost", label: "扣除税费及其他", amount: input.taxAndOtherCost, description: "根据财税系统同步数据测算，含应缴税费、开票及其他经营费用" },
  ];

  const rows: ProfitFunnelItem[] = [
    { key: "grossSales", label: "今日成交额", type: "start", amount: input.grossSales, remaining: input.grossSales, description: "今日全平台支付成交总额" },
  ];
  deductions.forEach((item) => {
    remaining -= item.amount;
    rows.push({ ...item, type: "deduction", remaining });
  });
  rows.push({
    key: "netProfit",
    label: "最终真实利润",
    type: input.netProfit >= 0 ? "profit" : "loss",
    amount: input.netProfit,
    remaining: input.netProfit,
    description: "扣除退款、成本、平台、投放、履约、售后、折损、人工运营、税费及其他后的最终利润",
  });
  return rows;
};

export const dashboardDataPresets: Record<DashboardMode, DashboardPreset> = {
  normal: {
    mode: "normal",
    label: "经营健康",
    subtitle: "AI 巡检正常 · 稳定增长",
    aiInsightTitle: "AI 自动发现：经营利润持续改善，整体处于健康区间",
    aiInsightDesc: "已扫描成交、退款、投放和售后数据，当前真实利润保持稳定增长，仅有少量 SKU 需要持续观察。",
    aiInsightTags: [
      { label: "经营状态", value: "健康增长", type: "success" },
      { label: "轻微问题", value: "2 个 SKU 退款偏高", type: "warning" },
      { label: "下一步", value: "继续优化投放结构", type: "primary" },
    ],
    metrics: {
      grossSales: 786240,
      orderCount: 4680,
      avgOrderValue: 168,
      fulfilledSales: 750859,
      effectiveSales: 750859,
      refundAmount: 35381,
      refundRate: 4.5,
      productCost: 392600,
      platformFees: 39312,
      platformCommission: 39312,
      adSpend: 82555,
      fulfillmentCost: 45602,
      logisticsCost: 45602,
      afterSalesCompensation: 7862,
      afterSalesCost: 7862,
      returnDamageCost: 6380,
      laborOperationCost: 23800,
      taxAndOtherCost: 37352,
      netProfit: 115396,
      netMargin: 14.68,
      adSpendRatio: 10.5,
      roas: 9.5,
      profitScore: 85,
      profitFunnel: buildProfitFunnel({
        grossSales: 786240,
        refundAmount: 35381,
        productCost: 392600,
        platformFees: 39312,
        adSpend: 82555,
        fulfillmentCost: 45602,
        afterSalesCompensation: 7862,
        returnDamageCost: 6380,
        laborOperationCost: 23800,
        taxAndOtherCost: 37352,
        netProfit: 115396,
      }),
    },
    trends: {
      grossSales: "+12.4%",
      orderCount: "+7.8%",
      visitors: "+10.2%",
      refundAmount: "+3.1%",
      netProfit: "+18.6%",
    },
    visitors: 48920,
    chart: [
      { date: "06-18", grossSales: 626880, refundAmount: 37100, netProfit: 86200 },
      { date: "06-19", grossSales: 658320, refundAmount: 34820, netProfit: 94800 },
      { date: "06-20", grossSales: 641760, refundAmount: 36640, netProfit: 91200 },
      { date: "06-21", grossSales: 704520, refundAmount: 35270, netProfit: 103600 },
      { date: "06-22", grossSales: 688240, refundAmount: 37420, netProfit: 98700 },
      { date: "06-23", grossSales: 758640, refundAmount: 34160, netProfit: 115900 },
      { date: "06-24", grossSales: 786240, refundAmount: 35381, netProfit: 115396 },
    ],
    topProducts: [
      {
        product: "无线降噪蓝牙耳机 Pro",
        store: "八爪鱼数码旗舰店",
        grossSales: 86712,
        refundRate: 5.2,
        adSpendRatio: 9.8,
        profit: 14820,
        status: "稳定盈利",
      },
      {
        product: "便携快充移动电源 10000mAh",
        store: "八爪鱼数码旗舰店",
        grossSales: 74280,
        refundRate: 3.8,
        adSpendRatio: 8.9,
        profit: 12690,
        status: "建议放量",
      },
      {
        product: "智能手表轻薄款",
        store: "八爪鱼智能生活馆",
        grossSales: 69340,
        refundRate: 4.6,
        adSpendRatio: 10.4,
        profit: 10320,
        status: "正常",
      },
    ],
    roiBoard: {
      warningValue: 8.0,
      totalAdSpend: 82555,
      totalSales: 786240,
      overallRoi: 9.52,
      summary: "四大平台 ROI 整体健康，抖音渠道略低于预警值，建议继续观察素材转化效率。",
      platforms: [
        {
          platform: "淘宝",
          sales: 246800,
          adSpend: 22450,
          roi: 10.99,
          warningValue: 8.0,
          adSpendRatio: 9.1,
          status: "healthy",
          statusText: "健康",
          aiAdvice: "ROI 高于预警值，当前投放结构稳定，可保持预算。",
        },
        {
          platform: "京东",
          sales: 168960,
          adSpend: 18300,
          roi: 9.23,
          warningValue: 8.0,
          adSpendRatio: 10.8,
          status: "healthy",
          statusText: "健康",
          aiAdvice: "ROI 处于健康区间，建议继续观察客单价变化。",
        },
        {
          platform: "抖音",
          sales: 221760,
          adSpend: 26905,
          roi: 8.24,
          warningValue: 8.5,
          adSpendRatio: 12.1,
          status: "watch",
          statusText: "观察",
          aiAdvice: "ROI 略低于预警值，建议优化短视频素材和人群定向。",
        },
        {
          platform: "拼多多",
          sales: 148720,
          adSpend: 14900,
          roi: 9.98,
          warningValue: 7.5,
          adSpendRatio: 10.0,
          status: "healthy",
          statusText: "健康",
          aiAdvice: "投放产出稳定，可小幅测试高利润 SKU 放量。",
        },
      ],
    },
    refundWarningBoard: {
      totalRefundAmount: 35381,
      abnormalSkuCount: 3,
      abnormalRefundAmount: 9536,
      summary: "当前退款率处于健康区间，仅 3 个 SKU 出现轻微异常，建议持续观察售后反馈。",
      items: [
        {
          sku: "无线降噪蓝牙耳机 Pro",
          platform: "淘宝",
          store: "八爪鱼数码旗舰店",
          sales: 86712,
          orderCount: 516,
          refundOrders: 27,
          refundAmount: 4510,
          refundRate: 5.2,
          issueType: "high_refund_rate",
          issueText: "退款率略高",
          severity: "medium",
          reason: "部分用户反馈佩戴舒适度一般，退款集中在新客订单。",
          aiAdvice: "建议优化详情页佩戴说明，并在客服话术中提前提示适用人群。",
        },
        {
          sku: "智能手表轻薄款",
          platform: "京东",
          store: "八爪鱼智能生活馆",
          sales: 69340,
          orderCount: 412,
          refundOrders: 19,
          refundAmount: 3190,
          refundRate: 4.6,
          issueType: "dispute_high",
          issueText: "售后咨询偏高",
          severity: "low",
          reason: "主要集中在蓝牙连接和续航咨询，尚未形成严重退款。",
          aiAdvice: "建议补充 FAQ 和售后自动回复，降低人工处理压力。",
        },
        {
          sku: "轻量运动耳夹耳机",
          platform: "抖音",
          store: "八爪鱼运动数码店",
          sales: 48260,
          orderCount: 310,
          refundOrders: 15,
          refundAmount: 1836,
          refundRate: 3.8,
          issueType: "refund_spike",
          issueText: "退款小幅上升",
          severity: "low",
          reason: "近 24 小时退款订单略有增加，但仍处于可控区间。",
          aiAdvice: "建议继续观察 48 小时，如退款继续升高再调整投放。",
        },
      ],
    },
    profitRankingBoard: {
      summary: "当前 SKU 利润结构整体健康，头部商品贡献稳定，少量低利润 SKU 需要优化投放和退款。",
      topProfits: [
        {
          sku: "智能电动牙刷 Pro",
          platform: "京东",
          store: "八爪鱼智能生活馆",
          sales: 112560,
          orderCount: 670,
          refundRate: 3.2,
          adSpendRatio: 8.1,
          netMargin: 19.7,
          netProfit: 22130,
          status: "高利润",
          aiAdvice: "利润率稳定，可适度提升搜索广告预算。",
        },
        {
          sku: "无线降噪蓝牙耳机 Pro",
          platform: "淘宝",
          store: "八爪鱼数码旗舰店",
          sales: 86712,
          orderCount: 516,
          refundRate: 5.2,
          adSpendRatio: 9.8,
          netMargin: 17.1,
          netProfit: 14820,
          status: "稳定盈利",
          aiAdvice: "成交稳定，但退款率略高，建议继续优化详情页说明。",
        },
        {
          sku: "便携快充移动电源 10000mAh",
          platform: "拼多多",
          store: "八爪鱼配件旗舰店",
          sales: 74280,
          orderCount: 442,
          refundRate: 3.8,
          adSpendRatio: 8.9,
          netMargin: 17.1,
          netProfit: 12690,
          status: "建议放量",
          aiAdvice: "退款率低，投放效率较好，可小幅测试放量。",
        },
        {
          sku: "智能手表轻薄款",
          platform: "抖音",
          store: "八爪鱼智能生活馆",
          sales: 69340,
          orderCount: 412,
          refundRate: 4.6,
          adSpendRatio: 10.4,
          netMargin: 14.9,
          netProfit: 10320,
          status: "正常",
          aiAdvice: "利润稳定，建议优化直播间转化话术。",
        },
        {
          sku: "桌面收纳支架",
          platform: "淘宝",
          store: "八爪鱼家居旗舰店",
          sales: 40680,
          orderCount: 514,
          refundRate: 2.1,
          adSpendRatio: 6.5,
          netMargin: 20.0,
          netProfit: 8120,
          status: "健康",
          aiAdvice: "低退款、低投放消耗，可作为稳定利润款。",
        },
      ],
      lowProfits: [
        {
          sku: "轻奢透明手机壳",
          platform: "拼多多",
          store: "八爪鱼配件旗舰店",
          sales: 32800,
          orderCount: 586,
          refundRate: 6.8,
          adSpendRatio: 12.9,
          netMargin: 5.1,
          netProfit: 1680,
          status: "低利润",
          aiAdvice: "利润偏薄，建议控制投放并提高组合装客单价。",
        },
        {
          sku: "快充数据线三件套",
          platform: "淘宝",
          store: "八爪鱼数码旗舰店",
          sales: 28560,
          orderCount: 446,
          refundRate: 5.9,
          adSpendRatio: 13.6,
          netMargin: 3.2,
          netProfit: 920,
          status: "低利润",
          aiAdvice: "投放消耗偏高，建议只保留高转化关键词。",
        },
        {
          sku: "迷你桌面小夜灯",
          platform: "抖音",
          store: "八爪鱼家居旗舰店",
          sales: 24960,
          orderCount: 320,
          refundRate: 7.2,
          adSpendRatio: 14.8,
          netMargin: 1.5,
          netProfit: 380,
          status: "接近盈亏线",
          aiAdvice: "建议降低达人佣金或调整售价。",
        },
        {
          sku: "迷你蓝牙音箱",
          platform: "抖音",
          store: "八爪鱼数码旗舰店",
          sales: 38880,
          orderCount: 247,
          refundRate: 8.4,
          adSpendRatio: 15.2,
          netMargin: -1.3,
          netProfit: -520,
          status: "轻微亏损",
          aiAdvice: "建议暂停扩量，先优化售后反馈和素材承诺。",
        },
      ],
    },
    aiPanel: {
      greeting: "下午好，林夏！",
      summary: "我已为你整理出 3 个经营优化建议",
      priorityTitle: "高潜力商品放量建议",
      priorityDesc: "检测到 3 个 SKU 利润率稳定，可适度提升投放预算",
      priorityTag: "建议优化",
      priorityButton: "查看建议",
      secondaryTasks: [
        {
          title: "优化低效投放计划",
          desc: "2 个渠道 ROI 低于近 7 日均值",
          button: "查看建议",
        },
        {
          title: "生成经营日报",
          desc: "汇总今日成交、利润和轻微风险",
          button: "立即生成",
        },
      ],
      quickQuestions: ["今天利润增长来自哪里？", "哪些 SKU 最值得放量？", "哪个渠道 ROI 最高？", "还有哪些小风险？"],
    },
  },
  risk: {
    mode: "risk",
    label: "重点关注",
    subtitle: "AI 已识别异常 · 经营风险待处理",
    aiInsightTitle: "AI 自动发现：成交额增长掩盖真实利润由盈转亏",
    aiInsightDesc: "已扫描出高退款 SKU、低 ROI 投放和售后赔付叠加侵蚀，建议立即进入利润止损流程。",
    aiInsightTags: [
      { label: "核心问题", value: "真实利润 -¥21,987", type: "danger" },
      { label: "风险点", value: "退款与投放双高", type: "warning" },
      { label: "下一步", value: "生成止损建议", type: "primary" },
    ],
    metrics: {
      grossSales: 721280,
      orderCount: 4508,
      avgOrderValue: 160,
      fulfilledSales: 629760,
      effectiveSales: 629760,
      refundAmount: 91520,
      refundRate: 12.69,
      productCost: 315200,
      platformFees: 43280,
      platformCommission: 43280,
      adSpend: 110356,
      fulfillmentCost: 50490,
      logisticsCost: 50490,
      afterSalesCompensation: 21638,
      afterSalesCost: 21638,
      returnDamageCost: 14820,
      laborOperationCost: 44580,
      taxAndOtherCost: 51383,
      netProfit: -21987,
      netMargin: -3.05,
      adSpendRatio: 15.3,
      roas: 6.54,
      profitScore: 38,
      profitFunnel: buildProfitFunnel({
        grossSales: 721280,
        refundAmount: 91520,
        productCost: 315200,
        platformFees: 43280,
        adSpend: 110356,
        fulfillmentCost: 50490,
        afterSalesCompensation: 21638,
        returnDamageCost: 14820,
        laborOperationCost: 44580,
        taxAndOtherCost: 51383,
        netProfit: -21987,
      }),
    },
    trends: {
      grossSales: "+18.7%",
      orderCount: "+5.4%",
      visitors: "+11.8%",
      refundAmount: "+46.2%",
      netProfit: "由盈转亏",
    },
    visitors: 43619,
    chart: [
      { date: "06-18", grossSales: 609280, refundAmount: 44483, netProfit: 54700 },
      { date: "06-19", grossSales: 654080, refundAmount: 58360, netProfit: 37200 },
      { date: "06-20", grossSales: 632960, refundAmount: 54120, netProfit: 42100 },
      { date: "06-21", grossSales: 689600, refundAmount: 77380, netProfit: 7200 },
      { date: "06-22", grossSales: 671840, refundAmount: 70460, netProfit: 15800 },
      { date: "06-23", grossSales: 733120, refundAmount: 88440, netProfit: -16400 },
      { date: "06-24", grossSales: 721280, refundAmount: 91520, netProfit: -21987 },
    ],
    topProducts: [
      {
        product: "无线降噪蓝牙耳机 Pro",
        store: "八爪鱼数码旗舰店",
        grossSales: 86712,
        refundRate: 18.7,
        adSpendRatio: 21.3,
        profit: -4213,
        status: "立即止损",
      },
      {
        product: "轻奢透明手机壳",
        store: "八爪鱼配件旗舰店",
        grossSales: 68420,
        refundRate: 15.2,
        adSpendRatio: 18.9,
        profit: -2860,
        status: "降低投放",
      },
      {
        product: "迷你蓝牙音箱",
        store: "八爪鱼数码旗舰店",
        grossSales: 59260,
        refundRate: 12.8,
        adSpendRatio: 16.4,
        profit: 860,
        status: "观察",
      },
    ],
    roiBoard: {
      warningValue: 7.5,
      totalAdSpend: 110356,
      totalSales: 721280,
      overallRoi: 6.54,
      summary: "整体 ROI 已低于预警值，抖音与淘宝投放消耗偏高，建议立即下调低 ROI 计划预算。",
      platforms: [
        {
          platform: "淘宝",
          sales: 206400,
          adSpend: 29800,
          roi: 6.93,
          warningValue: 7.5,
          adSpendRatio: 14.4,
          status: "warning",
          statusText: "预警",
          aiAdvice: "ROI 低于预警值，且退款率同步升高，建议暂停低利润商品投放。",
        },
        {
          platform: "京东",
          sales: 132800,
          adSpend: 18300,
          roi: 7.26,
          warningValue: 7.0,
          adSpendRatio: 13.8,
          status: "watch",
          statusText: "观察",
          aiAdvice: "ROI 接近安全线，建议控制预算增幅，观察转化质量。",
        },
        {
          platform: "抖音",
          sales: 244480,
          adSpend: 43960,
          roi: 5.56,
          warningValue: 7.5,
          adSpendRatio: 18.0,
          status: "danger",
          statusText: "高风险",
          aiAdvice: "ROI 明显低于预警值，投放消耗过高，建议立即降低预算并排查素材转化。",
        },
        {
          platform: "拼多多",
          sales: 137600,
          adSpend: 18296,
          roi: 7.52,
          warningValue: 7.5,
          adSpendRatio: 13.3,
          status: "healthy",
          statusText: "接近安全",
          aiAdvice: "ROI 略高于预警线，但需关注退款趋势，暂不建议扩大预算。",
        },
      ],
    },
    refundWarningBoard: {
      totalRefundAmount: 91520,
      abnormalSkuCount: 6,
      abnormalRefundAmount: 52180,
      summary: "退款异常集中在耳机、手机壳和音箱类 SKU，异常退款贡献已超过总退款金额一半，建议立即排查商品质量、投放人群和售后纠纷。",
      items: [
        {
          sku: "无线降噪蓝牙耳机 Pro",
          platform: "淘宝",
          store: "八爪鱼数码旗舰店",
          sales: 86712,
          orderCount: 516,
          refundOrders: 96,
          refundAmount: 16220,
          refundRate: 18.7,
          issueType: "abnormal_concentration",
          issueText: "异常集中退款",
          severity: "critical",
          reason: "退款集中在近 48 小时新增订单，且售后原因高度集中在音质与延迟问题。",
          aiAdvice: "建议立即暂停该 SKU 投放，排查批次质量，并对近 7 日订单进行售后分层处理。",
        },
        {
          sku: "轻奢透明手机壳",
          platform: "拼多多",
          store: "八爪鱼配件旗舰店",
          sales: 68420,
          orderCount: 1221,
          refundOrders: 186,
          refundAmount: 10400,
          refundRate: 15.2,
          issueType: "refund_spike",
          issueText: "退款激增",
          severity: "high",
          reason: "退款较昨日增长 62%，主要集中在型号不匹配和发货延迟。",
          aiAdvice: "建议立即核对 SKU 规格映射，暂停易错型号投放，并增加发货前校验。",
        },
        {
          sku: "迷你蓝牙音箱",
          platform: "抖音",
          store: "八爪鱼数码旗舰店",
          sales: 59260,
          orderCount: 376,
          refundOrders: 48,
          refundAmount: 7585,
          refundRate: 12.8,
          issueType: "dispute_high",
          issueText: "售后纠纷高",
          severity: "high",
          reason: "售后纠纷率明显升高，主要集中在直播间承诺与商品实物不一致。",
          aiAdvice: "建议回看直播话术，修正宣传口径，并暂缓达人投流。",
        },
        {
          sku: "快充数据线三件套",
          platform: "京东",
          store: "八爪鱼数码旗舰店",
          sales: 43880,
          orderCount: 685,
          refundOrders: 67,
          refundAmount: 5120,
          refundRate: 11.7,
          issueType: "quality_complaint",
          issueText: "质量投诉增加",
          severity: "medium",
          reason: "差评中出现较多充电不稳定反馈，疑似批次问题。",
          aiAdvice: "建议抽检库存批次，并将异常批次从广告计划中剔除。",
        },
        {
          sku: "桌面收纳支架",
          platform: "淘宝",
          store: "八爪鱼家居旗舰店",
          sales: 38960,
          orderCount: 492,
          refundOrders: 51,
          refundAmount: 4180,
          refundRate: 10.7,
          issueType: "logistics_damage",
          issueText: "物流破损集中",
          severity: "medium",
          reason: "退款原因集中在运输变形和包装破损。",
          aiAdvice: "建议更换包装方案，并对高破损地区临时降低投放。",
        },
        {
          sku: "运动蓝牙耳夹耳机",
          platform: "抖音",
          store: "八爪鱼运动数码店",
          sales: 51420,
          orderCount: 330,
          refundOrders: 39,
          refundAmount: 4675,
          refundRate: 9.1,
          issueType: "high_refund_rate",
          issueText: "退款率偏高",
          severity: "medium",
          reason: "退款率持续高于店铺均值，主要来自新投放人群。",
          aiAdvice: "建议缩小投放人群，优先保留老客相似人群计划。",
        },
      ],
    },
    profitRankingBoard: {
      summary: "当前 SKU 利润分化明显，部分高成交商品因退款、投放和售后赔付导致真实利润为负，建议优先处理低利润榜商品。",
      topProfits: [
        {
          sku: "智能电动牙刷 Pro",
          platform: "京东",
          store: "八爪鱼智能生活馆",
          sales: 104860,
          orderCount: 624,
          refundRate: 4.1,
          adSpendRatio: 9.6,
          netMargin: 13.0,
          netProfit: 13680,
          status: "稳定盈利",
          aiAdvice: "仍具备利润贡献，可作为短期稳定款保留预算。",
        },
        {
          sku: "便携快充移动电源 10000mAh",
          platform: "拼多多",
          store: "八爪鱼配件旗舰店",
          sales: 70240,
          orderCount: 418,
          refundRate: 5.6,
          adSpendRatio: 10.8,
          netMargin: 12.7,
          netProfit: 8900,
          status: "盈利",
          aiAdvice: "退款可控，可承接部分被暂停 SKU 的预算。",
        },
        {
          sku: "智能手表轻薄款",
          platform: "京东",
          store: "八爪鱼智能生活馆",
          sales: 63800,
          orderCount: 380,
          refundRate: 6.8,
          adSpendRatio: 12.5,
          netMargin: 6.6,
          netProfit: 4200,
          status: "低速盈利",
          aiAdvice: "利润率下降，建议控制投放并观察转化。",
        },
      ],
      lowProfits: [
        {
          sku: "无线降噪蓝牙耳机 Pro",
          platform: "淘宝",
          store: "八爪鱼数码旗舰店",
          sales: 86712,
          orderCount: 516,
          refundRate: 18.7,
          adSpendRatio: 21.3,
          netMargin: -4.9,
          netProfit: -4213,
          status: "立即止损",
          aiAdvice: "退款与投放双高，建议立即暂停低 ROI 计划并排查商品批次。",
        },
        {
          sku: "轻奢透明手机壳",
          platform: "拼多多",
          store: "八爪鱼配件旗舰店",
          sales: 68420,
          orderCount: 1221,
          refundRate: 15.2,
          adSpendRatio: 18.9,
          netMargin: -4.2,
          netProfit: -2860,
          status: "降低投放",
          aiAdvice: "型号错配导致退款激增，建议暂停易错型号并修正 SKU 映射。",
        },
        {
          sku: "桌面收纳支架",
          platform: "淘宝",
          store: "八爪鱼家居旗舰店",
          sales: 38960,
          orderCount: 492,
          refundRate: 10.7,
          adSpendRatio: 16.8,
          netMargin: -10.2,
          netProfit: -3980,
          status: "排查物流",
          aiAdvice: "物流破损集中，建议更换包装并降低高破损地区投放。",
        },
        {
          sku: "快充数据线三件套",
          platform: "京东",
          store: "八爪鱼数码旗舰店",
          sales: 43880,
          orderCount: 685,
          refundRate: 11.7,
          adSpendRatio: 17.4,
          netMargin: -6.8,
          netProfit: -2980,
          status: "质量排查",
          aiAdvice: "质量投诉增加，建议抽检库存批次并剔除异常批次广告。",
        },
        {
          sku: "迷你蓝牙音箱",
          platform: "抖音",
          store: "八爪鱼数码旗舰店",
          sales: 59260,
          orderCount: 376,
          refundRate: 12.8,
          adSpendRatio: 16.4,
          netMargin: 1.5,
          netProfit: 860,
          status: "观察",
          aiAdvice: "尚未亏损，但纠纷率较高，建议暂停达人扩量。",
        },
      ],
    },
    aiPanel: {
      greeting: "下午好，林夏！",
      summary: "我已为你整理出 3 个优先处理事项",
      priorityTitle: "高风险商品处理方案",
      priorityDesc: "检测到退款激增与异常订单，建议优先处理",
      priorityTag: "高优先级",
      priorityButton: "立即处理",
      secondaryTasks: [
        {
          title: "投放效果优化建议",
          desc: "ROI 较低的渠道可调整出价策略",
          button: "查看建议",
        },
        {
          title: "生成风险日报",
          desc: "汇总亏损来源、退款商品和投放异常",
          button: "立即生成",
        },
      ],
      quickQuestions: ["今天利润被谁吃掉了？", "哪个渠道 ROI 最低？", "哪些商品需要止损？", "如何快速止亏？"],
    },
  },
};

export const validateDashboardPreset = (preset: DashboardPreset) => {
  const { metrics } = preset;
  const roiSalesTotal = preset.roiBoard.platforms.reduce((sum, item) => sum + item.sales, 0);
  const roiAdSpendTotal = preset.roiBoard.platforms.reduce((sum, item) => sum + item.adSpend, 0);
  const derived = {
    grossSales: metrics.orderCount * metrics.avgOrderValue,
    fulfilledSales: metrics.grossSales - metrics.refundAmount,
    refundRate: (metrics.refundAmount / metrics.grossSales) * 100,
    adSpendRatio: (metrics.adSpend / metrics.grossSales) * 100,
    taxAndOtherRatio: (metrics.taxAndOtherCost / metrics.grossSales) * 100,
    netProfit:
      metrics.grossSales -
      metrics.refundAmount -
      metrics.productCost -
      metrics.platformFees -
      metrics.adSpend -
      metrics.fulfillmentCost -
      metrics.afterSalesCompensation -
      metrics.returnDamageCost -
      metrics.laborOperationCost -
      metrics.taxAndOtherCost,
    netMargin: (metrics.netProfit / metrics.grossSales) * 100,
    roas: metrics.grossSales / metrics.adSpend,
  };

  return {
    grossSalesDelta: metrics.grossSales - derived.grossSales,
    fulfilledSalesDelta: metrics.fulfilledSales - derived.fulfilledSales,
    refundRateDelta: metrics.refundRate - derived.refundRate,
    adSpendRatioDelta: metrics.adSpendRatio - derived.adSpendRatio,
    netProfitDelta: metrics.netProfit - derived.netProfit,
    netMarginDelta: metrics.netMargin - derived.netMargin,
    roasDelta: metrics.roas - derived.roas,
    roiSalesDelta: metrics.grossSales - roiSalesTotal,
    roiAdSpendDelta: metrics.adSpend - roiAdSpendTotal,
  };
};

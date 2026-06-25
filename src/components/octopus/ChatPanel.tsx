import {
  AlertTriangle,
  BarChart3,
  ChevronRight,
  CircleDollarSign,
  ClipboardList,
  CreditCard,
  FileText,
  ListChecks,
  Loader2,
  Maximize2,
  Megaphone,
  Mic,
  Paperclip,
  PieChart,
  RefreshCw,
  Send,
  ShieldAlert,
  ShieldQuestion,
  Sparkles,
  TrendingUp,
  Truck,
  UserRound,
  X,
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import type React from "react";
import { cn } from "@/lib/utils";
import { CountUpText } from "./remotionMotion";

type MessageRole = "user" | "ai";

type ReplyMetric = {
  label: string;
  value: string;
  tone?: "primary" | "success" | "warning" | "danger";
};

type ReplyTableRow = {
  label: string;
  value: string;
};

type ReplyChartPoint = {
  label: string;
  value: number;
  tone: "primary" | "success" | "warning" | "danger";
};

type ReplyTemplate = {
  id: string;
  question: string;
  keywords: string[];
  reply: string;
  metrics?: ReplyMetric[];
  table?: ReplyTableRow[];
};

type ChatAction = {
  label: string;
  value: "confirm-bid" | "revise-bid";
  tone?: "primary" | "muted";
};

type ChatMessage = {
  id: string;
  role: MessageRole;
  text: string;
  metrics?: ReplyMetric[];
  table?: ReplyTableRow[];
  chart?: ReplyChartPoint[];
  actions?: ChatAction[];
};

type BidWorkflowStatus = "idle" | "review" | "running" | "success";
type RiskWorkflowStatus = "idle" | "scanning" | "executing" | "success";

const replyTemplates: ReplyTemplate[] = [
  {
    id: "top-sku-profit-month",
    question: "这个月哪个SKU利润最高？",
    keywords: ["哪个sku利润最高", "sku利润最高", "利润最高sku", "这个月sku利润", "这个月哪个sku"],
    reply:
      "本月真实利润最高的 SKU 是「无线降噪耳机 Pro」，不是单纯 GMV 最高的商品。\n\n按 SKU 税后真实利润口径计算，它本月商品收入 1284.6 万，扣除商品成本、投放消耗、平台佣金、税款、履约物流、退款损耗和退货处理费用后，预估真实净利润为 186.4 万，30 天退款率 2.7%，利润质量最稳定。\n\nAI 判断：这个 SKU 适合作为预算承接品继续放量；但 GMV 排第一的「高速氮化镓充电器」因为 30 天退款率达到 40.0%，扣完费用后已经变成亏损 SKU，不建议继续按 GMV 排名加预算。",
    metrics: [
      { label: "利润最高 SKU", value: "无线降噪耳机 Pro", tone: "success" },
      { label: "真实净利润", value: "¥ 186.4万", tone: "success" },
      { label: "30天退款率", value: "2.7%", tone: "primary" },
      { label: "GMV第1风险品", value: "退款40%", tone: "danger" },
    ],
    table: [
      { label: "无线降噪耳机 Pro", value: "真实利润 ¥186.4万 / 退款率 2.7%" },
      { label: "智能手表 S9", value: "真实利润 ¥142.8万 / 退款率 3.1%" },
      { label: "高速氮化镓充电器", value: "GMV第1 / 真实利润 -¥14.2万 / 退款率 40.0%" },
    ],
  },
  {
    id: "most-refunded-skus",
    question: "哪些SKU退款最多？",
    keywords: ["哪些sku退款最多", "sku退款最多", "退款最多", "退款率最高", "哪些sku退款"],
    reply:
      "退款最多的 SKU 集中在三个商品，其中「高速氮化镓充电器」最危险：它是 GMV 第1，但近 30 天真实退款率达到 40.0%，退款金额 48.6 万，已经从爆品变成亏品。\n\n系统已把该 SKU 标红预警，主要原因是低价活动后规格咨询集中、售后承诺和实物预期不一致。建议立即暂停新增投流和活动位曝光，先补充参数说明、统一客服话术，再观察 2 个数据周期。",
    metrics: [
      { label: "退款最高 SKU", value: "高速氮化镓充电器", tone: "danger" },
      { label: "30天退款率", value: "40.0%", tone: "danger" },
      { label: "退款金额", value: "¥48.6万", tone: "warning" },
      { label: "建议动作", value: "暂停投流", tone: "primary" },
    ],
    table: [
      { label: "高速氮化镓充电器", value: "退款率 40.0% / 退款金额 ¥48.6万 / GMV第1" },
      { label: "智能摄像头 Mini", value: "退款率 16.2% / 退款金额 ¥18.4万" },
      { label: "便携蓝牙音箱", value: "退款率 14.8% / 退款金额 ¥14.1万" },
    ],
  },
  {
    id: "top-five-gmv-real-profit",
    question: "GMV排前五的品实际利润总共多少？",
    keywords: ["gmv排前五", "gmv前五", "gmv排名前五", "前五的品实际利润", "前五商品实际利润"],
    reply:
      "GMV 排名前五的 SKU 合计 GMV 约 4890.6 万，但扣完退款、平台佣金、投流费、物流费、税款和退货处理成本后，实际真实利润合计约 318.7 万。\n\n这里最关键的结论是：GMV 第1 的「高速氮化镓充电器」贡献了最高成交额，却因为 40.0% 的 30 天退款率和高售后处理成本，实际利润为 -14.2 万。真正拉动利润的是「无线降噪耳机 Pro」和「智能手表 S9」。",
    metrics: [
      { label: "GMV前五合计", value: "¥4890.6万", tone: "primary" },
      { label: "真实利润合计", value: "¥318.7万", tone: "success" },
      { label: "亏损 SKU", value: "1个", tone: "danger" },
      { label: "利润口径", value: "扣完全部费用", tone: "primary" },
    ],
    table: [
      { label: "GMV第1 高速氮化镓充电器", value: "真实利润 -¥14.2万 / 退款率 40.0%" },
      { label: "GMV第2 无线降噪耳机 Pro", value: "真实利润 ¥186.4万 / 退款率 2.7%" },
      { label: "GMV第3 智能手表 S9", value: "真实利润 ¥142.8万 / 退款率 3.1%" },
      { label: "GMV第4 智能摄像头 Mini", value: "真实利润 ¥18.9万 / 退款率 16.2%" },
      { label: "GMV第5 便携蓝牙音箱", value: "真实利润 ¥-15.2万 / 退款率 14.8%" },
    ],
  },
  {
    id: "real-profit",
    question: "今天扣除税款后的真实利润是多少？",
    keywords: ["真实盈利", "扣除税款", "税后利润", "真实利润", "今天盈利", "利润", "毛利", "净利", "电子税务局"],
    reply:
      "按当前经营盘面和电子税务局同步税款估算，今天扣除应缴税款后的真实利润约为 186,400 元，税后净利率约 13.6%。\n\n系统已自动归集各平台成交额、发票口径、平台服务费和税务申报口径，避免只看 GMV 而忽略税款后的真实收益。拆开看，成交额增长主要来自抖音和淘宝，但抖音的投放消耗同步抬升；拼多多虽然订单量高，但优惠补贴、退款损耗和税后利润空间更薄。\n\n我的判断是：今天不是单纯“卖得多”，而是“抖音带来增量、淘宝贡献税后利润、拼多多需要控售后和低利订单”。如果继续放量，建议优先保留 ROI 高于 3.8 且税后利润稳定的计划，暂停退款率高于 3.2% 的商品加预算，避免成交额好看但税后真实利润被吃掉。",
  },
  {
    id: "scale-platform",
    question: "哪个平台可以加大投放？",
    keywords: ["哪个平台", "哪一个平台", "加大投放", "增加投放", "平台投放", "投放平台"],
    reply:
      "优先建议加大抖音投放，但要做“分层加预算”，不要全量平均加。\n\n原因有三点：第一，抖音当前成交增速最高，GMV 增幅约 12.5%，说明内容流量仍在释放；第二，抖音 ROI 仍高于整体均值，短视频素材的转化效率好于直播间承接；第三，抖音新增访客中高意向人群占比提升，继续放量有机会扩大新增客户池。\n\n但需要加一个约束：只给高转化素材、低退款商品和晚高峰计划加预算。淘宝更适合稳利润，京东适合稳客单，拼多多目前要先看退款和补贴效率。简单说，抖音负责增长，淘宝负责利润，拼多多先控风险。",
  },
  {
    id: "top-risk",
    question: "今天最大的经营风险是什么？",
    keywords: ["最大风险", "经营风险", "今天风险", "风险是什么", "风险点"],
    reply:
      "今天最大的经营风险是“高增长商品的售后压力同步上升”。这类风险最容易被成交额掩盖，因为前台看起来订单在涨，但后台会先出现退款、物流延迟、客服咨询和差评苗头。\n\n目前风险主要集中在三类信号：一是抖音渠道退款率抬升，说明部分放量商品承接不够稳；二是拼多多补贴订单利润偏薄，如果继续放量，可能出现有销售无利润；三是部分 TOP 商品库存周转变快，后续可能触发缺货、延迟发货或履约成本上升。\n\n建议今天优先做三件事：先冻结高退款 SKU 的新增预算，再检查抖音高消耗计划的商品评价和客服问题，最后把库存低于 3 天可售的商品从主推池里临时降权。这样既保住增长，也能避免售后风险在明后天集中爆发。",
  },
  {
    id: "adjust-bid",
    question: "调整抖音渠道投放出价",
    keywords: ["调整投放出价", "抖音渠道投放", "调整出价", "投放出价"],
    reply:
      "已生成投放出价调整建议：抖音高转化素材建议上调 12%，低 ROI 计划建议下调 8%，晚间高转化时段预算保持优先供给。\n\n执行口径是先保 ROI，再保增量：对 ROI 高于 4.0、退款率低于 2.5% 的计划小步上调；对点击成本上升但成交转化不足的计划降低出价；对新素材只开放观察预算，不直接进入主力投放池。\n\n数字员工会继续跟踪成交转化、退款率和广告消耗的联动变化，如果 2 个周期内 ROI 没有回升，会自动建议进一步收缩低效计划。",
    metrics: [
      { label: "建议上调", value: "12%", tone: "success" },
      { label: "建议下调", value: "8%", tone: "warning" },
      { label: "重点时段", value: "晚高峰", tone: "primary" },
    ],
  },
  {
    id: "make-report",
    question: "制作今日经营统计报表",
    keywords: ["制作统计报表", "经营统计报表", "今日报表", "制作报表"],
    reply:
      "今日经营统计报表已整理：建议报表结构包含经营总览、平台贡献、投放 ROI、异常订单、退款原因、商品排行和风险建议 7 个部分。\n\n第一页建议突出三个管理层最关心的结论：成交额是否增长、增长来自哪个平台、增长是否带来售后或利润压力。当前最值得展示的是“抖音带动增长，但退款率同步上升”，这个结论能帮助管理层快速判断下一步是继续放量还是先控风险。\n\n报表中建议把平台数据拆成淘宝、京东、抖音、拼多多四列，并把 GMV、订单数、ROI、退款率、利润贡献放在同一页对比，减少来回翻页。",
    table: [
      { label: "核心摘要", value: "成交增长 + 渠道分化" },
      { label: "重点平台", value: "抖音 / 淘宝" },
      { label: "风险模块", value: "退款与物流异常" },
      { label: "输出形式", value: "日报 + 可视化图表" },
    ],
  },
  {
    id: "optimize-products",
    question: "生成高风险商品处理方案",
    keywords: ["高风险商品", "处理方案", "风险商品", "商品处理"],
    reply:
      "已生成高风险商品处理方案：建议把商品分成三类处理。\n\n第一类是退款率上升 SKU，优先检查详情页描述、尺码说明、评价关键词和客服咨询记录；第二类是库存紧张 SKU，先限制投放预算，避免放量后出现缺货和延迟发货；第三类是利润偏薄 SKU，重点核算平台补贴、投放消耗和售后损耗后的真实利润。\n\n处理优先级建议为：先停高退款投放，再补齐高转化库存，最后优化低利润商品的促销策略。这样能最快降低售后风险，同时不影响主力商品继续增长。",
    metrics: [
      { label: "高风险 SKU", value: "3", tone: "danger" },
      { label: "库存预警", value: "2", tone: "warning" },
      { label: "建议优先级", value: "P1", tone: "primary" },
    ],
  },
  {
    id: "roi-week",
    question: "上一周ROI是多少？",
    keywords: ["上一周roi", "上周roi", "roi是多少", "roi"],
    reply:
      "根据近7日数据分析，整体ROI为 3.82%，较上周提升 12.6%。短视频渠道ROI最高，为 4.31，直播渠道ROI为 3.47。建议增加高ROI渠道预算，同时优化低ROI投放策略。",
    metrics: [
      { label: "整体 ROI", value: "3.82%", tone: "primary" },
      { label: "环比提升", value: "12.6%", tone: "success" },
      { label: "短视频 ROI", value: "4.31", tone: "success" },
      { label: "直播 ROI", value: "3.47", tone: "warning" },
    ],
  },
  {
    id: "conversion-drop",
    question: "分析本周转化率下降原因",
    keywords: ["转化率下降", "本周转化", "转化原因", "转化率"],
    reply:
      "本周转化率下降至 3.42%，主要原因包括：广告曝光不足（35%）、营销活动点击率下降（28%）、客户退货率增加（12%）。建议优化广告素材，增加高潜力受众覆盖，并提升售前信息透明度。",
    metrics: [
      { label: "本周转化率", value: "3.42%", tone: "danger" },
      { label: "曝光不足影响", value: "35%", tone: "warning" },
      { label: "点击率下降影响", value: "28%", tone: "warning" },
    ],
    table: [
      { label: "广告曝光不足", value: "35%" },
      { label: "营销活动点击率下降", value: "28%" },
      { label: "客户退货率增加", value: "12%" },
    ],
  },
  {
    id: "growth-plan",
    question: "生成下周运营增长方案",
    keywords: ["下周运营", "增长方案", "下周方案", "运营增长"],
    reply:
      "下周策略建议：增加核心商品广告投放预算；优化折扣和促销活动以刺激复购；实时监控销售数据与异常订单，动态调整投放策略；针对低ROI渠道进行内容优化。",
    table: [
      { label: "投放策略", value: "增加核心商品广告预算" },
      { label: "促销策略", value: "优化折扣刺激复购" },
      { label: "监控策略", value: "动态跟踪销售与异常订单" },
      { label: "内容策略", value: "优化低ROI渠道内容" },
    ],
  },
  {
    id: "abnormal-orders",
    question: "今日异常订单概览",
    keywords: ["异常订单", "今日异常", "订单概览", "退款激增", "物流延迟"],
    reply:
      "今日共发现异常订单 57 起：退款激增 24 起，物流延迟 18 起，支付失败 9 起，库存预警 6 起。建议优先处理退款和物流异常订单，并生成详细报告供复盘。",
    metrics: [
      { label: "异常订单", value: "57", tone: "danger" },
      { label: "退款激增", value: "24", tone: "danger" },
      { label: "物流延迟", value: "18", tone: "warning" },
      { label: "支付失败", value: "9", tone: "warning" },
    ],
    table: [
      { label: "退款激增", value: "24 起" },
      { label: "物流延迟", value: "18 起" },
      { label: "支付失败", value: "9 起" },
      { label: "库存预警", value: "6 起" },
    ],
  },
  {
    id: "return-rate",
    question: "商品退货率高的原因",
    keywords: ["退货率", "退货原因", "商品退货", "退货"],
    reply:
      "退货订单分析显示：商品描述与实物不符 42%，物流破损 28%，尺码不合适 18%，其他 12%。建议优化商品详情页，增加售前提示和包装保护。",
    metrics: [
      { label: "描述不符", value: "42%", tone: "danger" },
      { label: "物流破损", value: "28%", tone: "warning" },
      { label: "尺码不合适", value: "18%", tone: "warning" },
    ],
    table: [
      { label: "商品描述与实物不符", value: "42%" },
      { label: "物流破损", value: "28%" },
      { label: "尺码不合适", value: "18%" },
      { label: "其他", value: "12%" },
    ],
  },
  {
    id: "inventory-warning",
    question: "库存不足预警",
    keywords: ["库存不足", "库存预警", "缺货", "补货"],
    reply:
      "当前库存预警商品 6 个，预计 3 日内可能出现缺货。建议提前补货，并优化仓储分配以避免断货。",
    metrics: [
      { label: "预警商品", value: "6", tone: "warning" },
      { label: "缺货窗口", value: "3 日", tone: "danger" },
    ],
  },
  {
    id: "customer-behavior",
    question: "客户购买行为分析",
    keywords: ["购买行为", "客户分析", "重复购买", "高价值客户", "新客户"],
    reply:
      "过去 7 天，重复购买率为 9.5%，新客户占比 68%，高价值客户贡献销售额占 55%。建议针对高价值客户推出定向优惠，同时优化新客户转化流程。",
    metrics: [
      { label: "重复购买率", value: "9.5%", tone: "primary" },
      { label: "新客户占比", value: "68%", tone: "success" },
      { label: "高价值客户贡献", value: "55%", tone: "success" },
    ],
  },
];

const initialMessages: ChatMessage[] = [
  {
    id: "seed-user",
    role: "user",
    text: "帮我看一下今天的异常订单有哪些类型？",
  },
  {
    id: "seed-ai",
    role: "ai",
    text: replyTemplates.find((template) => template.id === "abnormal-orders")?.reply ?? "",
    metrics: replyTemplates.find((template) => template.id === "abnormal-orders")?.metrics,
    table: replyTemplates.find((template) => template.id === "abnormal-orders")?.table,
  },
];

const suggestedQuestionIds = ["real-profit", "scale-platform", "top-risk"];
const suggestedQuestions = suggestedQuestionIds
  .map((id) => replyTemplates.find((template) => template.id === id))
  .filter((template): template is ReplyTemplate => Boolean(template));

const normalizeInput = (value: string) => value.toLowerCase().replace(/\s+/g, "");

const findReplyTemplate = (userInput: string) => {
  const normalized = normalizeInput(userInput);
  return replyTemplates.find((template) => template.keywords.some((keyword) => normalized.includes(normalizeInput(keyword))));
};

export function getAIReply(userInput: string): string {
  const matchedTemplate = findReplyTemplate(userInput);

  if (matchedTemplate) {
    return matchedTemplate.reply;
  }

  return "我已记录你的问题。当前知识库优先支持 ROI、转化率、运营增长、异常订单、退货、库存和客户购买行为分析。你可以换一个经营指标继续追问，我会基于上下文给出结构化建议。";
}

const getAIReplyPayload = (userInput: string, recentMessages: ChatMessage[]) => {
  const normalized = normalizeInput(userInput);
  const asksDouyinProfitDecline = ["抖音店铺", "抖音"].some((keyword) => normalized.includes(normalizeInput(keyword))) && ["利润下降", "利润下滑", "利润为什么", "真实利润下降"].some((keyword) =>
    normalized.includes(normalizeInput(keyword)),
  );
  const asksProfitDecline = ["利润下降", "利润下滑", "近期利润", "为什么利润", "利润为什么", "真实利润下降", "净利率下降"].some((keyword) =>
    normalized.includes(normalizeInput(keyword)),
  );

  if (asksDouyinProfitDecline) {
    return {
      id: "douyin-profit-decline-demo",
      question: "抖音店铺利润下降分析",
      keywords: ["抖音店铺", "利润下降"],
      reply:
        "抖音店铺利润下降的核心原因不是成交额不足，而是增长被投流、退款和售后履约成本同时吃掉。\n\n近 7 日抖音 GMV 仍保持增长，但广告消耗占比从 11.8% 升到 15.6%，高消耗素材组的 ROI 从 4.31 回落到 3.42。与此同时，直播间放量 SKU 的退款率升至 6.8%，售后咨询集中在“尺码不符、到货预期、赠品承诺”三类问题。\n\nAI 判断：当前抖音适合保留高转化素材继续投，但不能继续平均加预算。建议先冻结退款率高于 5% 的 SKU 新增投放，把预算迁移到 ROI 高于 4.0 且退款率低于 2.8% 的短视频素材组，并要求直播间同步修正承诺话术。预计 48 小时内可把投放消耗占比压回 13.2% 左右，税后利润率恢复到 9% 以上。",
      metrics: [
        { label: "抖音GMV", value: "+12.5%", tone: "success" },
        { label: "ROI回落", value: "3.42", tone: "warning" },
        { label: "退款率", value: "6.8%", tone: "danger" },
        { label: "利润缺口", value: "¥ 42,600", tone: "danger" },
      ],
      chart: [
        { label: "广告消耗", value: 15.6, tone: "warning" },
        { label: "退款损耗", value: 6.8, tone: "danger" },
        { label: "平台佣金", value: 4.2, tone: "primary" },
        { label: "履约售后", value: 5.6, tone: "warning" },
        { label: "税后利润", value: 8.4, tone: "success" },
      ],
      table: [
        { label: "立即冻结", value: "退款率 > 5% 的 6 个 SKU 新增预算" },
        { label: "预算迁移", value: "转向 ROI > 4.0 的短视频素材组" },
        { label: "直播修正", value: "统一赠品、尺码、到货承诺话术" },
        { label: "复盘窗口", value: "48 小时后复看 ROI 与退款率联动" },
      ],
    };
  }

  if (asksProfitDecline) {
    return {
      id: "profit-decline",
      question: "为什么近期利润下降？",
      keywords: ["利润下降"],
      reply:
        "近期利润下降不是单一销售问题，而是“成交增长质量变差”导致的税后利润被多项成本同步侵蚀。\n\n第一，退款侵蚀在上升。抖音与拼多多的放量商品带来更多订单，但其中一部分 SKU 的退款率和售后咨询同步抬升，成交额增长没有完全沉淀为有效收入。\n\n第二，投放成本扩张快于真实利润。短视频渠道 ROI 仍然可用，但部分素材组进入边际衰减期，点击成本上升、转化稳定性下降，导致广告消耗占比变高。\n\n第三，平台补贴和履约成本挤压净利率。拼多多订单量增加，但补贴、佣金、物流履约和售后补偿叠加后，单笔税后利润偏薄。\n\n我的判断是：当前不应只追 GMV，需要把经营目标从“继续放量”临时切换为“利润质量修复”。建议先冻结高退款 SKU 的新增预算，保留 ROI 高于 3.8 且退款率低于 2.5% 的计划；同时把低利润订单按平台拆分复盘，优先恢复淘宝税后利润款和抖音高转化素材组。",
      metrics: [
        { label: "退款侵蚀", value: "3.26%", tone: "warning" },
        { label: "投放消耗占比", value: "6.8%", tone: "primary" },
        { label: "税后净利率", value: "13.6%", tone: "success" },
        { label: "需压缩SKU", value: "6", tone: "danger" },
      ],
      table: [
        { label: "主要原因", value: "退款侵蚀 + 投放边际衰减" },
        { label: "高压平台", value: "拼多多 / 抖音部分素材组" },
        { label: "优先动作", value: "冻结高退款 SKU 新增预算" },
        { label: "修复目标", value: "税后净利率稳定在 13% 以上" },
      ],
    };
  }

  const matchedTemplate = findReplyTemplate(userInput);

  if (matchedTemplate) {
    return matchedTemplate;
  }

  const lastAiTopic = [...recentMessages].reverse().find((message) => message.role === "ai")?.text;
  const contextHint = lastAiTopic ? "我也会结合上一轮问题继续补充判断。" : "建议先从一个核心经营指标切入。";

  return {
    id: "default",
    question: userInput,
    keywords: [],
    reply: `${getAIReply(userInput)}${contextHint}`,
  };
};

const agentToneClassName = {
  primary: {
    text: "text-blue-600",
    border: "border-blue-200/70",
    bg: "bg-blue-50/65",
    glow: "from-blue-500/16",
    icon: BarChart3,
  },
  success: {
    text: "text-cyan-600",
    border: "border-cyan-200/70",
    bg: "bg-cyan-50/60",
    glow: "from-cyan-400/16",
    icon: TrendingUp,
  },
  warning: {
    text: "text-amber-600",
    border: "border-amber-200/80",
    bg: "bg-amber-50/55",
    glow: "from-amber-400/18",
    icon: AlertTriangle,
  },
  danger: {
    text: "text-rose-600",
    border: "border-rose-200/80",
    bg: "bg-rose-50/55",
    glow: "from-rose-400/18",
    icon: ShieldAlert,
  },
};

const bidPlatformStats = [
  { platform: "抖音", roi: "4.62", spend: "¥38,420", output: "¥177,501", advice: "加大投放", tone: "success" },
  { platform: "淘宝", roi: "3.94", spend: "¥24,860", output: "¥97,948", advice: "稳定承接", tone: "primary" },
  { platform: "京东", roi: "3.28", spend: "¥16,500", output: "¥54,120", advice: "小幅观察", tone: "primary" },
  { platform: "拼多多", roi: "2.41", spend: "¥18,640", output: "¥44,922", advice: "减少投放", tone: "warning" },
];

const TypewriterText = ({ text, onDone }: { text: string; onDone?: () => void }) => {
  const [visibleLength, setVisibleLength] = useState(0);
  const onDoneRef = useRef(onDone);

  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    setVisibleLength(0);
    if (!text) return;

    let current = 0;
    const timer = window.setInterval(() => {
      current += 1;
      setVisibleLength(current);
      if (current >= text.length) {
        window.clearInterval(timer);
        onDoneRef.current?.();
      }
    }, 24);

    return () => window.clearInterval(timer);
  }, [text]);

  return (
    <span>
      {text.slice(0, visibleLength)}
      {visibleLength < text.length && <span className="ml-0.5 inline-block w-1.5 h-3 align-[-2px] rounded-full bg-primary/70 animate-pulse" />}
    </span>
  );
};

const GlassCard = ({ className, children }: { className?: string; children: React.ReactNode }) => (
  <div className={cn("rounded-[24px] border border-blue-200/55 bg-white/68 shadow-[0_18px_50px_-32px_rgba(37,99,235,0.55)] backdrop-blur-2xl", className)}>
    {children}
  </div>
);

const AgentHeader = () => (
  <GlassCard className="relative mx-4 mt-4 overflow-hidden px-4 py-3">
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgba(59,130,246,0.16),transparent_34%),linear-gradient(135deg,rgba(255,255,255,0.76),rgba(239,248,255,0.62))]" />
    <div className="relative flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-2xl border border-blue-200/70 bg-white shadow-[0_12px_30px_-18px_rgba(37,99,235,0.75)]">
          <img src="/logo.png" alt="小八" className="h-11 w-11 object-contain" />
        </div>
        <div className="min-w-0">
          <div className="truncate text-[17px] font-bold tracking-tight text-slate-900">小八 · 运营分析师</div>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-[12px] text-slate-500">
            <span>正在监控 12 个经营任务</span>
            <span className="h-3 w-px bg-blue-200" />
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_0_4px_rgba(52,211,153,0.14)]" />
              在线
            </span>
          </div>
        </div>
      </div>
      <div className="hidden shrink-0 items-center gap-1.5 rounded-xl border border-blue-200/70 bg-blue-50/70 px-3 py-2 text-[12px] font-semibold text-blue-700 shadow-soft sm:inline-flex">
        <RefreshCw className="h-3.5 w-3.5" />
        数据同步 2 分钟前
      </div>
    </div>
  </GlassCard>
);

const PriorityTaskCard = ({ onAction }: { onAction: (action: string) => void }) => (
  <button
    type="button"
    className="agent-card-enter group relative min-h-[174px] overflow-hidden rounded-3xl border border-orange-200/80 bg-gradient-to-br from-white via-orange-50/55 to-white p-4 text-left shadow-[0_16px_40px_-30px_rgba(249,115,22,0.7)] transition-all hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-[0_22px_50px_-30px_rgba(249,115,22,0.75)]"
    onClick={() => onAction("生成高风险商品处理方案")}
  >
    <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-orange-300/18 blur-3xl" />
    <div className="relative flex items-start justify-between gap-3">
      <div className="grid h-12 w-12 place-items-center rounded-2xl border border-orange-200 bg-white/85 text-orange-500 shadow-soft">
        <ShieldAlert className="h-6 w-6" />
      </div>
      <span className="rounded-full border border-orange-200 bg-orange-50 px-2.5 py-1 text-[11px] font-semibold text-orange-600">高优先级</span>
    </div>
    <div className="relative mt-4 text-base font-bold text-slate-900">高风险商品处理方案</div>
    <div className="relative mt-2 text-[12px] leading-relaxed text-slate-600">检测到退款激增与异常订单，建议优先处理</div>
    <div className="relative mt-4 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-orange-400 px-4 py-2 text-[13px] font-semibold text-white shadow-[0_12px_24px_-16px_rgba(249,115,22,0.9)]">
      立即处理
      <ChevronRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
    </div>
  </button>
);

const SecondaryTaskCard = ({
  title,
  description,
  actionLabel,
  icon: Icon,
  onClick,
  delay,
}: {
  title: string;
  description: string;
  actionLabel: string;
  icon: typeof TrendingUp;
  onClick: () => void;
  delay: string;
}) => (
  <button
    type="button"
    className="agent-card-enter group min-h-[174px] rounded-3xl border border-blue-200/65 bg-white/58 p-4 text-left shadow-soft backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:border-blue-300/80 hover:bg-white/78 hover:shadow-[0_18px_42px_-28px_rgba(37,99,235,0.65)]"
    style={{ animationDelay: delay }}
    onClick={onClick}
  >
    <div className="grid h-12 w-12 place-items-center rounded-2xl border border-blue-200/60 bg-blue-50/85 text-blue-600 shadow-soft">
      <Icon className="h-6 w-6" />
    </div>
    <div className="mt-4 text-base font-bold text-slate-900">{title}</div>
    <div className="mt-2 min-h-[38px] text-[12px] leading-relaxed text-slate-600">{description}</div>
    <div className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-blue-200/80 bg-blue-50/80 px-3 py-2 text-[13px] font-semibold text-blue-700 transition group-hover:bg-blue-100/80">
      {actionLabel}
      <ChevronRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
    </div>
  </button>
);

const AiSuggestionPanel = ({
  status,
  onAction,
}: {
  status: BidWorkflowStatus;
  onAction: (action: string) => void;
}) => (
  <GlassCard className="agent-panel-enter relative mx-4 mt-4 overflow-hidden p-4">
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_12%,rgba(59,130,246,0.15),transparent_32%)]" />
    <div className="relative flex items-start justify-between gap-3">
      <div>
        <div className="flex items-center gap-2">
          <span className="h-6 w-1 rounded-full bg-blue-500" />
          <div>
            <div className="text-lg font-bold tracking-tight text-slate-900">{status === "idle" ? "今日 AI 经营建议" : "实时运行反馈"}</div>
            <div className="mt-1 text-[12px] leading-relaxed text-slate-600">
              {status === "idle" ? "小八已识别 3 个可执行动作，建议优先处理高风险事项" : "小八正在分析多平台 ROI、投放效率与预算动作"}
            </div>
          </div>
        </div>
      </div>
      {status === "idle" ? (
        <button type="button" className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-blue-200/70 bg-white/70 px-3 py-2 text-[12px] font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-50">
          全部建议
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      ) : (
        <span
          className={cn(
            "shrink-0 rounded-xl px-3 py-2 text-[12px] font-semibold",
            status === "running" ? "bg-amber-50 text-amber-600" : status === "success" ? "bg-cyan-50 text-cyan-700" : "bg-blue-50 text-blue-700"
          )}
        >
          {status === "running" ? "执行中" : status === "success" ? "已完成" : "待确认"}
        </span>
      )}
    </div>

    {status === "idle" ? (
      <div className="relative mt-5 grid gap-3 xl:grid-cols-[1.25fr_0.85fr_0.85fr]">
        <PriorityTaskCard onAction={onAction} />
        <SecondaryTaskCard
          title="调整投放出价"
          description="基于 ROI 表现，建议优化关键渠道出价策略"
          actionLabel="去调整"
          icon={TrendingUp}
          delay="90ms"
          onClick={() => onAction("调整抖音渠道投放出价")}
        />
        <SecondaryTaskCard
          title="制作统计报表"
          description="生成今日经营概览报表，掌握核心指标趋势"
          actionLabel="去生成"
          icon={PieChart}
          delay="160ms"
          onClick={() => onAction("制作今日经营统计报表")}
        />
      </div>
    ) : (
      <>
        <div className="relative mt-4 grid grid-cols-2 gap-2">
          {bidPlatformStats.map((item) => (
            <div key={item.platform} className="rounded-2xl border border-blue-200/55 bg-white/68 px-3 py-3 shadow-soft backdrop-blur-xl">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-900">{item.platform}</span>
                <span className="rounded-lg bg-blue-50 px-2 py-1 text-[10px] font-semibold text-blue-700">{item.advice}</span>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2 text-[10px] text-slate-500">
                <div>
                  ROI
                  <div className="text-sm font-bold text-slate-900">{item.roi}</div>
                </div>
                <div>
                  消耗
                  <div className="text-xs font-semibold text-slate-800">{item.spend}</div>
                </div>
                <div>
                  产出
                  <div className="text-xs font-semibold text-slate-800">{item.output}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="relative mt-3 rounded-2xl border border-blue-200/65 bg-blue-50/70 px-3 py-3 text-[12px] leading-relaxed text-slate-600">
          {status === "running" ? (
            <span className="flex items-center gap-2 text-amber-600">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              正在后台同步调整抖音高 ROI 计划与拼多多低效计划预算...
            </span>
          ) : status === "success" ? (
            <span className="font-semibold text-cyan-700">修改成功：抖音预算已上调，拼多多低效计划已降权，系统将继续观察 ROI 变化。</span>
          ) : (
            "建议加大抖音投放，保持淘宝稳定承接，减少拼多多低 ROI 计划预算。请在下方确认执行或要求数字员工修改方案。"
          )}
        </div>
      </>
    )}
  </GlassCard>
);

const quickQuestionIcons = [CircleDollarSign, Megaphone, ShieldQuestion];

const QuickQuestionPill = ({ question, index, onClick }: { question: string; index: number; onClick: () => void }) => {
  const Icon = quickQuestionIcons[index % quickQuestionIcons.length];

  return (
    <button
      type="button"
      className="group inline-flex min-w-0 items-center gap-2 rounded-2xl border border-blue-200/65 bg-white/58 px-3 py-2.5 text-left text-[12px] font-semibold text-blue-800 shadow-soft backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:bg-white/80 hover:shadow-[0_16px_36px_-26px_rgba(37,99,235,0.65)]"
      onClick={onClick}
    >
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-100">
        <Icon className="h-4 w-4" />
      </span>
      <span className="min-w-0 truncate">{question}</span>
    </button>
  );
};

const QuickQuestions = ({ onAsk }: { onAsk: (question: string) => void }) => (
  <div className="px-4 py-4">
    <div className="mb-3 flex items-center gap-2 text-[13px] font-bold text-slate-800">
      <Sparkles className="h-4 w-4 text-blue-500" />
      你可以继续追问
    </div>
    <div className="grid gap-2">
      {suggestedQuestions.map((template, index) => (
        <QuickQuestionPill key={template.id} question={template.question} index={index} onClick={() => onAsk(template.question)} />
      ))}
    </div>
  </div>
);

const UserMessageBubble = ({ text }: { text: string }) => (
  <div className="chat-user-enter flex justify-end">
    <div className="max-w-[86%]">
      <div className="flex items-end justify-end gap-2">
        <div className="rounded-[22px] rounded-br-md bg-gradient-to-br from-blue-500 via-blue-600 to-cyan-500 px-4 py-3 text-[13px] font-medium leading-relaxed text-white shadow-[0_18px_36px_-24px_rgba(37,99,235,0.95)]">
          {text}
        </div>
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-blue-100 bg-white text-slate-500 shadow-soft">
          <UserRound className="h-4 w-4" />
        </div>
      </div>
      <div className="mt-1 flex justify-end gap-1 text-[10px] text-slate-400">
        <span>10:32</span>
        <span className="font-semibold text-blue-500">已发送</span>
      </div>
    </div>
  </div>
);

const metricIconMap: Record<string, typeof AlertTriangle> = {
  异常订单: ClipboardList,
  退款激增: CircleDollarSign,
  物流延迟: Truck,
  支付失败: CreditCard,
};

const MetricCard = ({ metric, index }: { metric: ReplyMetric; index: number }) => {
  const tone = agentToneClassName[metric.tone ?? "primary"];
  const Icon = metricIconMap[metric.label] ?? tone.icon;

  return (
    <div className={cn("group relative overflow-hidden rounded-2xl border p-3 shadow-soft transition-all hover:-translate-y-0.5", tone.border, tone.bg)}>
      <div className={cn("absolute -right-6 -top-8 h-20 w-20 rounded-full bg-gradient-to-br to-transparent blur-2xl", tone.glow)} />
      <div className="relative flex items-start justify-between">
        <div className={cn("grid h-8 w-8 place-items-center rounded-xl bg-white/75", tone.text)}>
          <Icon className="h-4 w-4" />
        </div>
        <svg className="mt-3 h-7 w-14 opacity-65" viewBox="0 0 56 28" aria-hidden="true">
          <path d={`M2 ${20 - index * 2} C 10 ${22 - index} 14 ${12 + index} 22 ${15 - index} S 35 ${22 - index} 42 ${12 + index} 54 ${9 + index}`} fill="none" stroke="currentColor" strokeWidth="2" className={tone.text} strokeLinecap="round" />
        </svg>
      </div>
      <div className="relative mt-4 text-[12px] font-semibold text-slate-600">{metric.label}</div>
      <CountUpText className={cn("relative mt-1 text-3xl font-bold tracking-tight", tone.text)} value={metric.value} active duration={760} />
      {metric.value.match(/^\d+$/) && <span className="relative ml-1 text-[12px] font-semibold text-slate-500">起</span>}
    </div>
  );
};

const chartToneClassName: Record<ReplyChartPoint["tone"], string> = {
  primary: "from-blue-500 to-cyan-400",
  success: "from-teal-500 to-emerald-400",
  warning: "from-amber-500 to-orange-400",
  danger: "from-orange-500 to-rose-400",
};

const chartTextToneClassName: Record<ReplyChartPoint["tone"], string> = {
  primary: "text-blue-700",
  success: "text-teal-700",
  warning: "text-amber-700",
  danger: "text-orange-700",
};

const ReplyAnalysisChart = ({ points }: { points: ReplyChartPoint[] }) => {
  const maxValue = Math.max(...points.map((point) => point.value), 1);

  return (
    <div className="mt-4 rounded-2xl border border-blue-100/80 bg-white/70 p-3 shadow-soft">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-[13px] font-bold text-slate-900">利润侵蚀拆解</div>
          <div className="mt-0.5 text-[11px] text-slate-500">按抖音店铺近 7 日经营口径估算</div>
        </div>
        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-600">AI 图表</span>
      </div>
      <div className="mt-3 space-y-2.5">
        {points.map((point) => (
          <div key={point.label} className="grid grid-cols-[74px_1fr_48px] items-center gap-2 text-[11px]">
            <span className="font-semibold text-slate-600">{point.label}</span>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${chartToneClassName[point.tone]}`}
                style={{ width: `${Math.max(12, (point.value / maxValue) * 100)}%` }}
              />
            </div>
            <span className={`text-right font-bold ${chartTextToneClassName[point.tone]}`}>{point.value.toFixed(1)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const ActionButton = ({ icon: Icon, label, onClick }: { icon: typeof FileText; label: string; onClick: () => void }) => (
  <button
    type="button"
    className="group inline-flex min-w-0 items-center justify-center gap-2 rounded-2xl border border-blue-200/70 bg-white/62 px-3 py-3 text-[13px] font-semibold text-blue-800 shadow-soft backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50/80"
    onClick={onClick}
  >
    <Icon className="h-4 w-4 text-blue-600" />
    <span className="truncate">{label}</span>
    <ChevronRight className="h-4 w-4 text-blue-500 transition group-hover:translate-x-0.5" />
  </button>
);

const AiBriefingCard = ({
  message,
  isLatestAi,
  onAction,
  onAsk,
}: {
  message: ChatMessage;
  isLatestAi: boolean;
  onAction?: (action: ChatAction["value"]) => void;
  onAsk: (question: string) => void;
}) => {
  const [typingDone, setTypingDone] = useState(!isLatestAi);
  const isAbnormalBrief = message.metrics?.some((metric) => metric.label === "异常订单");

  useEffect(() => {
    setTypingDone(!isLatestAi);
  }, [isLatestAi, message.id]);

  return (
    <div className="chat-ai-enter flex items-start gap-2.5">
      <div className="mt-1 grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-2xl border border-blue-200/70 bg-white shadow-soft">
        <img src="/logo.png" alt="小八" className="h-8 w-8 object-contain" />
      </div>
      <GlassCard className="max-w-[92%] flex-1 overflow-hidden">
        <div className="p-4">
          <div className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-xl bg-blue-50 text-blue-600">
              <FileText className="h-4 w-4" />
            </div>
            <div className="text-base font-bold tracking-tight text-slate-900">{isAbnormalBrief ? "今日异常订单简报" : "AI 经营分析简报"}</div>
          </div>
          <div className="mt-3 whitespace-pre-wrap text-[13px] leading-relaxed text-slate-600">
            {isLatestAi && !typingDone ? <TypewriterText text={message.text} onDone={() => setTypingDone(true)} /> : message.text}
          </div>

          {typingDone && message.metrics && (
            <div className="mt-4 grid grid-cols-2 gap-3">
              {message.metrics.map((metric, index) => (
                <MetricCard key={`${message.id}-${metric.label}`} metric={metric} index={index} />
              ))}
            </div>
          )}

          {typingDone && message.chart && <ReplyAnalysisChart points={message.chart} />}

          {typingDone && message.table && (
            <div className="mt-4 overflow-hidden rounded-2xl border border-blue-100/80 bg-blue-50/45">
              {message.table.map((row) => (
                <div key={`${message.id}-${row.label}`} className="flex items-center justify-between gap-3 border-b border-blue-100/70 px-3 py-2.5 last:border-b-0">
                  <span className="text-[12px] text-slate-500">{row.label}</span>
                  <span className="text-right text-[12px] font-semibold text-slate-800">{row.value}</span>
                </div>
              ))}
            </div>
          )}

          {typingDone && message.actions && (
            <div className="mt-4 flex gap-2">
              {message.actions.map((action) => (
                <button
                  key={`${message.id}-${action.value}`}
                  type="button"
                  className={cn(
                    "flex-1 rounded-2xl px-3 py-2.5 text-[13px] font-semibold transition-all",
                    action.tone === "primary"
                      ? "bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-[0_14px_28px_-20px_rgba(37,99,235,0.9)] hover:shadow-[0_18px_36px_-20px_rgba(37,99,235,1)]"
                      : "border border-blue-200/80 bg-blue-50/70 text-blue-700 hover:bg-blue-100/70"
                  )}
                  onClick={() => onAction?.(action.value)}
                >
                  {action.label}
                </button>
              ))}
            </div>
          )}

          {typingDone && !message.actions && (
            <div className="mt-4 grid grid-cols-3 gap-2">
              <ActionButton icon={ListChecks} label="查看明细" onClick={() => onAsk("查看今日异常订单明细")} />
              <ActionButton icon={FileText} label="生成报告" onClick={() => onAsk("制作今日经营统计报表")} />
              <ActionButton icon={UserRound} label="分配给运营" onClick={() => onAsk("把异常订单分配给运营处理")} />
            </div>
          )}
        </div>
        <div className="border-t border-blue-100/80 bg-blue-50/45 px-4 py-2.5 text-center text-[11px] text-slate-400">
          数据来源于八爪鱼 AI 监控系统，仅供参考
        </div>
      </GlassCard>
    </div>
  );
};

const MessageBubble = ({
  message,
  isLatestAi,
  onAction,
  onAsk,
}: {
  message: ChatMessage;
  isLatestAi: boolean;
  onAction?: (action: ChatAction["value"]) => void;
  onAsk: (question: string) => void;
}) => {
  if (message.role === "user") return <UserMessageBubble text={message.text} />;

  return <AiBriefingCard message={message} isLatestAi={isLatestAi} onAction={onAction} onAsk={onAsk} />;
};

const AiThinkingCard = () => (
  <div className="chat-ai-enter flex items-start gap-2.5">
    <div className="mt-1 grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-2xl border border-blue-200/70 bg-white shadow-soft">
      <img src="/logo.png" alt="小八" className="h-8 w-8 object-contain" />
    </div>
    <div className="rounded-[20px] border border-blue-200/60 bg-white/70 px-3.5 py-3 shadow-soft backdrop-blur-[18px]">
      <div className="flex items-center gap-2 text-[12px] font-semibold text-blue-700">
        <Loader2 className="h-4 w-4 animate-spin" />
        小八正在分析经营数据
      </div>
      <div className="mt-2 flex items-center gap-1.5">
        {[0, 1, 2].map((index) => (
          <span
            key={index}
            className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-pulse"
            style={{ animationDelay: `${index * 160}ms` }}
          />
        ))}
      </div>
      <div className="mt-2 text-[11px] text-slate-500">正在读取利润、退款、投放和平台成本信号...</div>
    </div>
  </div>
);

const ConversationThread = ({
  messages,
  latestAiMessageId,
  isThinking,
  onAction,
  onAsk,
}: {
  messages: ChatMessage[];
  latestAiMessageId?: string;
  isThinking: boolean;
  onAction: (action: ChatAction["value"]) => void;
  onAsk: (question: string) => void;
}) => {
  const visibleMessages = messages.filter((message) => !message.id.startsWith("seed-"));

  if (!visibleMessages.length && !isThinking) return null;

  return (
    <section className="space-y-3 pb-2">
      <div className="flex items-center gap-2 text-[13px] font-bold text-slate-900">
        <Sparkles className="h-4 w-4 text-blue-500" />
        AI 经营问答
      </div>
      {visibleMessages.map((message) => (
        <MessageBubble
          key={message.id}
          message={message}
          isLatestAi={message.id === latestAiMessageId}
          onAction={onAction}
          onAsk={onAsk}
        />
      ))}
      {isThinking && <AiThinkingCard />}
    </section>
  );
};

const CompactAgentHeader = ({ onExpand }: { onExpand: () => void }) => (
  <div className="agent-header-idle relative z-10 px-5 pb-2 pt-5">
    <div className="relative flex items-center gap-3">
      <div className="agent-logo-clean relative grid h-[52px] w-[52px] shrink-0 place-items-center overflow-hidden rounded-full border border-white/40 bg-white shadow-[0_18px_36px_-20px_rgba(15,71,170,0.7)]">
        <img src="/logo-clean.png" alt="小八" className="relative h-11 w-11 object-contain" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[18px] font-bold tracking-tight text-white">小八 · 运营分析师</div>
        <div className="mt-1 flex items-center gap-2 text-[12px] font-semibold text-blue-50/90">
          <span className="pulse-dot h-2 w-2 shrink-0 rounded-full bg-emerald-300 shadow-[0_0_0_4px_rgba(52,211,153,0.18)]" />
          <span>在线</span>
          <span className="h-1 w-1 rounded-full bg-white/35" />
          <span>正在监控 12 个经营任务</span>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          className="grid h-9 w-9 place-items-center rounded-2xl border border-white/24 bg-white/10 text-white transition hover:bg-white/18"
          aria-label="展开工作台"
          popoverTarget="octopus-expanded-workbench"
          onPointerDown={(event) => {
            event.stopPropagation();
            onExpand();
          }}
          onClick={(event) => {
            event.stopPropagation();
            onExpand();
          }}
        >
          <Maximize2 className="h-4 w-4" />
        </button>
        <button type="button" className="grid h-9 w-9 place-items-center rounded-2xl border border-white/24 bg-white/10 text-white transition hover:bg-white/18" aria-label="关闭工作台">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  </div>
);

const SideSectionTitle = ({ children }: { children: React.ReactNode }) => (
  <div className="mb-2 text-[14px] font-bold tracking-tight text-white">{children}</div>
);

const riskRefundRows = [
  { sku: "高速氮化镓充电器", platform: "拼多多", refundRate: "7.6%", count: "8 起", amount: "¥12,800", signal: "低价活动后规格咨询集中", action: "暂停活动位并补充参数说明" },
  { sku: "智能摄像头 Mini", platform: "京东", refundRate: "6.2%", count: "5 起", amount: "¥8,400", signal: "安装指引不足导致退货", action: "补充安装视频并收窄投放" },
  { sku: "便携蓝牙音箱", platform: "京东", refundRate: "4.8%", count: "4 起", amount: "¥7,100", signal: "音质预期与详情页描述偏差", action: "重写详情页卖点与客服话术" },
  { sku: "人体工学键盘", platform: "淘宝", refundRate: "3.9%", count: "3 起", amount: "¥4,900", signal: "适配咨询偏多", action: "保留上架并加强售前问答" },
];

const maliciousRefundRows = [
  { type: "同地址多账号退款", platform: "拼多多", count: "3 组", confidence: "高", evidence: "收货地址、手机号后四位与下单设备指纹高度重合", action: "进入人工复核并限制极速退款" },
  { type: "仅退款频繁触发", platform: "京东", count: "5 起", confidence: "中高", evidence: "签收后 2 小时内重复发起仅退款，理由高度相似", action: "要求补充凭证并同步客服备注" },
  { type: "异常物流轨迹", platform: "淘宝", count: "4 起", confidence: "中", evidence: "退货单号揽收地与下单常用地不一致", action: "延后自动退款，等待仓库质检" },
];

const RiskWarningReportOverlay = ({ onClose }: { onClose: () => void }) => (
  <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/18 p-4" role="dialog" aria-modal="true" aria-label="高风险商品预警报告" onClick={onClose}>
    <div className="max-h-[86vh] w-full max-w-[980px] overflow-y-auto rounded-[24px] border border-blue-200 bg-white p-5 shadow-[0_28px_80px_-36px_rgba(15,23,42,0.55)]" onClick={(event) => event.stopPropagation()}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-orange-500 to-blue-500 text-white shadow-[0_16px_34px_-22px_rgba(37,99,235,0.9)]">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-orange-600">高优先级 · 商品风险预警</div>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">高风险商品处理分析报告</h2>
            <p className="mt-1 text-[12px] leading-relaxed text-slate-600">统计口径为今日实时经营数据，重点识别退款率上升、高退款 SKU、疑似恶意退款与物流异常。</p>
          </div>
        </div>
        <button type="button" className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-blue-100 bg-white text-slate-500 shadow-sm transition hover:border-blue-200 hover:text-slate-900" aria-label="关闭高风险商品预警报告" onClick={onClose}>
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-5 grid grid-cols-4 gap-2.5">
        {[
          ["综合风险等级", "高", "text-orange-600"],
          ["退款激增", "24 起", "text-red-600"],
          ["疑似恶意退款", "6 起", "text-orange-600"],
          ["退款损耗", "¥35,800", "text-slate-900"],
        ].map(([label, value, tone]) => (
          <div key={label} className="rounded-2xl border border-blue-100 bg-blue-50 p-3">
            <div className="text-[10px] font-semibold text-slate-500">{label}</div>
            <div className={cn("mt-1 text-xl font-bold", tone)}>{value}</div>
          </div>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-[1.05fr_0.95fr] gap-3">
        <section className="rounded-2xl border border-orange-200 bg-orange-50 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">退款率预警</h3>
              <p className="mt-1 text-[11px] text-slate-600">全店退款率 3.6%，拼多多与京东部分 SKU 高于 4.5% 预警线。</p>
            </div>
            <span className="rounded-full bg-white px-2 py-1 text-[10px] font-bold text-orange-600 shadow-sm">需当天处理</span>
          </div>
          <div className="mt-3 space-y-2">
            {[
              ["拼多多", "5.9%", "高于阈值 1.4pt", "bg-red-500"],
              ["京东", "4.7%", "高于阈值 0.2pt", "bg-orange-500"],
              ["淘宝", "3.1%", "正常波动", "bg-blue-500"],
              ["抖音", "2.6%", "低于阈值", "bg-cyan-500"],
            ].map(([platform, rate, desc, bar]) => (
              <div key={platform} className="grid grid-cols-[54px_54px_1fr] items-center gap-2 text-xs">
                <span className="font-bold text-slate-800">{platform}</span>
                <span className="font-bold text-slate-950">{rate}</span>
                <span className="relative h-2 overflow-hidden rounded-full bg-white">
                  <span className={cn("absolute inset-y-0 left-0 rounded-full", bar)} style={{ width: rate === "5.9%" ? "86%" : rate === "4.7%" ? "68%" : rate === "3.1%" ? "45%" : "38%" }} />
                </span>
                <span className="col-start-3 text-[10px] text-slate-500">{desc}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-blue-200 bg-blue-50 p-4">
          <h3 className="text-sm font-bold text-slate-900">AI 处置建议</h3>
          <div className="mt-3 space-y-2 text-[12px] leading-relaxed text-slate-700">
            <div className="rounded-xl bg-white p-2.5 shadow-sm"><b>1.</b> 前 3 个高退款 SKU 先暂停低价活动位，保留自然搜索流量。</div>
            <div className="rounded-xl bg-white p-2.5 shadow-sm"><b>2.</b> 疑似恶意退款订单关闭自动通过，统一进入人工复核队列。</div>
            <div className="rounded-xl bg-white p-2.5 shadow-sm"><b>3.</b> 京东安装类 SKU 补齐视频说明后再恢复计划投放。</div>
          </div>
        </section>
      </div>

      <section className="mt-4 overflow-hidden rounded-2xl border border-blue-100 bg-white">
        <div className="grid grid-cols-[1.15fr_0.62fr_0.52fr_0.52fr_0.7fr_1fr] gap-2 bg-slate-50 px-3 py-2.5 text-[10px] font-bold text-slate-500">
          <div>高退款 SKU</div>
          <div>来源平台</div>
          <div>退款率</div>
          <div>次数</div>
          <div>损耗金额</div>
          <div>建议动作</div>
        </div>
        <div className="divide-y divide-blue-50">
          {riskRefundRows.map((row, index) => (
            <div key={row.sku} className="grid grid-cols-[1.15fr_0.62fr_0.52fr_0.52fr_0.7fr_1fr] gap-2 px-3 py-3 text-[12px]">
              <div className="min-w-0">
                <div className={cn("truncate font-bold", index < 3 ? "text-red-600" : "text-slate-900")}>{index + 1}. {row.sku}</div>
                <div className="mt-0.5 truncate text-[10px] text-slate-500">{row.signal}</div>
              </div>
              <div className="font-semibold text-slate-700">{row.platform}</div>
              <div className={cn("font-bold", index < 3 ? "text-red-600" : "text-orange-600")}>{row.refundRate}</div>
              <div className="font-semibold text-slate-700">{row.count}</div>
              <div className="font-semibold text-slate-900">{row.amount}</div>
              <div className="text-slate-600">{row.action}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-4 rounded-2xl border border-red-100 bg-red-50 p-4">
        <h3 className="text-sm font-bold text-slate-900">恶意退款识别</h3>
        <div className="mt-3 grid gap-2">
          {maliciousRefundRows.map((row) => (
            <div key={row.type} className="grid grid-cols-[0.85fr_0.45fr_0.45fr_1.25fr_1fr] gap-2 rounded-xl bg-white p-2.5 text-[11px] shadow-sm">
              <div className="font-bold text-slate-900">{row.type}</div>
              <div>{row.platform}</div>
              <div className="font-bold text-red-600">{row.count} · {row.confidence}</div>
              <div className="text-slate-600">{row.evidence}</div>
              <div className="text-slate-700">{row.action}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  </div>
);

const PrioritySideCard = ({
  onAction,
  onOpenReport,
  status,
  elapsedSeconds,
}: {
  onAction: (action: string) => void;
  onOpenReport: () => void;
  status: RiskWorkflowStatus;
  elapsedSeconds: number;
}) => {
  if (status !== "idle") {
    const meta = {
      scanning: {
        badge: "扫描中",
        title: "AI 正在接管处理",
        desc: "正在核验退款、物流、支付与商品曝光证据链。",
        progress: 34,
      },
      executing: {
        badge: "执行中",
        title: "自动处理流程执行中",
        desc: "正在执行商品降权、订单分诊和运营任务分配。",
        progress: 72,
      },
      success: {
        badge: "已完成",
        title: "高风险处理结果报告",
        desc: "已完成降权、分诊、复盘报告生成。",
        progress: 100,
      },
    }[status];
    const steps = [
      { label: "核验证据链", done: status !== "scanning" },
      { label: "执行风控动作", done: status === "success" },
      { label: "生成复盘报告", done: status === "success" },
    ];

    return (
      <section className="relative overflow-hidden rounded-[20px] border border-blue-200/70 bg-white/76 p-3.5 shadow-[0_14px_34px_-24px_rgba(38,100,190,0.72)] backdrop-blur-[18px]">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-400/60 to-transparent" />
        <div className="absolute -right-10 -top-12 h-28 w-28 rounded-full bg-blue-300/16 blur-3xl" />
        <div className="relative flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-2.5">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-blue-200/70 bg-blue-50 text-blue-600 shadow-soft">
              {status === "success" ? <ListChecks className="h-[18px] w-[18px]" /> : <Loader2 className="h-[18px] w-[18px] animate-spin" />}
            </div>
            <div className="min-w-0">
              <div className="text-[15px] font-bold text-slate-900">{meta.title}</div>
              <div className="mt-1 text-[12px] leading-relaxed text-slate-600">{meta.desc}</div>
            </div>
          </div>
          <span className={cn("shrink-0 rounded-full border px-2 py-1 text-[10px] font-bold", status === "success" ? "border-cyan-200 bg-cyan-50 text-cyan-700" : "border-blue-200 bg-blue-50 text-blue-700")}>
            {meta.badge}
          </span>
        </div>

        <div className="relative mt-3 flex items-center justify-between text-[10px] font-semibold text-slate-500">
          <span>执行进度</span>
          <span>已执行 {elapsedSeconds}s</span>
        </div>
        <div className="relative mt-1.5 h-2 overflow-hidden rounded-full bg-blue-50">
          <div className="h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-blue-500 transition-all duration-700" style={{ width: `${meta.progress}%` }} />
        </div>

        <div className="relative mt-3 grid grid-cols-3 gap-1.5">
          {steps.map((step, index) => (
            <div key={step.label} className={cn("rounded-2xl border px-2 py-2 text-center transition-all", step.done ? "border-cyan-200 bg-cyan-50/70 text-cyan-700" : index === 0 || status === "executing" ? "border-blue-200 bg-blue-50/60 text-blue-700" : "border-blue-100 bg-white/58 text-slate-400")}>
              <div className="mx-auto grid h-5 w-5 place-items-center rounded-full bg-white/70 text-[10px] font-bold">{step.done ? "✓" : index + 1}</div>
              <div className="mt-1 truncate text-[10px] font-semibold">{step.label}</div>
            </div>
          ))}
        </div>

        {status === "success" && (
          <div className="relative mt-3 space-y-2 rounded-2xl border border-cyan-200/60 bg-cyan-50/55 px-3 py-2.5">
            <div className="text-[12px] font-bold text-slate-900">处理结果</div>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                ["SKU 降权", "6 个"],
                ["订单分配", "51 起"],
                ["报告草稿", "已生成"],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-white/70 px-2 py-1.5 text-center">
                  <div className="text-[9px] text-slate-500">{label}</div>
                  <div className="mt-0.5 text-[12px] font-bold text-blue-700">{value}</div>
                </div>
              ))}
            </div>
            <div className="text-[11px] leading-relaxed text-slate-600">已暂停高退款商品新增曝光，并生成异常复盘报告草稿。</div>
          </div>
        )}
      </section>
    );
  }

  return (
  <section className="risk-side-idle ai-task-card ai-task-card-primary bz-card-hover rounded-[24px] border border-white/70 bg-white/[0.92] p-4 shadow-[0_16px_40px_rgba(20,95,180,0.16)] backdrop-blur-[22px]">
    <div className="flex items-start justify-between gap-2">
      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-orange-200/75 bg-orange-50 text-orange-500 shadow-soft">
        <ShieldAlert className="h-5 w-5" />
      </div>
      <span className="risk-badge-idle rounded-full border border-orange-200 bg-orange-50/80 px-2 py-1 text-[10px] font-semibold text-orange-600">高优先级</span>
    </div>
    <div className="mt-3 text-[17px] font-bold text-slate-900">高风险商品处理方案</div>
    <div className="mt-1.5 text-[13px] leading-relaxed text-slate-600">检测到退款激增与异常订单，建议优先处理</div>
    <div className="mt-3 flex flex-wrap gap-1.5">
      {["退款损耗上升", "物流异常增加"].map((tag) => (
        <span key={tag} className="rounded-full border border-orange-100 bg-white/66 px-2 py-1 text-[10px] font-medium text-orange-700">
          {tag}
        </span>
      ))}
    </div>
    <div className="mt-4 flex items-center justify-between gap-3">
      <button
        type="button"
        className="inline-flex items-center gap-1 text-[12px] font-bold text-blue-700 transition hover:text-blue-900"
        onClick={onOpenReport}
      >
        查看详情
        <ChevronRight className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        className="idle-action-sweep inline-flex min-w-[132px] items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2.5 text-[13px] font-bold text-white shadow-[0_14px_30px_-20px_rgba(37,99,235,0.86)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_34px_-20px_rgba(37,99,235,0.9)]"
        onClick={() => onAction("生成高风险商品处理方案")}
      >
        立即处理
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  </section>
  );
};

const OtherSuggestionList = ({ onAction }: { onAction: (action: string) => void }) => {
  const items = [
    { title: "投放效果优化建议", desc: "ROI 较低的渠道可调整出价策略", icon: Megaphone, action: "调整抖音渠道投放出价", cta: "查看建议", tone: "blue" },
    { title: "生成经营日报", desc: "汇总今日成交、退款、利润与风险", icon: FileText, action: "制作今日经营统计报表", cta: "立即生成", tone: "green" },
  ];

  return (
    <section>
      <div className="space-y-3.5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.title}
              type="button"
              className="side-suggestion-idle ai-task-card group flex w-full items-center gap-3 rounded-[22px] border border-white/45 bg-white/[0.82] px-3.5 py-3 text-left shadow-[0_12px_30px_rgba(20,95,180,0.10)] backdrop-blur-[18px] transition hover:-translate-y-0.5 hover:border-white/75 hover:bg-white/90"
              onClick={() => onAction(item.action)}
            >
              <span className={cn("side-icon-breath grid h-10 w-10 shrink-0 place-items-center rounded-full", item.tone === "green" ? "bg-emerald-50 text-emerald-600" : "bg-blue-50 text-blue-600")}>
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold text-slate-800">{item.title}</span>
                <span className="mt-0.5 block truncate text-[11px] text-slate-500">{item.desc}</span>
              </span>
              <span className="shrink-0 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700">{item.cta}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
};

const CompactQuickQuestions = ({ onAsk }: { onAsk: (question: string) => void }) => {
  const questions = [
    { label: "今天利润被谁吃掉了？", query: "今天利润被谁吃掉了？" },
    { label: "哪个渠道 ROI 最低？", query: "哪个渠道 ROI 最低？" },
    { label: "哪些商品需要止损？", query: "哪些商品需要止损？" },
    { label: "如何提升净利率？", query: "如何提升净利率？" },
  ];

  return (
    <section>
      <div className="mb-2 flex items-center justify-between gap-3">
        <SideSectionTitle>你可以问小八</SideSectionTitle>
        <button type="button" className="mb-2 inline-flex items-center gap-1 text-[11px] font-semibold text-white/82 transition hover:text-white">
          <RefreshCw className="h-3 w-3" />
          换一批
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {questions.map((item) => (
            <button
              key={item.label}
              type="button"
              className="quick-pill-idle group flex min-h-10 w-full items-center justify-center rounded-full border border-white/45 bg-white/[0.24] px-3 py-2 text-center text-[12px] font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_24px_rgba(15,71,170,0.10)] backdrop-blur-[18px] transition hover:-translate-y-0.5 hover:border-white/70 hover:bg-white/32"
              onClick={() => onAsk(item.query)}
            >
              <span className="min-w-0 truncate">{item.label}</span>
            </button>
        ))}
      </div>
    </section>
  );
};

const WorkflowMiniCard = ({ status, onAction }: { status: BidWorkflowStatus; onAction: (action: ChatAction["value"]) => void }) => {
  if (status === "idle") return null;

  return (
    <section className="rounded-[20px] border border-blue-200/60 bg-white/70 p-3.5 shadow-[0_12px_32px_-24px_rgba(38,100,190,0.6)] backdrop-blur-[18px]">
      <div className="flex items-center justify-between gap-2">
        <div className="text-[13px] font-bold text-slate-900">投放任务反馈</div>
        <span className={cn("rounded-full px-2 py-1 text-[10px] font-semibold", status === "running" ? "bg-amber-50 text-amber-600" : status === "success" ? "bg-cyan-50 text-cyan-700" : "bg-blue-50 text-blue-700")}>
          {status === "running" ? "执行中" : status === "success" ? "已完成" : "待确认"}
        </span>
      </div>
      <div className="mt-2 text-[12px] leading-relaxed text-slate-600">
        {status === "running"
          ? "正在同步抖音高 ROI 计划与拼多多低效计划预算。"
          : status === "success"
            ? "修改成功，系统将继续观察 ROI 与退款率变化。"
            : "建议加大抖音投放，减少拼多多低 ROI 计划预算。"}
      </div>
      {status === "review" && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button type="button" className="rounded-2xl bg-gradient-to-r from-blue-500 to-cyan-500 px-3 py-2 text-[12px] font-semibold text-white" onClick={() => onAction("confirm-bid")}>
            确认执行
          </button>
          <button type="button" className="rounded-2xl border border-blue-200 bg-blue-50/70 px-3 py-2 text-[12px] font-semibold text-blue-700" onClick={() => onAction("revise-bid")}>
            修改方案
          </button>
        </div>
      )}
    </section>
  );
};

const RiskExecutionCard = ({ status }: { status: RiskWorkflowStatus }) => {
  if (status === "idle") return null;

  const statusMeta = {
    scanning: {
      title: "风险处理已启动",
      desc: "小八正在核验退款、物流与异常订单证据链。",
      badge: "扫描中",
      progress: "42%",
      tone: "text-blue-700 bg-blue-50 border-blue-200/70",
    },
    executing: {
      title: "正在自动执行处理",
      desc: "已进入商品限流、订单分诊与运营任务分配流程。",
      badge: "执行中",
      progress: "76%",
      tone: "text-orange-700 bg-orange-50 border-orange-200/80",
    },
    success: {
      title: "处理动作已完成",
      desc: "高风险商品已降权观察，异常订单已分配给运营复核。",
      badge: "已完成",
      progress: "100%",
      tone: "text-cyan-700 bg-cyan-50 border-cyan-200/80",
    },
  }[status];

  const steps = [
    { label: "核验异常订单", icon: ShieldAlert, active: true, done: status !== "scanning" },
    { label: "冻结高风险曝光", icon: TrendingUp, active: status !== "scanning", done: status === "success" },
    { label: "生成复盘任务", icon: FileText, active: status === "success", done: status === "success" },
  ];

  return (
    <section className="relative overflow-hidden rounded-[20px] border border-blue-200/60 bg-white/72 p-3.5 shadow-[0_14px_34px_-24px_rgba(38,100,190,0.68)] backdrop-blur-[18px]">
      <div className="absolute -right-10 -top-12 h-28 w-28 rounded-full bg-blue-300/16 blur-3xl" />
      <div className="relative flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-2xl border border-blue-200/70 bg-blue-50 text-blue-600 shadow-soft">
            {status === "success" ? <ListChecks className="h-[18px] w-[18px]" /> : <Loader2 className="h-[18px] w-[18px] animate-spin" />}
          </div>
          <div className="min-w-0">
            <div className="text-[14px] font-bold text-slate-900">{statusMeta.title}</div>
            <div className="mt-1 text-[12px] leading-relaxed text-slate-600">{statusMeta.desc}</div>
          </div>
        </div>
        <span className={`shrink-0 rounded-full border px-2 py-1 text-[10px] font-bold ${statusMeta.tone}`}>{statusMeta.badge}</span>
      </div>

      <div className="relative mt-3 h-1.5 overflow-hidden rounded-full bg-blue-50">
        <div className="h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-blue-500 transition-all duration-700" style={{ width: statusMeta.progress }} />
      </div>

      <div className="relative mt-3 grid grid-cols-3 gap-1.5">
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <div
              key={step.label}
              className={cn(
                "rounded-2xl border px-2 py-2 text-center transition-all",
                step.active ? "border-blue-200/70 bg-blue-50/60 text-blue-700" : "border-blue-100/70 bg-white/54 text-slate-400",
                step.done && "border-cyan-200/80 bg-cyan-50/60 text-cyan-700",
              )}
            >
              <Icon className="mx-auto h-4 w-4" />
              <div className="mt-1 truncate text-[10px] font-semibold">{step.label}</div>
            </div>
          );
        })}
      </div>

      {status === "success" && (
        <div className="relative mt-3 rounded-2xl border border-cyan-200/60 bg-cyan-50/50 px-3 py-2 text-[11px] leading-relaxed text-slate-600">
          已完成 3 项动作：暂停 6 个高退款 SKU 新增曝光、分配 24 起退款激增订单、生成异常复盘报告草稿。
        </div>
      )}
    </section>
  );
};

const RecentAnalysisSummary = ({ onExpand, onAsk }: { onExpand: () => void; onAsk: (question: string) => void }) => (
  <section className="recent-analysis-idle bz-card-hover rounded-[22px] border border-blue-200/60 bg-white/78 p-4 shadow-[0_18px_42px_-28px_rgba(38,100,190,0.7)] backdrop-blur-[18px]">
    <div className="flex items-center justify-between gap-2">
      <SideSectionTitle>最近分析</SideSectionTitle>
      <span className="mb-2 rounded-full bg-blue-50 px-2 py-1 text-[10px] font-semibold text-blue-700">已完成</span>
    </div>
    <div className="analysis-number-pulse flex items-end justify-between gap-3 rounded-2xl border border-blue-100/80 bg-gradient-to-br from-blue-50 via-white to-sky-50 px-4 py-3">
      <div>
        <div className="text-[11px] font-semibold text-slate-500">异常订单</div>
        <div className="mt-0.5 text-[42px] leading-none font-bold tracking-tight text-blue-600">57</div>
      </div>
      <span className="pb-1 text-[12px] font-semibold text-slate-500">起</span>
    </div>
    <div className="mt-3 grid grid-cols-3 gap-1.5">
      {[
        ["退款激增", "24"],
        ["物流延迟", "18"],
        ["支付失败", "9"],
      ].map(([label, value]) => (
        <div key={label} className="rounded-2xl border border-blue-100/70 bg-white px-2 py-2 text-center shadow-sm">
          <div className="truncate text-[10px] text-slate-500">{label}</div>
          <div className="mt-0.5 text-lg font-bold text-slate-800">{value}</div>
        </div>
      ))}
    </div>
    <div className="mt-3 text-[13px] font-semibold leading-relaxed text-slate-700">建议优先处理退款与物流异常订单。</div>
    <div className="mt-3 grid grid-cols-2 gap-2">
      <button type="button" className="idle-action-sweep rounded-2xl bg-gradient-to-r from-blue-500 to-cyan-500 px-3 py-2 text-[12px] font-semibold text-white shadow-[0_12px_26px_-18px_rgba(37,99,235,0.82)] transition hover:-translate-y-0.5" onClick={onExpand}>
        查看完整分析
      </button>
      <button type="button" className="rounded-2xl border border-blue-200/80 bg-white px-3 py-2 text-[12px] font-semibold text-blue-700 shadow-soft transition hover:border-blue-300 hover:bg-blue-50/70" onClick={() => onAsk("制作今日经营统计报表")}>
        生成报告
      </button>
    </div>
  </section>
);

const LatestReplySummary = ({ messages }: { messages: ChatMessage[] }) => {
  const lastUser = [...messages].reverse().find((message) => message.role === "user" && message.id !== "seed-user");
  const lastAi = [...messages].reverse().find((message) => message.role === "ai" && message.id !== "seed-ai");

  if (!lastUser || !lastAi) return null;

  return (
    <section className="rounded-[20px] border border-blue-200/50 bg-white/58 p-3 shadow-soft backdrop-blur-[18px]">
      <div className="text-[12px] font-bold text-slate-800">最近回复</div>
      <div className="mt-2 truncate rounded-2xl bg-blue-500 px-3 py-2 text-[12px] font-medium text-white">{lastUser.text}</div>
      <div className="mt-2 line-clamp-3 text-[12px] leading-relaxed text-slate-600">{lastAi.text}</div>
    </section>
  );
};

const ExpandedWorkbenchOverlay = ({
  messages,
  latestAiMessageId,
  isThinking,
  bidWorkflowStatus,
  riskWorkflowStatus,
  riskElapsedSeconds,
  onClose,
  onAction,
  onMessageAction,
  onAsk,
  onOpenRiskReport,
}: {
  messages: ChatMessage[];
  latestAiMessageId?: string;
  isThinking: boolean;
  bidWorkflowStatus: BidWorkflowStatus;
  riskWorkflowStatus: RiskWorkflowStatus;
  riskElapsedSeconds: number;
  onClose: () => void;
  onAction: (action: string) => void;
  onMessageAction: (action: ChatAction["value"]) => void;
  onAsk: (question: string) => void;
  onOpenRiskReport: () => void;
}) => {
  const [expandedInput, setExpandedInput] = useState("");
  const [isComposingExpanded, setIsComposingExpanded] = useState(false);

  const submitExpandedInput = (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    const nextInput = expandedInput.trim();
    if (!nextInput) return;
    onAsk(nextInput);
    setExpandedInput("");
  };

  const expandedChips = [
    { label: "查利润", query: "今天扣除税款后的真实利润是多少？" },
    { label: "做报表", query: "制作今日经营统计报表" },
    { label: "盯投放", query: "调整抖音渠道投放出价" },
    { label: "看风险", query: "今天最大的经营风险是什么？" },
  ];

  return (
    <div
      id="octopus-expanded-workbench"
      popover="auto"
      className="z-[70]"
      role="dialog"
      aria-modal="true"
      aria-label="小八 AI 工作台"
    >
      <div className="octopus-expanded-card flex h-full min-h-0 flex-col overflow-hidden rounded-[28px] border border-blue-200 bg-white shadow-[0_34px_100px_-44px_rgba(15,23,42,0.58)]">
        <div className="flex items-center justify-between gap-4 border-b border-blue-100 bg-white px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-soft">
              <img src="/logo.png" alt="小八" className="h-11 w-11 object-contain" />
            </div>
            <div className="min-w-0">
              <div className="text-xl font-bold tracking-tight text-slate-950">小八 · 运营分析工作台</div>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>宽版视图已展开到左侧菜单边界</span>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span>实时同步 12 个经营任务</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-blue-100 bg-blue-50 text-blue-700 transition hover:border-blue-200 hover:bg-blue-100"
            aria-label="收起工作台"
            popoverTarget="octopus-expanded-workbench"
            popoverTargetAction="hide"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-[minmax(330px,0.85fr)_minmax(460px,1.28fr)_minmax(300px,0.72fr)] gap-4 overflow-hidden bg-gradient-to-br from-blue-50 via-white to-sky-50 p-4">
          <div className="min-h-0 space-y-4 overflow-y-auto pr-1 scrollbar-thin">
            <section>
              <SideSectionTitle>今日优先处理</SideSectionTitle>
              <PrioritySideCard
                onAction={onAction}
                onOpenReport={onOpenRiskReport}
                status={riskWorkflowStatus}
                elapsedSeconds={riskElapsedSeconds}
              />
            </section>
            <WorkflowMiniCard status={bidWorkflowStatus} onAction={onMessageAction} />
            <OtherSuggestionList onAction={onAction} />
          </div>

          <div className="flex min-h-0 flex-col overflow-hidden rounded-[24px] border border-blue-100 bg-white shadow-soft">
            <div className="flex items-center justify-between gap-3 border-b border-blue-50 px-4 py-3">
              <div>
                <div className="text-base font-bold text-slate-950">经营问答与任务记录</div>
                <div className="mt-0.5 text-xs text-slate-500">展开后保留完整上下文，方便连续追问和复盘。</div>
              </div>
              <span className="rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold text-blue-700">宽版对话</span>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 scrollbar-thin">
              <ConversationThread
                messages={messages}
                latestAiMessageId={latestAiMessageId}
                isThinking={isThinking}
                onAction={onMessageAction}
                onAsk={onAsk}
              />
            </div>
            <form onSubmit={submitExpandedInput} className="border-t border-blue-50 bg-white px-4 py-3">
              <div className="mb-2 flex flex-wrap items-center gap-1.5 text-[12px] text-slate-500">
                {expandedChips.map((chip, index) => (
                  <button
                    key={chip.label}
                    type="button"
                    className="rounded-full border border-blue-100 bg-white px-3 py-1 text-[11px] font-medium text-slate-600 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                    onClick={() => (index === 2 ? onAction(chip.query) : onAsk(chip.query))}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
              <div className="rounded-[22px] border border-blue-200 bg-white p-2 shadow-[0_16px_36px_-28px_rgba(37,99,235,0.72)] transition-all focus-within:border-blue-400">
                <div className="flex items-end gap-2">
                  <button type="button" className="grid h-9 w-9 shrink-0 place-items-center rounded-2xl text-slate-500 transition hover:bg-blue-50 hover:text-blue-600" aria-label="添加附件">
                    <Paperclip className="h-4 w-4" />
                  </button>
                  <input
                    value={expandedInput}
                    onChange={(event) => setExpandedInput(event.target.value)}
                    onCompositionStart={() => setIsComposingExpanded(true)}
                    onCompositionEnd={() => setIsComposingExpanded(false)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" && !event.shiftKey && !isComposingExpanded) {
                        event.preventDefault();
                        submitExpandedInput();
                      }
                    }}
                    placeholder="向小八下达任务，或继续追问经营数据"
                    className="min-w-0 flex-1 bg-transparent py-2 text-[13px] text-slate-800 outline-none placeholder:text-slate-400"
                  />
                  <button type="button" className="grid h-9 w-9 shrink-0 place-items-center rounded-2xl text-slate-500 transition hover:bg-blue-50 hover:text-blue-600" aria-label="语音输入">
                    <Mic className="h-4 w-4" />
                  </button>
                  <button
                    type="submit"
                    disabled={!expandedInput.trim()}
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue-500 via-blue-600 to-cyan-500 text-white shadow-[0_14px_30px_-18px_rgba(37,99,235,0.95)] transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-45"
                    aria-label="发送消息"
                  >
                    <Send className="h-[18px] w-[18px]" />
                  </button>
                </div>
              </div>
            </form>
          </div>

          <div className="min-h-0 space-y-4 overflow-y-auto pr-1 scrollbar-thin">
            <CompactQuickQuestions onAsk={onAsk} />
            <RecentAnalysisSummary onExpand={() => undefined} onAsk={onAsk} />
            <section className="rounded-[20px] border border-blue-100 bg-white p-4 shadow-soft">
              <div className="text-[15px] font-bold tracking-tight text-slate-900">工作台视图</div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {[
                  ["任务面板", "已展开"],
                  ["对话区域", "宽版"],
                  ["风险报告", "可查看"],
                  ["版面边界", "左菜单"],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-2xl border border-blue-50 bg-blue-50 px-3 py-2">
                    <div className="text-[10px] text-slate-500">{label}</div>
                    <div className="mt-1 text-sm font-bold text-blue-700">{value}</div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ChatPanel = () => {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [isComposing, setIsComposing] = useState(false);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [bidWorkflowStatus, setBidWorkflowStatus] = useState<BidWorkflowStatus>("idle");
  const [riskWorkflowStatus, setRiskWorkflowStatus] = useState<RiskWorkflowStatus>("idle");
  const [riskElapsedSeconds, setRiskElapsedSeconds] = useState(0);
  const [isRiskReportOpen, setIsRiskReportOpen] = useState(false);
  const [isWorkbenchExpanded, setIsWorkbenchExpanded] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const bidTimerRef = useRef<number | null>(null);
  const bidResetTimerRef = useRef<number | null>(null);
  const riskStageTimerRef = useRef<number | null>(null);
  const riskFinishTimerRef = useRef<number | null>(null);
  const riskElapsedTimerRef = useRef<number | null>(null);
  const qaTimerRef = useRef<number | null>(null);
  const preserveTaskCardScrollRef = useRef(false);

  const latestAiMessageId = useMemo(() => [...messages].reverse().find((message) => message.role === "ai")?.id, [messages]);

  useEffect(() => {
    if (preserveTaskCardScrollRef.current) {
      preserveTaskCardScrollRef.current = false;
      return;
    }

    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isAiThinking]);

  useEffect(() => {
    const expandWorkbench = () => setIsWorkbenchExpanded(true);
    window.addEventListener("octopus:expand-workbench", expandWorkbench);
    return () => window.removeEventListener("octopus:expand-workbench", expandWorkbench);
  }, []);

  useEffect(() => {
    return () => {
      if (bidTimerRef.current) {
        window.clearTimeout(bidTimerRef.current);
      }
      if (bidResetTimerRef.current) {
        window.clearTimeout(bidResetTimerRef.current);
      }
      if (riskStageTimerRef.current) {
        window.clearTimeout(riskStageTimerRef.current);
      }
      if (riskFinishTimerRef.current) {
        window.clearTimeout(riskFinishTimerRef.current);
      }
      if (riskElapsedTimerRef.current) {
        window.clearInterval(riskElapsedTimerRef.current);
      }
      if (qaTimerRef.current) {
        window.clearTimeout(qaTimerRef.current);
      }
    };
  }, []);

  const appendMessages = (newMessages: ChatMessage[]) => {
    setMessages((currentMessages) => [...currentMessages, ...newMessages]);
  };

  const startBidWorkflow = () => {
    if (bidTimerRef.current) {
      window.clearTimeout(bidTimerRef.current);
      bidTimerRef.current = null;
    }
    if (bidResetTimerRef.current) {
      window.clearTimeout(bidResetTimerRef.current);
      bidResetTimerRef.current = null;
    }
    setBidWorkflowStatus("review");

    const timestamp = Date.now();
    appendMessages([
      {
        id: `user-${timestamp}`,
        role: "user",
        text: "调整抖音渠道投放出价",
      },
      {
        id: `ai-${timestamp}`,
        role: "ai",
        text:
          "好的，这就为您调整出价。\n\n我已经先完成一轮投放诊断：抖音当前 ROI 最高，且成交增速和新增访客质量都更适合加大预算；拼多多 ROI 偏低，退款和补贴损耗会吞掉一部分利润，建议减少低效计划预算。淘宝适合保持稳定承接，京东先做小幅观察。\n\n上方实时运行反馈已经列出各平台 ROI、投放消耗和产出数据。您可以确认执行，也可以让我先修改方案，比如改成更保守的预算调整。",
        actions: [
          { label: "确认执行", value: "confirm-bid", tone: "primary" },
          { label: "修改方案", value: "revise-bid", tone: "muted" },
        ],
      },
    ]);
  };

  const confirmBidWorkflow = () => {
    if (bidTimerRef.current) {
      window.clearTimeout(bidTimerRef.current);
    }
    if (bidResetTimerRef.current) {
      window.clearTimeout(bidResetTimerRef.current);
      bidResetTimerRef.current = null;
    }
    setBidWorkflowStatus("running");
    const timestamp = Date.now();

    appendMessages([
      {
        id: `user-${timestamp}`,
        role: "user",
        text: "确认执行",
      },
      {
        id: `ai-${timestamp}`,
        role: "ai",
        text:
          "已收到确认。数字员工正在后台执行：上调抖音高 ROI 计划预算，压低拼多多低效计划出价，并保留淘宝、京东当前稳定投放节奏。执行完成后我会同步结果。",
      },
    ]);

    bidTimerRef.current = window.setTimeout(() => {
      setBidWorkflowStatus("success");
      appendMessages([
        {
          id: `ai-${Date.now()}`,
          role: "ai",
          text:
            "修改成功。抖音高 ROI 计划预算已上调，拼多多低效计划已降权，淘宝和京东维持稳定承接。接下来系统会继续观察 2 个数据周期，如果 ROI 或退款率出现异常，会自动提醒您复核。",
        },
      ]);
      bidResetTimerRef.current = window.setTimeout(() => {
        setBidWorkflowStatus("idle");
        bidResetTimerRef.current = null;
      }, 1800);
      bidTimerRef.current = null;
    }, 2200);
  };

  const reviseBidWorkflow = () => {
    if (bidResetTimerRef.current) {
      window.clearTimeout(bidResetTimerRef.current);
      bidResetTimerRef.current = null;
    }
    setBidWorkflowStatus("review");
    const timestamp = Date.now();
    appendMessages([
      {
        id: `user-${timestamp}`,
        role: "user",
        text: "修改方案",
      },
      {
        id: `ai-${timestamp}`,
        role: "ai",
        text:
          "可以，我已将方案改为更保守的执行版本：抖音预算只上调 8%，并且只覆盖 ROI 高于 4.2 的计划；拼多多预算先下调 6%，不直接暂停，避免影响订单规模；淘宝和京东不做预算变化，只开启观察。\n\n这个版本更适合给客户演示“AI 先分析、再由人确认”的协作逻辑。确认后我会按保守方案执行。",
        actions: [
          { label: "确认执行", value: "confirm-bid", tone: "primary" },
          { label: "继续修改", value: "revise-bid", tone: "muted" },
        ],
      },
    ]);
  };

  const startRiskTreatmentWorkflow = () => {
    if (riskStageTimerRef.current) {
      window.clearTimeout(riskStageTimerRef.current);
      riskStageTimerRef.current = null;
    }
    if (riskFinishTimerRef.current) {
      window.clearTimeout(riskFinishTimerRef.current);
      riskFinishTimerRef.current = null;
    }
    if (riskElapsedTimerRef.current) {
      window.clearInterval(riskElapsedTimerRef.current);
      riskElapsedTimerRef.current = null;
    }

    setRiskWorkflowStatus("scanning");
    setRiskElapsedSeconds(0);
    preserveTaskCardScrollRef.current = true;
    riskElapsedTimerRef.current = window.setInterval(() => {
      setRiskElapsedSeconds((seconds) => seconds + 1);
    }, 1000);
    const timestamp = Date.now();

    appendMessages([
      {
        id: `user-risk-${timestamp}`,
        role: "user",
        text: "立即处理高风险商品",
      },
      {
        id: `ai-risk-${timestamp}`,
        role: "ai",
        text:
          "收到，我已接管高风险商品处理流程。\n\n系统正在同步退款激增订单、物流延迟订单和商品曝光链路，优先处理退款损耗上升的 SKU。接下来会自动完成三步：核验证据链、限制高风险曝光、生成运营复盘任务。",
        metrics: [
          { label: "待核验订单", value: "57 起", tone: "primary" },
          { label: "退款激增", value: "24 起", tone: "warning" },
          { label: "预计止损", value: "¥ 18,600", tone: "success" },
        ],
      },
    ]);

    riskStageTimerRef.current = window.setTimeout(() => {
      setRiskWorkflowStatus("executing");
      preserveTaskCardScrollRef.current = true;
      appendMessages([
        {
          id: `ai-risk-running-${Date.now()}`,
          role: "ai",
          text:
            "执行中：已锁定 6 个高退款 SKU，正在降低新增曝光权重；24 起退款激增订单已进入售后复核队列；18 起物流延迟订单已同步给履约负责人。",
          table: [
            { label: "曝光动作", value: "6 个 SKU 降权观察" },
            { label: "售后动作", value: "24 起退款订单复核" },
            { label: "履约动作", value: "18 起物流异常跟进" },
          ],
        },
      ]);
      riskStageTimerRef.current = null;
    }, 1800);

    riskFinishTimerRef.current = window.setTimeout(() => {
      setRiskWorkflowStatus("success");
      if (riskElapsedTimerRef.current) {
        window.clearInterval(riskElapsedTimerRef.current);
        riskElapsedTimerRef.current = null;
      }
      setRiskElapsedSeconds(6);
      preserveTaskCardScrollRef.current = true;
      appendMessages([
        {
          id: `ai-risk-success-${Date.now()}`,
          role: "ai",
          text:
            "处理完成。小八已暂停高退款 SKU 的新增曝光，异常订单已按退款、物流、支付三类分配给运营复核，并生成《高风险商品异常复盘》草稿。\n\n建议接下来重点看两项结果：退款率是否在 2 个数据周期内回落，以及降权商品的成交损失是否低于售后止损收益。",
          metrics: [
            { label: "已处理动作", value: "3 项", tone: "success" },
            { label: "分配订单", value: "51 起", tone: "primary" },
            { label: "复盘报告", value: "已生成", tone: "success" },
          ],
        },
      ]);
      riskFinishTimerRef.current = null;
    }, 6200);
  };

  const handleMessageAction = (action: ChatAction["value"]) => {
    if (action === "confirm-bid") {
      confirmBidWorkflow();
      return;
    }

    reviseBidWorkflow();
  };

  const handleEmployeeAction = (action: string) => {
    if (action === "risk-treatment" || action.includes("高风险") || action.includes("商品处理")) {
      startRiskTreatmentWorkflow();
      return;
    }
    if (action === "调整抖音渠道投放出价") {
      startBidWorkflow();
      return;
    }

    sendMessage(action);
  };

  const sendMessage = (rawText: string) => {
    const text = rawText.trim();
    if (!text) return;

    if (qaTimerRef.current) {
      window.clearTimeout(qaTimerRef.current);
      qaTimerRef.current = null;
    }

    const timestamp = Date.now();
    const userMessage: ChatMessage = {
      id: `user-${timestamp}`,
      role: "user",
      text,
    };

    setMessages((currentMessages) => [...currentMessages, userMessage]);
    setIsAiThinking(true);
    setInput("");

    qaTimerRef.current = window.setTimeout(() => {
      setMessages((currentMessages) => {
        const payload = getAIReplyPayload(text, currentMessages);
        const aiMessage: ChatMessage = {
          id: `ai-${timestamp}`,
          role: "ai",
          text: payload.reply,
          metrics: payload.metrics,
          table: payload.table,
          chart: payload.chart,
        };

        return [...currentMessages, aiMessage];
      });
      setIsAiThinking(false);
      qaTimerRef.current = null;
    }, 950);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    sendMessage(input);
  };

  const handleExpandWorkbench = () => {
    setIsWorkbenchExpanded(true);
  };

  return (
    <div data-demo-follow="off" className="agent-workspace relative flex h-full min-h-0 flex-col overflow-hidden rounded-[28px] bg-[linear-gradient(180deg,#0F6BFF_0%,#2F80FF_46%,#5AA8FF_100%)] shadow-[0_28px_70px_-34px_rgba(15,71,170,0.58)]">
      <div className="agent-dataflow absolute inset-0 pointer-events-none" />
      <div className="absolute -right-16 top-10 h-48 w-48 rounded-full bg-white/16 blur-3xl" />
      <div className="absolute -left-20 bottom-28 h-56 w-56 rounded-full bg-cyan-200/20 blur-3xl" />

      <CompactAgentHeader onExpand={handleExpandWorkbench} />

      <div ref={scrollRef} className="relative flex-1 space-y-4 overflow-y-auto px-5 pb-3 pt-1 scrollbar-thin ai-panel-scroll">
        <section className="ai-greeting-panel">
          <div className="text-[23px] font-bold leading-tight tracking-tight text-white">下午好，林夏</div>
          <div className="mt-1.5 text-[14px] font-semibold leading-relaxed text-blue-50/88">我已为你整理出 3 个优先处理事项</div>
        </section>
        <section>
          <SideSectionTitle>今日重点事项</SideSectionTitle>
          <PrioritySideCard
            onAction={handleEmployeeAction}
            onOpenReport={() => setIsRiskReportOpen(true)}
            status={riskWorkflowStatus}
            elapsedSeconds={riskElapsedSeconds}
          />
        </section>
        <WorkflowMiniCard status={bidWorkflowStatus} onAction={handleMessageAction} />
        <OtherSuggestionList onAction={handleEmployeeAction} />
        <CompactQuickQuestions onAsk={sendMessage} />
        <ConversationThread
          messages={messages}
          latestAiMessageId={latestAiMessageId}
          isThinking={isAiThinking}
          onAction={handleMessageAction}
          onAsk={sendMessage}
        />
      </div>

      <form onSubmit={handleSubmit} className="relative z-10 px-5 pb-4 pt-1.5">
        <div data-demo-input className="agent-input-idle rounded-[24px] border border-white/45 bg-white/[0.18] p-1.5 shadow-[0_18px_40px_-28px_rgba(6,45,130,0.72)] backdrop-blur-2xl transition-all focus-within:border-white/75 focus-within:bg-white/22 focus-within:shadow-[0_0_0_3px_rgba(255,255,255,0.14),0_22px_44px_-28px_rgba(6,45,130,0.88)]">
          <div className="flex min-h-10 items-center gap-1.5">
            <button type="button" className="grid h-8 w-8 shrink-0 place-items-center rounded-2xl text-white/78 transition hover:bg-white/12 hover:text-white" aria-label="添加附件">
              <Paperclip className="h-4 w-4" />
            </button>
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onCompositionStart={() => setIsComposing(true)}
              onCompositionEnd={() => setIsComposing(false)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !isComposing) {
                  event.preventDefault();
                  sendMessage(input);
                }
              }}
              placeholder="向小八提问，或输入指令…"
              className="h-9 min-w-0 flex-1 bg-transparent px-0 text-[13px] font-semibold leading-9 text-white outline-none placeholder:text-white/80"
            />
            <button type="button" className="grid h-8 w-8 shrink-0 place-items-center rounded-2xl text-white/78 transition hover:bg-white/12 hover:text-white" aria-label="语音输入">
              <Mic className="h-4 w-4" />
            </button>
            <button
              type="submit"
              disabled={!input.trim()}
              className="send-button-idle grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-blue-600 shadow-[0_14px_28px_-18px_rgba(6,45,130,1)] transition-all hover:scale-105 hover:shadow-[0_18px_34px_-18px_rgba(6,45,130,1)] disabled:cursor-not-allowed disabled:opacity-45"
              aria-label="发送消息"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="mt-2 text-center text-[10px] font-semibold text-blue-50/64">内容由 AI 生成，仅供参考。</div>
      </form>

      {isRiskReportOpen && <RiskWarningReportOverlay onClose={() => setIsRiskReportOpen(false)} />}
      <ExpandedWorkbenchOverlay
        messages={messages}
        latestAiMessageId={latestAiMessageId}
        isThinking={isAiThinking}
        bidWorkflowStatus={bidWorkflowStatus}
        riskWorkflowStatus={riskWorkflowStatus}
        riskElapsedSeconds={riskElapsedSeconds}
        onClose={() => setIsWorkbenchExpanded(false)}
        onAction={handleEmployeeAction}
        onMessageAction={handleMessageAction}
        onAsk={sendMessage}
        onOpenRiskReport={() => setIsRiskReportOpen(true)}
      />
    </div>
  );
};

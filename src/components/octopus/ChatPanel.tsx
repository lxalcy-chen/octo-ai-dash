import { Bot, CheckCircle2, Loader2, Mic, Paperclip, Send, Sparkles } from "lucide-react";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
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
  actions?: ChatAction[];
};

type BidWorkflowStatus = "idle" | "review" | "running" | "success";

const replyTemplates: ReplyTemplate[] = [
  {
    id: "real-profit",
    question: "今天扣除税款后的真实利润是多少？",
    keywords: ["真实盈利", "扣除税款", "税后利润", "真实利润", "今天盈利", "利润", "毛利", "净利", "电子税务局"],
    reply:
      "按当前经营盘面和电子税务局同步税款估算，今天扣除应缴税款后的真实利润约为 186,400 元，税后净利率约 13.6%。\n\n系统已自动归集各平台成交额、发票口径、平台服务费和税务申报口径，避免只看 GMV 而忽略税款后的真实收益。拆开看，成交额增长主要来自抖音和淘宝，但抖音的投放消耗同步抬升；拼多多虽然订单量高，但优惠补贴、退款损耗和税后利润空间更薄。\n\n我的判断是：今天不是单纯“卖得多”，而是“抖音带来增量、淘宝贡献税后利润、拼多多需要控售后和低利订单”。如果继续放量，建议优先保留 ROI 高于 3.8 且税后利润稳定的计划，暂停退款率高于 3.2% 的商品加预算，避免成交额好看但税后真实利润被吃掉。",
  },
  {
    id: "scale-platform",
    question: "哪一个平台可以加大投放？",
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

const toneClassName = {
  primary: "text-primary bg-primary/5 border-primary/15",
  success: "text-success bg-success/5 border-success/15",
  warning: "text-warning bg-warning/5 border-warning/15",
  danger: "text-destructive bg-destructive/5 border-destructive/15",
};

const bidPlatformStats = [
  { platform: "抖音", roi: "4.62", spend: "¥38,420", output: "¥177,501", advice: "加大投放", tone: "success" },
  { platform: "淘宝", roi: "3.94", spend: "¥24,860", output: "¥97,948", advice: "稳定承接", tone: "primary" },
  { platform: "京东", roi: "3.28", spend: "¥16,500", output: "¥54,120", advice: "小幅观察", tone: "primary" },
  { platform: "拼多多", roi: "2.41", spend: "¥18,640", output: "¥44,922", advice: "减少投放", tone: "warning" },
];

const TypewriterText = ({ text, onDone }: { text: string; onDone?: () => void }) => {
  const [visibleLength, setVisibleLength] = useState(0);

  useEffect(() => {
    setVisibleLength(0);
    if (!text) return;

    let current = 0;
    const timer = window.setInterval(() => {
      current += 1;
      setVisibleLength(current);
      if (current >= text.length) {
        window.clearInterval(timer);
        onDone?.();
      }
    }, 24);

    return () => window.clearInterval(timer);
  }, [onDone, text]);

  return (
    <span>
      {text.slice(0, visibleLength)}
      {visibleLength < text.length && <span className="ml-0.5 inline-block w-1.5 h-3 align-[-2px] rounded-full bg-primary/70 animate-pulse" />}
    </span>
  );
};

const MessageBubble = ({
  message,
  isLatestAi,
  onAction,
}: {
  message: ChatMessage;
  isLatestAi: boolean;
  onAction?: (action: ChatAction["value"]) => void;
}) => {
  const [typingDone, setTypingDone] = useState(!isLatestAi);
  const isAi = message.role === "ai";

  useEffect(() => {
    setTypingDone(!isLatestAi);
  }, [isLatestAi, message.id]);

  return (
    <div className={cn("flex", message.role === "user" ? "justify-end chat-user-enter" : "justify-start chat-ai-enter")}>
      {isAi && (
        <div className="w-7 h-7 rounded-lg bg-gradient-primary flex-shrink-0 mr-2 flex items-center justify-center shadow-soft">
          <Bot className="w-3.5 h-3.5 text-primary-foreground" />
        </div>
      )}
      <div
        className={cn(
          "max-w-[86%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap",
          message.role === "user"
            ? "bg-gradient-primary text-primary-foreground rounded-tr-sm shadow-soft"
            : "bg-card text-foreground rounded-tl-sm border border-border/60 shadow-soft"
        )}
      >
        {isAi && isLatestAi ? <TypewriterText text={message.text} onDone={() => setTypingDone(true)} /> : message.text}

        {isAi && typingDone && message.metrics && (
          <div className="grid grid-cols-2 gap-2 mt-3">
            {message.metrics.map((metric) => (
              <div key={`${message.id}-${metric.label}`} className={cn("rounded-lg border px-2.5 py-2", toneClassName[metric.tone ?? "primary"])}>
                <div className="text-[10px] text-muted-foreground">{metric.label}</div>
                <CountUpText className="text-base font-bold tracking-tight" value={metric.value} active duration={760} />
              </div>
            ))}
          </div>
        )}

        {isAi && typingDone && message.table && (
          <div className="mt-3 overflow-hidden rounded-lg border border-border/60 bg-background/70">
            {message.table.map((row) => (
              <div key={`${message.id}-${row.label}`} className="flex items-center justify-between gap-3 px-2.5 py-2 border-b border-border/50 last:border-b-0">
                <span className="text-[11px] text-muted-foreground">{row.label}</span>
                <span className="text-[11px] font-semibold text-foreground text-right">{row.value}</span>
              </div>
            ))}
          </div>
        )}

        {isAi && message.actions && (
          <div className="mt-3 flex gap-2">
            {message.actions.map((action) => (
              <button
                key={`${message.id}-${action.value}`}
                type="button"
                className={cn(
                  "flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition-all",
                  action.tone === "primary"
                    ? "bg-gradient-primary text-primary-foreground shadow-soft hover:opacity-95"
                    : "border border-primary/15 bg-primary/5 text-primary hover:bg-primary/10"
                )}
                onClick={() => onAction?.(action.value)}
              >
                {action.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const employeeActionCards = [
  {
    label: "调整出价",
    title: "调整抖音渠道投放出价",
    tone: "success",
  },
  {
    label: "生成报表",
    title: "制作今日经营统计报表",
    tone: "primary",
  },
  {
    label: "处理方案",
    title: "生成高风险商品处理方案",
    tone: "warning",
  },
];

const actionToneClassName = {
  primary: "border-primary/20 bg-primary/10 text-primary",
  success: "border-success/20 bg-success/10 text-success",
  warning: "border-warning/20 bg-warning/10 text-warning",
};

const AiInsightBrief = ({
  status,
  onAction,
}: {
  status: BidWorkflowStatus;
  onAction: (action: string) => void;
}) => (
  <div className="mx-5 mt-4 rounded-2xl border border-primary/15 bg-gradient-to-br from-primary/10 via-white/85 to-sky-50/90 p-4 shadow-soft">
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-xl bg-gradient-primary flex items-center justify-center shadow-soft">
          <Sparkles className="w-3.5 h-3.5 text-primary-foreground" />
        </div>
        <div>
          <div className="text-sm font-semibold text-foreground">{status === "idle" ? "数字员工建议" : "实时运行反馈"}</div>
          <div className="text-[10px] text-muted-foreground mt-0.5">
            {status === "idle" ? "可直接下达运营任务" : "正在分析多平台 ROI 与投放效率"}
          </div>
        </div>
      </div>
      <span
        className={cn(
          "text-[10px] px-2 py-1 rounded-md font-semibold",
          status === "running" ? "bg-warning/10 text-warning" : status === "success" ? "bg-success/10 text-success" : "bg-primary/10 text-primary"
        )}
      >
        {status === "running" ? "执行中" : status === "success" ? "已完成" : status === "review" ? "待确认" : "待执行"}
      </span>
    </div>

    {status === "idle" ? (
      <>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {employeeActionCards.map((action) => (
            <button
              key={action.title}
              type="button"
              className={`rounded-xl border px-2.5 py-2 text-left hover:shadow-soft transition-all ${actionToneClassName[action.tone as keyof typeof actionToneClassName]}`}
              onClick={() => onAction(action.title)}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <div className="mt-1 text-[10px] text-muted-foreground">{action.label}</div>
              <div className="text-xs font-semibold leading-tight">{action.title.replace("抖音渠道", "").replace("今日经营", "")}</div>
            </button>
          ))}
        </div>
        <div className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
          点击任一任务，数字员工会自动生成执行建议、报表摘要或处理方案。
        </div>
      </>
    ) : (
      <>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {bidPlatformStats.map((item) => (
            <div
              key={item.platform}
              className={cn(
                "rounded-xl border bg-white/70 px-3 py-2.5",
                item.tone === "success" && "border-success/20 bg-success/5",
                item.tone === "warning" && "border-warning/25 bg-warning/5"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-foreground">{item.platform}</span>
                <span
                  className={cn(
                    "text-[10px] rounded-md px-1.5 py-0.5 font-semibold",
                    item.tone === "success"
                      ? "bg-success/10 text-success"
                      : item.tone === "warning"
                        ? "bg-warning/10 text-warning"
                        : "bg-primary/10 text-primary"
                  )}
                >
                  {item.advice}
                </span>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-1.5 text-[10px] text-muted-foreground">
                <div>
                  ROI
                  <div className="text-sm font-bold text-foreground">{item.roi}</div>
                </div>
                <div>
                  消耗
                  <div className="text-xs font-semibold text-foreground">{item.spend}</div>
                </div>
                <div>
                  产出
                  <div className="text-xs font-semibold text-foreground">{item.output}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 rounded-xl border border-primary/15 bg-primary/5 px-3 py-2.5 text-[11px] leading-relaxed text-muted-foreground">
          {status === "running" ? (
            <span className="flex items-center gap-2 text-warning">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              正在后台同步调整抖音高 ROI 计划与拼多多低效计划预算...
            </span>
          ) : status === "success" ? (
            <span className="text-success font-semibold">修改成功：抖音预算已上调，拼多多低效计划已降权，系统将继续观察 ROI 变化。</span>
          ) : (
            "建议加大抖音投放，保持淘宝稳定承接，减少拼多多低 ROI 计划预算。请在下方确认执行或要求数字员工修改方案。"
          )}
        </div>
      </>
    )}
  </div>
);

export const ChatPanel = () => {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [isComposing, setIsComposing] = useState(false);
  const [bidWorkflowStatus, setBidWorkflowStatus] = useState<BidWorkflowStatus>("idle");
  const scrollRef = useRef<HTMLDivElement>(null);
  const bidTimerRef = useRef<number | null>(null);
  const bidResetTimerRef = useRef<number | null>(null);

  const latestAiMessageId = useMemo(() => [...messages].reverse().find((message) => message.role === "ai")?.id, [messages]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    return () => {
      if (bidTimerRef.current) {
        window.clearTimeout(bidTimerRef.current);
      }
      if (bidResetTimerRef.current) {
        window.clearTimeout(bidResetTimerRef.current);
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

  const handleMessageAction = (action: ChatAction["value"]) => {
    if (action === "confirm-bid") {
      confirmBidWorkflow();
      return;
    }

    reviseBidWorkflow();
  };

  const handleEmployeeAction = (action: string) => {
    if (action === "调整抖音渠道投放出价") {
      startBidWorkflow();
      return;
    }

    sendMessage(action);
  };

  const sendMessage = (rawText: string) => {
    const text = rawText.trim();
    if (!text) return;

    setMessages((currentMessages) => {
      const payload = getAIReplyPayload(text, currentMessages);
      const timestamp = Date.now();
      const userMessage: ChatMessage = {
        id: `user-${timestamp}`,
        role: "user",
        text,
      };
      const aiMessage: ChatMessage = {
        id: `ai-${timestamp}`,
        role: "ai",
        text: payload.reply,
        metrics: payload.metrics,
        table: payload.table,
      };

      return [...currentMessages, userMessage, aiMessage];
    });
    setInput("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    sendMessage(input);
  };

  return (
    <>
      <div className="px-5 py-4 border-b border-border/60 flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow">
          <Bot className="w-4 h-4 text-primary-foreground" />
        </div>
        <div className="flex-1 leading-tight">
          <div className="text-sm font-semibold text-foreground">小八 · 运营分析师</div>
          <div className="text-[10px] text-muted-foreground flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-success" />
            在线 · 数字员工已接管 12 个任务
          </div>
        </div>
        <Sparkles className="w-4 h-4 text-primary" />
      </div>

      <AiInsightBrief status={bidWorkflowStatus} onAction={handleEmployeeAction} />

      {bidWorkflowStatus === "idle" && (
        <div className="px-5 py-3 border-b border-border/60">
          <div className="text-[11px] text-muted-foreground mb-2 flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            猜你想问
          </div>
          <div className="flex flex-col gap-1.5">
            {suggestedQuestions.map((template) => (
              <button
                key={template.id}
                type="button"
                className="text-xs text-left px-3 py-2 rounded-lg bg-accent/60 hover:bg-accent text-accent-foreground transition-colors border border-primary/10"
                onClick={() => sendMessage(template.question)}
              >
                {template.question}
              </button>
            ))}
          </div>
        </div>
      )}

      <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin px-5 py-4 space-y-4">
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} isLatestAi={message.id === latestAiMessageId} onAction={handleMessageAction} />
        ))}
      </div>

      <form onSubmit={handleSubmit} className="p-4 border-t border-border/60 bg-card/80">
        <div className="flex items-end gap-2 p-2 rounded-2xl border border-border bg-background shadow-soft focus-within:border-primary/40 focus-within:shadow-glow transition-all">
          <button type="button" className="w-7 h-7 rounded-lg hover:bg-muted flex items-center justify-center text-muted-foreground" aria-label="添加附件">
            <Paperclip className="w-3.5 h-3.5" />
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
            placeholder="向小八提问，或下达运营任务"
            className="flex-1 bg-transparent text-xs outline-none placeholder:text-muted-foreground py-1.5"
          />
          <button type="button" className="w-7 h-7 rounded-lg hover:bg-muted flex items-center justify-center text-muted-foreground" aria-label="语音输入">
            <Mic className="w-3.5 h-3.5" />
          </button>
          <button
            type="submit"
            disabled={!input.trim()}
            className="w-8 h-8 rounded-lg bg-gradient-primary text-primary-foreground flex items-center justify-center shadow-glow hover:opacity-95 transition-opacity disabled:opacity-45 disabled:cursor-not-allowed"
            aria-label="发送消息"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="text-[10px] text-muted-foreground mt-2 text-center">
          AI 回答仅供参考 · 由八爪鱼AI数字大脑驱动
        </div>
      </form>
    </>
  );
};

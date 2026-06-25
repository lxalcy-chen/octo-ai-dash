import { SideNav } from "@/components/octopus/SideNav";
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Banknote,
  Bot,
  Calculator,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Database,
  FileCheck2,
  FileText,
  FileSearch,
  Landmark,
  Lightbulb,
  ListChecks,
  ReceiptText,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";

const reconciliationSources = [
  { name: "订单流水", value: "128,506", status: "已同步", tone: "text-success bg-success/10 border-success/20" },
  { name: "支付回款", value: "¥6,413.3万", status: "已匹配", tone: "text-primary bg-primary/10 border-primary/20" },
  { name: "平台费用", value: "¥286.1万", status: "自动核验", tone: "text-primary bg-primary/10 border-primary/20" },
  { name: "异常差异", value: "17项", status: "待确认", tone: "text-destructive bg-destructive/10 border-destructive/25" },
];

const auditSteps = [
  { label: "拉取税务与平台数据", desc: "订单、支付、发票、退款、平台服务费和税务申报表自动入池" },
  { label: "按业务单据穿透匹配", desc: "用订单号、支付单号、发票号和退款单号建立核验链路" },
  { label: "生成差异与风险结论", desc: "按店铺、渠道、税目和责任动作沉淀可处理的对账清单" },
];

const ledgerRows = [
  { subject: "抖音旗舰店", object: "销售回款", businessAmount: "¥1,842.6万", taxAmount: "¥1,839.4万", status: "差异 ¥3.2万", action: "复核渠道手续费入账口径", type: "danger" },
  { subject: "天猫官方店", object: "销项发票", businessAmount: "¥2,106.8万", taxAmount: "¥2,106.8万", status: "已平衡", action: "无需处理", type: "pass" },
  { subject: "京东自营", object: "平台服务费", businessAmount: "¥286.1万", taxAmount: "¥274.8万", status: "待补票", action: "追补 6 张服务费发票", type: "warning" },
  { subject: "拼多多专营", object: "退款红冲", businessAmount: "¥92.4万", taxAmount: "¥89.7万", status: "需复核", action: "核对跨月退款红冲", type: "warning" },
];

const autoMatchRows = [
  { orderNo: "ORD-DY-240603-1872", platform: "抖音", amount: "¥1,842.6", payment: "¥1,839.4", refund: "无退款", fee: "¥18.7", status: "差异 ¥3.2", advice: "复核渠道手续费", type: "danger" },
  { orderNo: "ORD-TM-240603-0928", platform: "天猫", amount: "¥2,106.8", payment: "¥2,106.8", refund: "无退款", fee: "¥14.2", status: "已通过", advice: "无需处理", type: "pass" },
  { orderNo: "ORD-JD-240603-5811", platform: "京东", amount: "¥286.1", payment: "¥274.8", refund: "无退款", fee: "¥11.3", status: "待补票", advice: "追补服务费发票", type: "warning" },
  { orderNo: "ORD-PDD-240603-3341", platform: "拼多多", amount: "¥92.4", payment: "¥89.7", refund: "¥7.9", fee: "¥2.1", status: "红冲差异", advice: "核对跨月退款", type: "danger" },
  { orderNo: "ORD-TM-240603-7731", platform: "天猫", amount: "¥31.6", payment: "¥30.9", refund: "无退款", fee: "¥0.7", status: "科目待归因", advice: "补贴收入重分类", type: "warning" },
];

const statusBadgeClass = {
  pass: "border-success/25 bg-success/10 text-success",
  warning: "border-warning/30 bg-warning/10 text-warning",
  danger: "border-destructive/30 bg-destructive/10 text-destructive",
};

const ledgerFilterOptions = [
  { label: "全部", value: "all" },
  { label: "只看红色异常", value: "red" },
  { label: "已通过", value: "pass" },
] as const;

const generatedVouchers = [
  {
    id: "VCH-202606-0038",
    source: "抖音旗舰店销售回款",
    summary: "6 月销售回款自动入账",
    amount: "¥1,839.4万",
    status: "已生成",
    duration: "12 秒",
    nextStep: "待推送财务系统",
    balance: "借贷平衡",
    entries: [
      ["借", "银行存款", "¥1,839.4万"],
      ["贷", "主营业务收入", "¥1,627.8万"],
      ["贷", "应交税费-销项税额", "¥211.6万"],
    ],
    docs: [
      [FileText, "1,842", "订单流水"],
      [Banknote, "1", "支付回款流水"],
      [ReceiptText, "1", "平台费用单"],
      [FileCheck2, "1", "销项发票池"],
    ],
  },
  {
    id: "VCH-202606-0039",
    source: "淘宝会员复购订单收入",
    summary: "淘宝会员复购收入自动入账",
    amount: "¥2,126.8万",
    status: "已生成",
    duration: "10 秒",
    nextStep: "待推送财务系统",
    balance: "借贷平衡",
    entries: [
      ["借", "银行存款", "¥2,126.8万"],
      ["贷", "主营业务收入", "¥1,882.1万"],
      ["贷", "应交税费-销项税额", "¥244.7万"],
    ],
    docs: [
      [FileText, "2,406", "订单流水"],
      [Banknote, "3", "支付回款流水"],
      [ReceiptText, "2", "平台费用单"],
      [FileCheck2, "1", "销项发票池"],
    ],
  },
  {
    id: "VCH-202606-0040",
    source: "京东平台服务费入账",
    summary: "平台服务费自动入账",
    amount: "¥286.1万",
    status: "已生成",
    duration: "8 秒",
    nextStep: "待推送财务系统",
    balance: "借贷平衡",
    entries: [
      ["借", "销售费用-平台服务费", "¥286.1万"],
      ["贷", "应付账款-京东平台", "¥274.8万"],
      ["贷", "待补发票差异", "¥11.3万"],
    ],
    docs: [
      [ReceiptText, "6", "服务费发票"],
      [FileText, "1", "平台账单"],
      [Banknote, "1", "扣款流水"],
      [FileCheck2, "1", "费用科目"],
    ],
  },
  {
    id: "VCH-202606-0041",
    source: "拼多多退款红冲调整",
    summary: "跨月退款红冲凭证",
    amount: "¥92.4万",
    status: "待复核",
    duration: "15 秒",
    nextStep: "等待财务确认",
    balance: "借贷平衡，期间待确认",
    entries: [
      ["借", "主营业务收入-红冲", "¥89.7万"],
      ["借", "应交税费-销项税额转出", "¥2.7万"],
      ["贷", "银行存款", "¥92.4万"],
    ],
    docs: [
      [FileText, "732", "原销售订单"],
      [Banknote, "1", "退款流水"],
      [ReceiptText, "1", "红冲发票"],
      [FileCheck2, "1", "跨月挂账记录"],
    ],
  },
  {
    id: "VCH-202606-0042",
    source: "天猫补贴收入重分类",
    summary: "补贴收入重分类调整",
    amount: "¥31.6万",
    status: "已生成",
    duration: "7 秒",
    nextStep: "待推送财务系统",
    balance: "借贷平衡",
    entries: [
      ["借", "其他应收款-平台补贴", "¥31.6万"],
      ["贷", "其他业务收入", "¥28.0万"],
      ["贷", "应交税费-销项税额", "¥3.6万"],
    ],
    docs: [
      [ReceiptText, "1", "补贴结算单"],
      [Banknote, "1", "回款流水"],
      [FileText, "1", "活动账单"],
      [FileCheck2, "1", "收入科目"],
    ],
  },
  {
    id: "VCH-202606-0043",
    source: "抖音销项税额结转",
    summary: "销项税自动结转",
    amount: "¥211.6万",
    status: "已生成",
    duration: "9 秒",
    nextStep: "待推送财务系统",
    balance: "借贷平衡",
    entries: [
      ["借", "主营业务收入", "¥211.6万"],
      ["贷", "应交税费-销项税额", "¥211.6万"],
      ["贷", "税额结转差异", "¥0.0万"],
    ],
    docs: [
      [FileCheck2, "1", "销项发票池"],
      [FileText, "1", "税额计算表"],
      [ReceiptText, "1", "申报底表"],
      [Banknote, "1", "收入汇总"],
    ],
  },
];

const riskDetails = [
  {
    title: "销项税额与回款增长不同步",
    level: "高风险",
    owner: "抖音旗舰店",
    amount: "¥42.8万",
    evidence: "6 月 1-3 日回款增长 21.4%，销项发票增长 13.2%，差异集中在达人直播订单。",
    ai: "AI 判断不是单纯漏开票，主要由直播佣金、平台补贴和订单延迟开票叠加造成。建议先按直播场次拆分，再核验佣金抵扣口径。",
    action: "优先复核达人佣金单、补贴结算单和未开票订单池",
    confidence: "94%",
    chain: ["直播订单池", "支付回款", "达人佣金", "平台补贴", "销项发票", "申报底表"],
    documents: [
      ["DY-240603-1872", "直播订单汇总", "¥286.4万", "已匹配", "关联 1,842 笔订单"],
      ["PAY-240603-0921", "支付回款流水", "¥283.1万", "已匹配", "T+1 到账"],
      ["INV-OUT-240603", "销项发票池", "¥247.6万", "缺口", "待开票 ¥35.5万"],
      ["COM-DOU-0603", "达人佣金单", "¥18.7万", "待确认", "影响抵扣口径"],
    ],
    auditTrail: ["10:08 自动拉取直播订单", "10:12 匹配支付回款", "10:16 识别开票滞后", "10:22 生成佣金口径复核任务"],
    tone: "danger",
  },
  {
    title: "服务费发票缺口侵蚀税后利润",
    level: "中风险",
    owner: "京东自营",
    amount: "¥11.3万",
    evidence: "平台服务费入账 ¥286.1万，已取得进项发票 ¥274.8万，6 张发票仍未归集。",
    ai: "若本期未补齐，预计少抵扣进项税 ¥1.47万，税后净利率将被低估 0.18 个百分点。",
    action: "向平台账单中心发起补票，并标记为申报前阻断项",
    confidence: "91%",
    chain: ["平台账单", "费用入账", "进项发票", "抵扣清单", "利润复算"],
    documents: [
      ["JD-FEE-240601", "服务费账单", "¥96.8万", "已入账", "广告与佣金混合"],
      ["JD-FEE-240602", "服务费账单", "¥104.7万", "已入账", "含技术服务费"],
      ["INV-IN-5267", "进项发票", "¥274.8万", "已认证", "税额 ¥17.9万"],
      ["MISS-INV-06", "待补发票", "¥11.3万", "待补票", "6 张未归集"],
    ],
    auditTrail: ["09:44 对齐平台费用账单", "09:49 核验发票池", "09:53 标记 6 张缺口", "09:58 触发补票待办"],
    tone: "warning",
  },
  {
    title: "跨月退款红冲未完全闭环",
    level: "中风险",
    owner: "拼多多专营",
    amount: "¥2.7万",
    evidence: "退款流水、红冲发票和售后单存在 7 笔跨月时间差，最大滞后 9 天。",
    ai: "风险来自时间性差异，不应直接计入漏报。AI 建议建立跨月挂账池，次月自动回看是否完成红冲。",
    action: "进入跨月退款观察池，保留凭证链和处理时限",
    confidence: "88%",
    chain: ["售后申请", "退款流水", "红冲发票", "跨月挂账", "次月回看"],
    documents: [
      ["AFTER-0601-332", "售后退款单", "¥8.4万", "已退款", "7 笔跨月"],
      ["REF-PDD-0601", "退款流水", "¥7.9万", "已匹配", "支付渠道已回传"],
      ["RC-INV-0601", "红冲发票", "¥5.2万", "部分完成", "剩余 ¥2.7万"],
      ["ACCR-REF-06", "跨月挂账池", "¥2.7万", "观察中", "最长滞后 9 天"],
    ],
    auditTrail: ["11:20 归集售后单", "11:24 匹配退款流水", "11:27 发现红冲滞后", "11:31 写入跨月观察池"],
    tone: "warning",
  },
  {
    title: "补贴收入未完成科目归因",
    level: "低风险",
    owner: "天猫官方店",
    amount: "¥8.6万",
    evidence: "平台活动补贴已回款，但部分单据仍停留在其他应收款科目。",
    ai: "该差异影响利润呈现，不直接触发税务风险。建议归入平台补贴收入并联动毛利复算。",
    action: "完成科目重分类，刷新渠道利润看板",
    confidence: "86%",
    chain: ["活动补贴", "回款流水", "其他应收款", "收入归因", "毛利复算"],
    documents: [
      ["TM-SUB-618A", "平台补贴单", "¥31.6万", "已确认", "618 活动"],
      ["PAY-TM-0602", "补贴回款", "¥30.9万", "已到账", "T+2 回款"],
      ["AR-OTHER-06", "其他应收款", "¥8.6万", "待重分类", "影响毛利呈现"],
      ["PROFIT-TM-06", "利润复算表", "¥8.6万", "待刷新", "渠道毛利 +0.4pct"],
    ],
    auditTrail: ["14:05 拉取活动补贴", "14:09 匹配回款流水", "14:13 发现科目滞留", "14:17 生成重分类建议"],
    tone: "primary",
  },
];

const aiInsights = [
  {
    title: "本轮对账的核心矛盾",
    body: "成交和回款增长快于发票、退款红冲和平台费用归集速度。AI 判断当前风险不是单点错误，而是多平台经营节奏不同导致的财税口径错位。",
  },
  {
    title: "对利润的真实影响",
    body: "若不处理服务费发票缺口和补贴归因，本月税后利润预计被低估 ¥18.7万；若红冲滞后继续扩大，申报前需要单独形成跨月调整说明。",
  },
  {
    title: "建议处理顺序",
    body: "先处理高金额、高税务敏感度项目，再处理时间性差异。优先级为：达人直播回款差异、服务费补票、跨月退款红冲、补贴收入科目归因。",
  },
];

const connectionRows = [
  { icon: Banknote, label: "增值税申报表", value: "已拉取" },
  { icon: ReceiptText, label: "发票池", value: "实时同步" },
  { icon: FileCheck2, label: "纳税信用档案", value: "A级" },
  { icon: Clock, label: "最近同步", value: "2分钟前" },
];

const riskTone = {
  danger: "border-destructive/30 bg-destructive/10 text-destructive",
  warning: "border-warning/30 bg-warning/10 text-warning",
  primary: "border-primary/30 bg-primary/10 text-primary",
};

const motionDelay = (index: number, base = 0): CSSProperties => ({
  ["--motion-delay" as string]: `${base + index * 80}ms`,
});

const AiFinance = () => {
  const [selectedRisk, setSelectedRisk] = useState<(typeof riskDetails)[number] | null>(null);
  const [ledgerFilter, setLedgerFilter] = useState<(typeof ledgerFilterOptions)[number]["value"]>("all");
  const filteredLedgerRows = ledgerRows.filter((row) => {
    if (ledgerFilter === "red") return row.type === "danger";
    if (ledgerFilter === "pass") return row.type === "pass";
    return true;
  });

  return (
    <div className="flex flex-1 overflow-hidden">
      <SideNav />
      <main className="flex-1 overflow-y-auto scrollbar-thin">
        <div className="dashboard-canvas space-y-5 p-6 animate-fade-in">
          <section className="glass-card motion-section overflow-hidden" style={motionDelay(0)}>
            <div className="relative p-5">
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-primary" />
              <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-primary shadow-glow">
                    <Calculator className="h-5 w-5 text-primary-foreground" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-xs font-medium text-primary">
                      <Sparkles className="h-3.5 w-3.5" />
                      AI 财税中心
                    </div>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">智能对账与税务风险核查</h1>
                    <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted-foreground">
                      聚合电商订单、支付回款、发票台账、退款售后与税务申报数据，让对账结果可追溯、风险原因可解释、处理动作可落地。
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2 rounded-xl border border-success/25 bg-success/10 px-3 py-2 shadow-soft">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-success" />
                    </span>
                    <div className="leading-tight">
                      <div className="text-xs text-muted-foreground">实时对账已开启</div>
                      <div className="text-sm font-semibold text-success">异常风险持续扫描</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                {reconciliationSources.map((source, index) => (
                  <div key={source.name} className="motion-card rounded-xl border border-border/60 bg-muted/20 p-4" style={motionDelay(index, 180)}>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">{source.name}</span>
                      <span className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${source.tone}`}>{source.status}</span>
                    </div>
                    <FinanceCountText className="mt-2 block text-xl font-bold text-foreground" value={source.value} duration={760} />
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="grid gap-5 xl:grid-cols-[1.08fr_0.92fr]">
            <FeatureCard
              icon={RefreshCw}
              title="自动对账链路"
              subtitle="订单、回款、发票、退款和平台费用按单据链自动核验"
              action="重新对账"
              tone="from-primary to-cyan-400"
              delayIndex={1}
            >
              <div className="flex items-stretch gap-2">
                <AuditStepCard step={auditSteps[0]} index={0} />
                <AuditStepConnector />
                <AuditStepCard step={auditSteps[1]} index={1} />
                <AuditStepConnector />
                <AuditStepCard step={auditSteps[2]} index={2} />
              </div>
              <div className="mt-4 rounded-xl border border-primary/20 bg-primary/5 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-muted-foreground">本轮自动对账进度</div>
                    <div className="mt-1 text-lg font-bold text-foreground">
                      <FinanceCountText value="92.6%" duration={880} /> 已完成
                    </div>
                  </div>
                  <BadgeCheck className="h-8 w-8 text-primary" />
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                  <div className="progressive-fill h-full rounded-full bg-gradient-primary" style={{ ...motionDelay(0, 460), ["--fill-width" as string]: "92.6%" }} />
                </div>
              </div>
            </FeatureCard>

            <FeatureCard
              icon={ShieldCheck}
              title="风险核查概览"
              subtitle="按金额影响、税务敏感度和处理紧急度生成风险优先级"
              action="执行核查"
              tone="from-indigo-500 to-blue-500"
              delayIndex={2}
            >
              <div className="grid grid-cols-3 gap-3">
                <RiskMetric icon={FileSearch} label="待复核事项" value="17" delayIndex={0} />
                <RiskMetric icon={AlertTriangle} label="高关注风险" value="3" delayIndex={1} />
                <RiskMetric icon={CheckCircle2} label="已通过规则" value="126" delayIndex={2} />
              </div>
              <div className="mt-4 rounded-xl border border-success/25 bg-success/10 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-success">
                  <Bot className="h-4 w-4" />
                  AI 已完成本月申报前检查
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  当前风险主要集中在直播回款开票节奏、平台服务费进项归集和跨月退款红冲。系统已将风险拆成可追溯证据与处理动作。
                </p>
              </div>
            </FeatureCard>
          </section>

          <AutoMatchDemoSection />

          <section className="grid gap-5">
            <VoucherAutoGenerateCard />
          </section>

          <section className="grid gap-5 xl:grid-cols-[1.45fr_0.55fr]">
            <div className="glass-card motion-section p-5" style={motionDelay(3)}>
              <PanelHeader icon={ListChecks} title="对账风险明细" subtitle="从差异金额、证据链、AI判断和下一步动作四个维度解释风险" />
              <div className="grid gap-3">
                {riskDetails.map((risk, index) => (
                  <RiskDetailCard key={risk.title} risk={risk} index={index} onViewEvidence={setSelectedRisk} />
                ))}
              </div>
            </div>

            <div className="glass-card motion-section p-5" style={motionDelay(4)}>
              <PanelHeader icon={Lightbulb} title="AI 分析内容" subtitle="将对账结果转化为管理层能执行的判断" />
              <div className="space-y-3">
                {aiInsights.map((insight, index) => (
                  <div key={insight.title} className="motion-card rounded-xl border border-border/60 bg-white/75 p-4" style={motionDelay(index, 220)}>
                    <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-[11px] font-bold text-primary">{index + 1}</span>
                      {insight.title}
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{insight.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
            <div className="glass-card motion-section p-5" style={motionDelay(5)}>
              <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                <PanelTitle icon={ClipboardCheck} title="对账差异工作台" subtitle="按业务对象沉淀差异清单，便于财务逐项闭环" />
                <div className="flex rounded-xl border border-primary/15 bg-primary/5 p-1">
                  {ledgerFilterOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setLedgerFilter(option.value)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                        ledgerFilter === option.value ? "bg-primary text-primary-foreground shadow-soft" : "text-primary hover:bg-white/70"
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="overflow-hidden rounded-xl border border-border/60">
                <div className="grid grid-cols-[1fr_1fr_1fr_1fr_1fr_1.45fr] bg-muted/50 px-4 py-2 text-xs font-semibold text-muted-foreground">
                  <span>业务主体</span>
                  <span>核查对象</span>
                  <span>业务金额</span>
                  <span>税务金额</span>
                  <span>状态</span>
                  <span>处理动作</span>
                </div>
                {filteredLedgerRows.map((row, index) => (
                  <div
                    key={`${row.subject}-${row.object}`}
                    className={`motion-section relative grid grid-cols-[1fr_1fr_1fr_1fr_1fr_1.45fr] items-center border-t px-4 py-3 text-sm ${
                      row.type === "danger" ? "border-destructive/15 bg-destructive/[0.055]" : row.type === "warning" ? "border-warning/15 bg-warning/[0.055]" : "border-border/50 bg-white/60 opacity-85"
                    }`}
                    style={motionDelay(index, 220)}
                  >
                    {row.type === "danger" && <span className="absolute left-0 top-2 h-[calc(100%-16px)] w-1 rounded-r-full bg-destructive/75" />}
                    <span className="font-semibold text-foreground">{row.subject}</span>
                    <span className="text-foreground/80">{row.object}</span>
                    <span className="font-semibold text-foreground">{row.businessAmount}</span>
                    <span className="font-semibold text-foreground">{row.taxAmount}</span>
                    <span className={`w-fit rounded-md border px-2 py-1 text-xs font-bold ${statusBadgeClass[row.type as keyof typeof statusBadgeClass]}`}>{row.status}</span>
                    <span className={row.type === "danger" ? "text-xs font-bold text-destructive" : "text-xs text-muted-foreground"}>{row.action}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card motion-section p-5" style={motionDelay(6)}>
              <PanelHeader icon={Landmark} title="申报连接状态" subtitle="电子税务局数据链路展示" />
              <div className="space-y-3">
                {connectionRows.map((row, index) => (
                  <ConnectionRow key={row.label} icon={row.icon} label={row.label} value={row.value} delayIndex={index} />
                ))}
              </div>
              <div className="motion-card mt-4 rounded-xl border border-primary/20 bg-primary/5 p-4" style={motionDelay(4)}>
                <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                  <TrendingUp className="h-4 w-4" />
                  预计节省人工核对 6.5 小时
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  本轮已自动关联 12.8 万条订单、9,842 张发票和 4,316 笔退款售后记录，异常项进入待办池持续追踪。
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>
      {selectedRisk && <EvidenceChainModal risk={selectedRisk} onClose={() => setSelectedRisk(null)} />}
    </div>
  );
};

const AutoMatchDemoSection = () => {
  const [onlyRed, setOnlyRed] = useState(false);
  const rows = onlyRed ? autoMatchRows.filter((row) => row.type === "danger") : autoMatchRows;

  return (
    <section className="grid gap-5 xl:grid-cols-[1.4fr_0.6fr]">
      <div className="glass-card motion-section overflow-hidden p-5" style={motionDelay(3)}>
        <PanelHeader
          icon={Database}
          title="逐笔自动匹配流水"
          subtitle="订单、回款、退款、平台费用自动核验，异常项自动标红"
        />
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {["订单", "回款", "退款", "平台费用"].map((item, index) => (
            <div key={item} className="motion-card flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs font-semibold text-primary" style={motionDelay(index, 180)}>
              <CheckCircle2 className="h-3.5 w-3.5" />
              {item} 自动匹配
            </div>
          ))}
          <div className="ml-auto rounded-full border border-destructive/20 bg-destructive/10 px-3 py-1.5 text-xs font-bold text-destructive">
            财务只需要确认红色部分
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-border/60 bg-white/70">
          <div className="grid grid-cols-[1.25fr_0.55fr_0.7fr_0.7fr_0.65fr_0.65fr_0.75fr_1fr] bg-muted/50 px-4 py-2 text-[11px] font-semibold text-muted-foreground">
            <span>订单号</span>
            <span>平台</span>
            <span>订单金额</span>
            <span>支付回款</span>
            <span>退款</span>
            <span>平台费用</span>
            <span>匹配状态</span>
            <span>处理建议</span>
          </div>
          {rows.map((row, index) => {
            const isDanger = row.type === "danger";
            return (
              <div
                key={row.orderNo}
                className={`motion-section relative grid grid-cols-[1.25fr_0.55fr_0.7fr_0.7fr_0.65fr_0.65fr_0.75fr_1fr] items-center border-t px-4 py-3 text-xs transition ${
                  isDanger ? "border-destructive/15 bg-destructive/[0.055]" : "border-border/50 bg-white/70"
                }`}
                style={motionDelay(index, 260)}
              >
                {isDanger && <span className="absolute left-0 top-2 h-[calc(100%-16px)] w-1 rounded-r-full bg-destructive/75" />}
                <span className="font-semibold text-foreground">{row.orderNo}</span>
                <span className="text-foreground/80">{row.platform}</span>
                <span className="font-semibold text-foreground">{row.amount}</span>
                <span className="font-semibold text-foreground">{row.payment}</span>
                <span className={row.refund !== "无退款" ? "font-bold text-destructive" : "text-muted-foreground"}>{row.refund}</span>
                <span className="text-foreground/80">{row.fee}</span>
                <span className={`inline-flex w-fit items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-bold ${statusBadgeClass[row.type as keyof typeof statusBadgeClass]}`}>
                  {row.type === "pass" ? <CheckCircle2 className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}
                  {row.status}
                </span>
                <span className={isDanger ? "font-bold text-destructive" : "text-muted-foreground"}>{row.advice}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="glass-card motion-section p-5" style={motionDelay(4)}>
        <PanelHeader icon={FileSearch} title="只看红色异常项" subtitle="正常项自动通过，异常项自动进入待确认池" />
        <div className="grid gap-3">
          {[
            ["已自动匹配", "128,489 笔", "success"],
            ["异常待确认", "17 项", "danger"],
            ["需人工处理", "4 类", "warning"],
            ["预计处理时间", "10 分钟", "primary"],
          ].map(([label, value, tone], index) => (
            <div key={label} className="motion-card rounded-xl border border-border/60 bg-white/75 p-3" style={motionDelay(index, 220)}>
              <div className="text-xs text-muted-foreground">{label}</div>
              <FinanceCountText
                value={value}
                duration={820}
                className={`mt-1 block text-2xl font-black ${
                  tone === "danger" ? "text-destructive" : tone === "warning" ? "text-warning" : tone === "success" ? "text-success" : "text-primary"
                }`}
              />
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setOnlyRed((value) => !value)}
          className={`motion-card mt-4 w-full rounded-xl px-4 py-3 text-sm font-bold shadow-soft transition hover:-translate-y-0.5 ${
            onlyRed ? "border border-destructive/30 bg-destructive/10 text-destructive" : "bg-primary text-primary-foreground"
          }`}
        >
          {onlyRed ? "已筛选红色异常" : "查看红色异常"}
        </button>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          订单、回款、退款、平台费用自动逐笔匹配；正常项自动通过，异常项自动标红，财务只需要确认红色部分。
        </p>
      </div>
    </section>
  );
};

const VoucherAutoGenerateCard = () => {
  const [generated, setGenerated] = useState(false);
  const [voucherFilter, setVoucherFilter] = useState<"all" | "generated" | "review">("all");
  const [selectedVoucherId, setSelectedVoucherId] = useState(generatedVouchers.find((voucher) => voucher.status === "待复核")?.id ?? generatedVouchers[0].id);
  const selectedVoucher = generatedVouchers.find((voucher) => voucher.id === selectedVoucherId) ?? generatedVouchers[0];
  const filteredVouchers = generatedVouchers.filter((voucher) => {
    if (voucherFilter === "generated") return voucher.status === "已生成";
    if (voucherFilter === "review") return voucher.status === "待复核";
    return true;
  });
  const isPendingVoucher = selectedVoucher.status === "待复核";
  const debitTotal = isPendingVoucher ? "¥92.4万" : selectedVoucher.amount;
  const creditTotal = selectedVoucher.amount;
  const primaryAction = isPendingVoucher ? "复核通过并推送" : "推送至财务系统";

  useEffect(() => {
    const timer = window.setTimeout(() => setGenerated(true), 1100);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="glass-card motion-section px-7 py-6" style={motionDelay(6)}>
      <PanelHeader icon={ReceiptText} title="自动生成凭证" subtitle="对账确认后，系统自动生成会计凭证，无需手工录入" />

      <div className="mx-auto mb-5 grid max-w-[1360px] gap-3 lg:grid-cols-5">
        <BatchMetric label="本次自动生成" value="6 张凭证" tone="primary" />
        <BatchMetric label="已生成" value="5 张" tone="success" />
        <BatchMetric label="待复核" value="1 张" tone="warning" />
        <BatchMetric label="总金额" value="¥4,587.9万" tone="primary" />
        <BatchMetric label="可推送" value="5 张" tone="success" />
      </div>

      <div className="mx-auto grid max-w-[1360px] gap-7 xl:grid-cols-[minmax(360px,0.38fr)_minmax(0,0.62fr)]">
        <aside className="motion-card rounded-2xl border border-primary/15 bg-white/82 p-4 shadow-soft" style={motionDelay(0, 180)}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-base font-black text-foreground">本次已生成凭证</div>
              <div className="mt-1 text-xs text-muted-foreground">系统已批量生成 6 张，正常凭证可直接推送</div>
            </div>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">6 张</span>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-primary/5 p-1">
            {[
              ["全部", "all"],
              ["已生成", "generated"],
              ["待复核", "review"],
            ].map(([label, value]) => (
              <button
                key={value}
                type="button"
                onClick={() => setVoucherFilter(value as "all" | "generated" | "review")}
                className={`rounded-xl px-3 py-2 text-xs font-black transition ${
                  voucherFilter === value ? "bg-white text-primary shadow-sm" : "text-muted-foreground hover:bg-white/60 hover:text-primary"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="mt-4 max-h-[540px] space-y-2.5 overflow-y-auto pr-1 scrollbar-thin">
            {filteredVouchers.map((voucher, index) => {
              const selected = voucher.id === selectedVoucher.id;
              const pending = voucher.status === "待复核";
              return (
                <button
                  key={voucher.id}
                  type="button"
                  onClick={() => setSelectedVoucherId(voucher.id)}
                  className={`motion-card relative w-full rounded-2xl border p-3.5 text-left transition hover:-translate-y-0.5 ${
                    selected
                      ? "border-primary/40 bg-gradient-to-br from-primary/12 via-white to-cyan-50 shadow-soft"
                      : pending
                        ? "border-warning/30 bg-warning/5 hover:border-warning/45"
                        : "border-border/70 bg-white/76 hover:border-primary/20"
                  }`}
                  style={motionDelay(index, 220)}
                >
                  {selected && <span className="absolute inset-y-3 left-0 w-1 rounded-r-full bg-primary" />}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 gap-3">
                      <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${selected ? "bg-primary text-primary-foreground" : pending ? "bg-warning/10 text-warning" : "bg-primary/10 text-primary"}`}>
                        <FileText className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-black text-foreground">{voucher.id}</div>
                        <div className="mt-1 truncate text-xs font-semibold text-muted-foreground">{voucher.source}</div>
                      </div>
                    </div>
                    <span className={`shrink-0 rounded-md px-2 py-1 text-[10px] font-black ${pending ? "bg-warning/10 text-warning" : "bg-success/10 text-success"}`}>{voucher.status}</span>
                  </div>
                  <div className="mt-2 line-clamp-1 text-xs text-muted-foreground">{voucher.summary}</div>
                  <div className="mt-2 flex items-end justify-between gap-3">
                    <div>
                      <div className="text-base font-black text-foreground">{voucher.amount}</div>
                      <div className={`mt-0.5 text-[11px] font-bold ${pending ? "text-warning" : "text-success"}`}>
                        {pending ? "待复核 · 等待财务确认" : "已生成 · 可推送"}
                      </div>
                    </div>
                    <div className="text-[11px] font-semibold text-muted-foreground">{voucher.duration}</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-4 rounded-2xl border border-primary/10 bg-gradient-to-r from-primary/8 via-white to-success/8 p-3">
            <div className="text-xs font-black text-foreground">批量操作</div>
            <div className="mt-1 text-[11px] leading-relaxed text-muted-foreground">5 张凭证已生成，可直接推送财务系统；1 张凭证待复核。</div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button className="rounded-xl bg-gradient-primary px-3 py-2 text-xs font-black text-primary-foreground shadow-soft">一键推送 5 张</button>
              <button className="rounded-xl border border-warning/25 bg-warning/10 px-3 py-2 text-xs font-black text-warning">查看待复核</button>
            </div>
          </div>
        </aside>

        <section key={selectedVoucher.id} className="motion-card rounded-2xl border border-primary/15 bg-gradient-to-br from-white/94 via-blue-50/40 to-cyan-50/30 p-5 shadow-soft" style={motionDelay(1, 220)}>
          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
            <div className="rounded-2xl border border-white/80 bg-white/88 p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/60 pb-4">
                <div>
                  <div className="text-xs font-semibold text-primary">当前凭证</div>
                  <div className="mt-1 text-2xl font-black tracking-tight text-foreground">{selectedVoucher.id}</div>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${isPendingVoucher ? "bg-warning/10 text-warning" : generated ? "bg-success/10 text-success" : "bg-warning/10 text-warning"}`}>
                  {isPendingVoucher ? "待复核" : generated ? "已生成" : "生成中"}
                </span>
              </div>

              <div className="mt-4 grid gap-2 text-sm md:grid-cols-2">
                <div className="rounded-xl bg-primary/5 px-4 py-3">
                  <div className="text-[11px] font-semibold text-muted-foreground">来源</div>
                  <div className="mt-1 font-bold text-foreground">{selectedVoucher.source}</div>
                </div>
                <div className="rounded-xl bg-primary/5 px-4 py-3">
                  <div className="text-[11px] font-semibold text-muted-foreground">摘要</div>
                  <div className="mt-1 font-bold text-foreground">{selectedVoucher.summary}</div>
                </div>
              </div>

              {isPendingVoucher && (
                <div className="mt-4 rounded-2xl border border-warning/20 bg-warning/10 px-4 py-3">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                    <div>
                      <div className="text-sm font-black text-warning">复核原因</div>
                      <div className="mt-1 text-xs leading-relaxed text-foreground/80">系统检测到跨月退款与原销售确认周期不一致，需要财务确认红冲期间。</div>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-5 flex items-center justify-between">
                <div>
                  <div className="text-base font-black text-foreground">会计分录</div>
                  <div className="mt-1 text-xs text-muted-foreground">系统按订单、退款流水与发票自动生成借贷分录</div>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-black ${isPendingVoucher ? "bg-warning/10 text-warning" : "bg-success/10 text-success"}`}>
                  {isPendingVoucher ? "期间待确认" : "可推送"}
                </span>
              </div>

              <div className="mt-3 space-y-3">
                {selectedVoucher.entries.map((row, index) => (
                  <div
                    key={row.join("-")}
                    className="motion-section grid min-h-[52px] grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-4 rounded-xl border border-primary/10 bg-gradient-to-r from-primary/5 via-white to-sky-50/70 px-4"
                    style={motionDelay(index, 300)}
                  >
                    <span className="inline-flex h-7 w-9 items-center justify-center rounded-lg bg-primary/10 text-xs font-black text-primary">{row[0]}</span>
                    <span className="truncate text-base font-bold text-foreground">{row[1]}</span>
                    <FinanceCountText value={row[2]} duration={760} className="text-lg font-black tabular-nums text-foreground" />
                  </div>
                ))}
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-3">
                <div className="rounded-xl bg-primary/5 px-4 py-3">
                  <div className="text-[11px] font-semibold text-muted-foreground">借方合计</div>
                  <div className="mt-1 text-lg font-black text-foreground">{debitTotal}</div>
                </div>
                <div className="rounded-xl bg-primary/5 px-4 py-3">
                  <div className="text-[11px] font-semibold text-muted-foreground">贷方合计</div>
                  <div className="mt-1 text-lg font-black text-foreground">{creditTotal}</div>
                </div>
                <div className="rounded-xl bg-success/10 px-4 py-3">
                  <div className="text-[11px] font-semibold text-success">状态</div>
                  <div className="mt-1 inline-flex items-center gap-1 text-sm font-black text-success"><CheckCircle2 className="h-4 w-4" />借贷平衡</div>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-primary/12 bg-gradient-to-r from-primary/8 via-white to-cyan-50 px-4 py-3">
                <div className="flex items-center gap-2 text-sm font-black text-foreground">
                  <Sparkles className="h-4 w-4 text-primary" />
                  AI 复核判断
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {isPendingVoucher ? (
                    <>
                      该凭证来源于拼多多<span className="font-black text-warning">跨月退款</span>红冲，系统已匹配原销售订单、退款流水与<span className="font-black text-primary">红冲发票</span>。当前金额<span className="font-black text-success">借贷平衡</span>，但因跨月确认规则不同，建议财务<span className="font-black text-warning">确认期间</span>后再推送。
                    </>
                  ) : (
                    <>
                      系统已完成订单、回款、费用与发票校验，当前凭证<span className="font-black text-success">借贷平衡</span>且证据链完整，可进入批量推送队列。
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <div className="rounded-2xl border border-white/80 bg-white/82 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div className="text-sm font-black text-foreground">生成状态</div>
                  <span className={`relative flex h-8 w-8 items-center justify-center rounded-full ${isPendingVoucher ? "bg-warning/10 text-warning" : "bg-success/10 text-success"}`}>
                    {isPendingVoucher ? <AlertTriangle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                  </span>
                </div>
                <div className="space-y-2 text-xs">
                  <StatusLine label="状态" value={selectedVoucher.status} tone={isPendingVoucher ? "warning" : "success"} />
                  <StatusLine label="下一步" value={selectedVoucher.nextStep} tone={isPendingVoucher ? "warning" : "primary"} />
                  <StatusLine label="生成耗时" value={selectedVoucher.duration} tone="muted" />
                  <div className="flex items-center justify-between rounded-xl bg-success/10 px-3 py-2 font-bold text-success">
                    <span>匹配结果</span>
                    <span className="inline-flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5" />借贷平衡</span>
                  </div>
                  {isPendingVoucher && (
                    <div className="flex items-center justify-between rounded-xl bg-warning/10 px-3 py-2 font-bold text-warning">
                      <span>期间状态</span>
                      <span>待确认</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-white/80 bg-white/82 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div className="text-sm font-black text-foreground">当前处理建议</div>
                  <span className={`rounded-md px-2 py-1 text-[10px] font-black ${isPendingVoucher ? "bg-warning/10 text-warning" : "bg-primary/10 text-primary"}`}>AI</span>
                </div>
                <div className="rounded-xl bg-primary/5 p-3 text-xs leading-relaxed text-muted-foreground">
                  {isPendingVoucher ? "先确认红冲所属期间，再纳入推送队列；若跨月规则确认无误，可与其他 5 张凭证一起推送财务系统。" : "证据链完整且借贷平衡，建议纳入本批次一键推送，减少手工录入和重复核验。"}
                </div>
              </div>

              <div className="rounded-2xl border border-white/80 bg-white/82 p-4">
                <div className="mb-3 text-sm font-black text-foreground">关联证据链</div>
                <div className="grid grid-cols-2 gap-2">
                  {selectedVoucher.docs.map(([Icon, value, label], index) => {
                    const DocIcon = Icon as LucideIcon;
                    const waiting = isPendingVoucher && label === "跨月挂账记录";
                    return (
                      <div key={label as string} className="motion-card rounded-xl border border-primary/10 bg-primary/5 p-3" style={motionDelay(index, 320)}>
                        <div className="flex items-center justify-between">
                          <DocIcon className="h-4 w-4 text-primary" />
                          <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-black ${waiting ? "bg-warning/10 text-warning" : "bg-success/10 text-success"}`}>
                            {waiting ? "待确认" : index === 2 ? "已核验" : "已匹配"}
                          </span>
                        </div>
                        <div className="mt-2 text-lg font-black text-foreground">{value as string}</div>
                        <div className="text-[11px] font-semibold text-muted-foreground">{label as string}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-auto grid gap-2 rounded-2xl border border-primary/10 bg-white/70 p-3">
                <button className="motion-card rounded-xl bg-gradient-primary px-4 py-3 text-sm font-bold text-primary-foreground shadow-soft transition hover:-translate-y-0.5">{primaryAction}</button>
                <button className="motion-card rounded-xl border border-primary/25 bg-white/75 px-4 py-3 text-sm font-bold text-primary transition hover:-translate-y-0.5">下载凭证</button>
                {isPendingVoucher && <button className="rounded-xl px-4 py-2 text-xs font-black text-warning transition hover:bg-warning/10">标记为需人工处理</button>}
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/10 bg-gradient-to-r from-primary/10 via-white/90 to-success/10 px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <ClipboardCheck className="h-4 w-4" />
              </span>
              <div>
                <div className="text-sm font-black text-foreground">批量生成队列已就绪</div>
                <div className="text-xs text-muted-foreground">5 张凭证已生成，可直接推送；1 张凭证待复核后并入本批次。</div>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="rounded-xl bg-gradient-primary px-4 py-2.5 text-xs font-black text-primary-foreground shadow-soft">一键推送 5 张</button>
              <button className="rounded-xl border border-warning/25 bg-warning/10 px-4 py-2.5 text-xs font-black text-warning">查看待复核</button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

const BatchMetric = ({ label, value, tone }: { label: string; value: string; tone: "success" | "warning" | "primary" }) => {
  const toneClass = {
    success: "border-success/20 bg-success/10 text-success",
    warning: "border-warning/25 bg-warning/10 text-warning",
    primary: "border-primary/20 bg-primary/10 text-primary",
  }[tone];

  return (
    <div className={`motion-card rounded-2xl border px-4 py-3 ${toneClass}`}>
      <div className="text-[11px] font-bold opacity-80">{label}</div>
      <div className="mt-1 text-lg font-black tracking-tight">{value}</div>
    </div>
  );
};

const StatusLine = ({ label, value, tone }: { label: string; value: string; tone: "success" | "warning" | "primary" | "muted" }) => {
  const toneClass = {
    success: "bg-success/10 text-success",
    warning: "bg-warning/10 text-warning",
    primary: "bg-primary/10 text-primary",
    muted: "bg-muted text-muted-foreground",
  }[tone];

  return (
    <div className="flex items-center justify-between rounded-xl bg-muted/35 px-3 py-2">
      <span className="font-semibold text-muted-foreground">{label}</span>
      <span className={`rounded-md px-2 py-1 text-[11px] font-black ${toneClass}`}>{value}</span>
    </div>
  );
};

const SummaryPill = ({ label, value, tone }: { label: string; value: string; tone: "success" | "warning" | "primary" }) => {
  const toneClass = {
    success: "bg-success/10 text-success",
    warning: "bg-warning/10 text-warning",
    primary: "bg-primary/10 text-primary",
  }[tone];

  return (
    <div className={`rounded-xl px-3 py-2 ${toneClass}`}>
      <div className="text-[10px] font-bold opacity-80">{label}</div>
      <div className="mt-0.5 truncate text-sm font-black">{value}</div>
    </div>
  );
};

const FeatureCard = ({
  icon: Icon,
  title,
  subtitle,
  action,
  tone,
  delayIndex,
  children,
}: {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  action: string;
  tone: string;
  delayIndex: number;
  children: ReactNode;
}) => (
  <div className="glass-card motion-section p-5" style={motionDelay(delayIndex)}>
    <div className="mb-4 flex items-start justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <div className={`motion-card flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${tone} shadow-soft`}>
          <Icon className="h-5 w-5 text-white" />
        </div>
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-foreground">{title}</h2>
          <p className="text-xs leading-relaxed text-muted-foreground">{subtitle}</p>
        </div>
      </div>
      <button className="motion-card shrink-0 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground shadow-soft hover:bg-primary/90">
        {action}
      </button>
    </div>
    {children}
  </div>
);

const AuditStepCard = ({ step, index }: { step: (typeof auditSteps)[number]; index: number }) => (
  <div className="motion-card min-w-0 flex-1 rounded-xl border border-border/60 bg-white/75 p-3" style={motionDelay(index, 220)}>
    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">{index + 1}</div>
    <div className="mt-3 text-sm font-semibold text-foreground">{step.label}</div>
    <div className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{step.desc}</div>
  </div>
);

const AuditStepConnector = () => (
  <div className="motion-section flex w-6 shrink-0 items-center justify-center" style={motionDelay(0, 340)} aria-hidden="true">
    <div className="flex h-8 w-8 items-center justify-center rounded-full border border-primary/20 bg-primary/5">
      <ArrowRight className="h-3.5 w-3.5 text-primary/70" />
    </div>
  </div>
);

const RiskMetric = ({ icon: Icon, label, value, delayIndex }: { icon: LucideIcon; label: string; value: string; delayIndex: number }) => (
  <div className="motion-card rounded-xl border border-border/60 bg-white/75 p-3" style={motionDelay(delayIndex, 180)}>
    <div className="flex items-center justify-between">
      <span className="text-xs text-muted-foreground">{label}</span>
      <Icon className="h-4 w-4 text-primary" />
    </div>
    <FinanceCountText className="mt-2 block text-2xl font-bold text-foreground" value={value} duration={720} />
  </div>
);

const RiskDetailCard = ({
  risk,
  index,
  onViewEvidence,
}: {
  risk: (typeof riskDetails)[number];
  index: number;
  onViewEvidence: (risk: (typeof riskDetails)[number]) => void;
}) => (
  <div className="motion-card rounded-xl border border-border/60 bg-white/80 p-4" style={motionDelay(index, 260)}>
    <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-semibold text-foreground">{risk.title}</h3>
          <span className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${riskTone[risk.tone as keyof typeof riskTone]}`}>{risk.level}</span>
        </div>
        <div className="mt-1 flex flex-wrap gap-3 text-[11px] text-muted-foreground">
          <span>责任主体：{risk.owner}</span>
          <span>影响金额：{risk.amount}</span>
        </div>
      </div>
      <button
        type="button"
        className="flex shrink-0 items-center gap-1 rounded-md border border-primary/25 bg-primary/5 px-2 py-1 text-[11px] font-semibold text-primary transition-colors hover:border-primary/45 hover:bg-primary/10"
        onClick={() => onViewEvidence(risk)}
      >
        查看凭证链
        <ChevronRight className="h-3 w-3" />
      </button>
    </div>
    <div className="mt-3 grid gap-3 xl:grid-cols-[1fr_1fr_0.8fr]">
      <RiskTextBlock label="异常证据" text={risk.evidence} />
      <RiskTextBlock label="AI 判断" text={risk.ai} />
      <RiskTextBlock label="下一步动作" text={risk.action} strong />
    </div>
  </div>
);

const RiskTextBlock = ({ label, text, strong }: { label: string; text: string; strong?: boolean }) => (
  <div className="rounded-lg border border-border/50 bg-muted/20 p-3">
    <div className="text-[10px] font-semibold text-muted-foreground">{label}</div>
    <p className={`mt-1 text-xs leading-relaxed ${strong ? "font-semibold text-foreground" : "text-muted-foreground"}`}>{text}</p>
  </div>
);

const EvidenceChainModal = ({ risk, onClose }: { risk: (typeof riskDetails)[number]; onClose: () => void }) => (
  <div className="fixed inset-0 z-[90] bg-slate-950/35 p-5 backdrop-blur-md" role="dialog" aria-modal="true" aria-label={`${risk.title}凭证链详情`}>
    <div className="mx-auto flex h-full max-w-6xl items-center justify-center">
      <div className="max-h-full w-full overflow-hidden rounded-2xl border border-white/70 bg-white shadow-[0_42px_120px_-74px_rgba(30,64,175,0.9)]">
        <div className="flex items-start justify-between gap-4 border-b border-border/70 bg-gradient-to-r from-white via-sky-50 to-blue-50 px-5 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-primary">
              <Database className="h-4 w-4" />
              凭证链详情
              <span className={`rounded-md border px-2 py-0.5 text-[10px] ${riskTone[risk.tone as keyof typeof riskTone]}`}>{risk.level}</span>
              <span className="rounded-md bg-success/10 px-2 py-0.5 text-[10px] text-success">AI 置信度 {risk.confidence}</span>
            </div>
            <h2 className="mt-2 text-xl font-bold tracking-tight text-foreground">{risk.title}</h2>
            <p className="mt-1 max-w-4xl text-sm leading-relaxed text-muted-foreground">
              围绕 {risk.owner} 的 {risk.amount} 影响金额，展示从业务单据、资金流水、发票凭证到申报底表的完整核验路径。
            </p>
          </div>
          <button
            type="button"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-white text-muted-foreground shadow-soft transition hover:border-primary/30 hover:text-foreground"
            aria-label="关闭凭证链详情"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[calc(100vh-150px)] overflow-y-auto p-5 scrollbar-thin">
          <div className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
            <div className="overflow-hidden rounded-xl border border-border/60 bg-slate-950">
              <img
                src="/finance-evidence-chain.png"
                alt="AI 财务对账凭证材料包"
                className="h-full min-h-[310px] w-full object-cover opacity-95"
              />
            </div>

            <div className="space-y-4">
              <div className="rounded-xl border border-border/60 bg-muted/20 p-4">
                <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
                  <ListChecks className="h-4 w-4 text-primary" />
                  证据链节点
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {risk.chain.map((node, index) => (
                    <div key={node} className="flex items-center gap-2">
                      <span className="rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-xs font-semibold text-primary">{node}</span>
                      {index < risk.chain.length - 1 && <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />}
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <EvidenceKpi label="影响主体" value={risk.owner} icon={Landmark} />
                <EvidenceKpi label="影响金额" value={risk.amount} icon={Banknote} />
                <EvidenceKpi label="核验置信度" value={risk.confidence} icon={ShieldCheck} />
              </div>

              <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                  <Bot className="h-4 w-4" />
                  AI 核验结论
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{risk.ai}</p>
                <div className="mt-3 rounded-lg border border-white/70 bg-white/80 p-3 text-xs font-semibold leading-relaxed text-foreground">
                  建议动作：{risk.action}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
            <div className="rounded-xl border border-border/60 bg-white">
              <div className="flex items-center gap-2 border-b border-border/60 px-4 py-3 text-sm font-semibold text-foreground">
                <FileText className="h-4 w-4 text-primary" />
                关联凭证与数据明细
              </div>
              <div className="grid grid-cols-[1fr_1fr_0.9fr_0.8fr_1.1fr] bg-muted/40 px-4 py-2 text-[11px] font-semibold text-muted-foreground">
                <span>单据编号</span>
                <span>数据类型</span>
                <span>金额</span>
                <span>状态</span>
                <span>说明</span>
              </div>
              {risk.documents.map((row) => (
                <div key={row[0]} className="grid grid-cols-[1fr_1fr_0.9fr_0.8fr_1.1fr] items-center border-t border-border/50 px-4 py-3 text-xs">
                  <span className="font-semibold text-foreground">{row[0]}</span>
                  <span className="text-muted-foreground">{row[1]}</span>
                  <span className="font-semibold text-foreground">{row[2]}</span>
                  <span className={row[3].includes("缺口") || row[3].includes("待") || row[3].includes("部分") ? "font-semibold text-warning" : "font-semibold text-success"}>{row[3]}</span>
                  <span className="text-muted-foreground">{row[4]}</span>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-border/60 bg-white p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
                <Clock className="h-4 w-4 text-primary" />
                AI 核验过程
              </div>
              <div className="space-y-3">
                {risk.auditTrail.map((step, index) => (
                  <div key={step} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">{index + 1}</span>
                      {index < risk.auditTrail.length - 1 && <span className="h-full w-px bg-border" />}
                    </div>
                    <div className="pb-3 text-xs leading-relaxed text-muted-foreground">{step}</div>
                  </div>
                ))}
              </div>
              <div className="mt-2 rounded-lg border border-success/20 bg-success/10 p-3 text-xs font-semibold leading-relaxed text-success">
                已生成可审计凭证链：业务单据、资金流水、发票状态、申报影响和处置建议均可追溯。
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const EvidenceKpi = ({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) => (
  <div className="rounded-xl border border-border/60 bg-white/80 p-3">
    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
      {label}
      <Icon className="h-4 w-4 text-primary" />
    </div>
    <div className="mt-2 truncate text-sm font-bold text-foreground">{value}</div>
  </div>
);

const PanelTitle = ({ icon: Icon, title, subtitle }: { icon: LucideIcon; title: string; subtitle: string }) => (
  <div className="flex min-w-0 items-center gap-2">
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-primary">
      <Icon className="h-4 w-4 text-primary-foreground" />
    </div>
    <div className="min-w-0">
      <h2 className="text-base font-semibold text-foreground">{title}</h2>
      <p className="text-[11px] leading-relaxed text-muted-foreground">{subtitle}</p>
    </div>
  </div>
);

const PanelHeader = ({ icon, title, subtitle }: { icon: LucideIcon; title: string; subtitle: string }) => (
  <div className="mb-4 flex items-center justify-between gap-3">
    <PanelTitle icon={icon} title={title} subtitle={subtitle} />
    <button className="flex shrink-0 items-center gap-1 rounded-md border border-primary/30 bg-primary/5 px-2 py-1 text-[11px] text-primary">
      <Sparkles className="h-3 w-3" />
      AI
    </button>
  </div>
);

const ConnectionRow = ({ icon: Icon, label, value, delayIndex }: { icon: LucideIcon; label: string; value: string; delayIndex: number }) => (
  <div className="motion-card flex items-center justify-between rounded-xl border border-border/60 bg-white/75 px-3 py-3" style={motionDelay(delayIndex, 180)}>
    <div className="flex items-center gap-2 text-sm text-foreground">
      <Icon className="h-4 w-4 text-primary" />
      {label}
    </div>
    <span className="text-xs font-semibold text-success">{value}</span>
  </div>
);

const FinanceCountText = ({ value, className, duration = 800 }: { value: string; className?: string; duration?: number }) => {
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    const match = value.match(/-?[\d,]+(?:\.\d+)?/);
    if (!match) {
      setDisplayValue(value);
      return;
    }

    const numericText = match[0];
    const normalized = numericText.replace(/,/g, "");
    const target = Number(normalized);
    if (!Number.isFinite(target)) {
      setDisplayValue(value);
      return;
    }

    const decimals = normalized.includes(".") ? normalized.split(".")[1].length : 0;
    const prefix = value.slice(0, match.index);
    const suffix = value.slice((match.index ?? 0) + numericText.length);
    const formatter = new Intl.NumberFormat("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });

    const startTime = window.performance.now();
    const easeOutCubic = (progress: number) => 1 - Math.pow(1 - progress, 3);

    const timer = window.setInterval(() => {
      const now = window.performance.now();
      const progress = Math.min(1, (now - startTime) / duration);
      const currentValue = target * easeOutCubic(progress);
      setDisplayValue(`${prefix}${formatter.format(currentValue)}${suffix}`);

      if (progress >= 1) {
        setDisplayValue(value);
        window.clearInterval(timer);
      }
    }, 16);

    return () => window.clearInterval(timer);
  }, [duration, value]);

  return <span className={className}>{displayValue}</span>;
};

export default AiFinance;

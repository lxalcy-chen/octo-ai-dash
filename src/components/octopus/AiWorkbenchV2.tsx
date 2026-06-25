import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Expand,
  FileText,
  ListChecks,
  Mic,
  Paperclip,
  Send,
  ShieldAlert,
  Target,
  TrendingUp,
} from "lucide-react";
import { dashboardDataPresets, DashboardMode } from "./dashboardDataPresets";

type AiWorkbenchV2Props = {
  mode: DashboardMode;
};

type WorkbenchState = "dashboard" | "chat" | "processing" | "result";
type AiPanelConfig = (typeof dashboardDataPresets)[DashboardMode]["aiPanel"];

type ChatSummary = {
  question: string;
  conclusion: string;
};

const riskSkus = [
  { sku: "SKU-A239", name: "保温杯套装", refundRate: "18.6%", compensation: "¥3,240", impact: -8420, level: "高" },
  { sku: "SKU-B102", name: "儿童雨衣", refundRate: "15.2%", compensation: "¥2,180", impact: -6180, level: "中高" },
  { sku: "SKU-C887", name: "收纳箱", refundRate: "13.9%", compensation: "¥1,740", impact: -4960, level: "中高" },
];

const actionItems = [
  "暂停高退款 SKU 放量计划",
  "降低低 ROI 渠道预算",
  "将异常商品加入售后重点跟踪清单",
  "生成运营复盘表",
  "通知负责人二次确认",
];

const executionLogs = [
  "14:32 已读取近 7 日经营数据",
  "14:33 已锁定 3 个高风险 SKU",
  "14:34 已暂停 2 个异常放量计划",
  "14:35 已生成售后重点清单",
  "14:35 已生成复盘建议",
];

const buildAnswer = (mode: DashboardMode, question: string) => {
  const preset = dashboardDataPresets[mode];
  const { metrics } = preset;
  const isRisk = mode === "risk";

  return {
    conclusion: isRisk
      ? `今日成交额 ${formatYuan(metrics.grossSales)}，但真实利润为 ${formatYuan(metrics.netProfit)}，利润质量偏低。`
      : `今日成交额 ${formatYuan(metrics.grossSales)}，真实利润 ${formatYuan(metrics.netProfit)}，整体经营质量稳定。`,
    reasons: isRisk
      ? [
          `退款率 ${metrics.refundRate.toFixed(2)}%，退款冲减偏高。`,
          `投放费用占比 ${metrics.adSpendRatio.toFixed(1)}%，放量效率开始拖累利润。`,
          `售后赔付 ${formatYuan(metrics.afterSalesCost)} 与退货折损继续侵蚀毛利。`,
        ]
      : [
          `退款率 ${metrics.refundRate.toFixed(2)}%，仍在可控范围。`,
          `投放费用占比 ${metrics.adSpendRatio.toFixed(1)}%，消耗结构健康。`,
          "高利润 SKU 贡献稳定，适合继续观察放量。",
        ],
    actions: isRisk
      ? ["先暂停高退款 SKU 放量", "下调低 ROI 计划预算", "把售后赔付异常商品拉入重点清单"]
      : ["保持高利润 SKU 投放节奏", "继续观察轻微退款商品", "复盘高转化渠道素材"],
    followups: ["继续追问到 SKU", "查看渠道明细", "生成处理方案"],
    question,
  };
};

const formatNumber = (value: number) => value.toLocaleString("zh-CN", { maximumFractionDigits: 0 });
const formatYuan = (value: number) => `${value < 0 ? "-¥" : "¥"}${formatNumber(Math.abs(value))}`;

export const AiWorkbenchV2 = ({ mode }: AiWorkbenchV2Props) => {
  const [state, setState] = useState<WorkbenchState>("dashboard");
  const [command, setCommand] = useState("");
  const [submittedQuestion, setSubmittedQuestion] = useState("");
  const [visibleAnswerCount, setVisibleAnswerCount] = useState(0);
  const [processingStep, setProcessingStep] = useState(0);
  const [recentSummary, setRecentSummary] = useState<ChatSummary | null>(null);
  const [handled, setHandled] = useState(false);
  const preset = dashboardDataPresets[mode];
  const panel = preset.aiPanel;
  const isRisk = mode === "risk";
  const answer = useMemo(() => (submittedQuestion ? buildAnswer(mode, submittedQuestion) : null), [mode, submittedQuestion]);

  useEffect(() => {
    setState("dashboard");
    setSubmittedQuestion("");
    setVisibleAnswerCount(0);
    setProcessingStep(0);
    setRecentSummary(null);
    setHandled(false);
  }, [mode]);

  useEffect(() => {
    if (state !== "chat" || !answer) return;

    setVisibleAnswerCount(0);
    const timers = [0, 1, 2, 3].map((_, index) =>
      window.setTimeout(() => {
        setVisibleAnswerCount(index + 1);
      }, 420 + index * 620),
    );

    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [answer, state]);

  useEffect(() => {
    if (state !== "processing") return;

    setProcessingStep(0);
    window.dispatchEvent(new CustomEvent("ai-risk-task-status", { detail: { status: "processing" } }));
    const timers = [1, 2, 3, 4].map((step) =>
      window.setTimeout(() => {
        setProcessingStep(step);
        if (step === 4) {
          window.setTimeout(() => {
            setHandled(true);
            setState("result");
            window.dispatchEvent(new CustomEvent("ai-risk-task-status", { detail: { status: "done" } }));
          }, 760);
        }
      }, step * 1250),
    );

    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [state]);

  const fillQuestion = (question: string) => {
    setSubmittedQuestion(question);
    setCommand("");
    setState("chat");
  };

  const submitQuestion = () => {
    const nextQuestion = command.trim();
    if (!nextQuestion) return;

    setSubmittedQuestion(nextQuestion);
    setCommand("");
    setState("chat");
  };

  const returnDashboard = () => {
    if (answer) {
      setRecentSummary({ question: answer.question, conclusion: answer.conclusion });
    }
    setState("dashboard");
  };

  const startProcessing = () => {
    setState("processing");
  };

  return (
    <aside className="ai-workbench-v2 relative flex h-full min-h-0 w-[420px] shrink-0 flex-col overflow-hidden rounded-[28px] border border-white/25 bg-[linear-gradient(180deg,#0F6BFF_0%,#2388FF_48%,#5AA8FF_100%)] px-5 py-5 shadow-[0_28px_70px_-34px_rgba(15,71,170,0.58)]">
      <div className="pointer-events-none absolute -right-20 top-12 h-56 w-56 rounded-full bg-white/13 blur-3xl" />
      <div className="pointer-events-none absolute -left-16 bottom-16 h-56 w-56 rounded-full bg-cyan-200/16 blur-3xl" />
      <div className="pointer-events-none absolute inset-0 opacity-[0.18] [background-image:linear-gradient(90deg,rgba(255,255,255,.16)_1px,transparent_1px),linear-gradient(180deg,rgba(255,255,255,.12)_1px,transparent_1px)] [background-size:36px_36px]" />

      <AiWorkbenchHeader state={state} processingStep={processingStep} onBack={state === "dashboard" ? undefined : returnDashboard} />

      <div key={`${mode}-${state}`} className="relative mt-5 flex min-h-0 flex-1 flex-col animate-[fadeIn_420ms_ease_both]">
        <div className={`ai-panel-scroll min-h-0 flex-1 overflow-y-auto overflow-x-hidden scrollbar-thin ${state === "chat" ? "rounded-[24px] pr-0" : "pr-1"}`}>
          {state === "dashboard" && (
            <AiDashboardState
              panel={panel}
              isRisk={isRisk}
              recentSummary={recentSummary}
              handled={handled}
              onFillQuestion={fillQuestion}
              onContinueChat={() => setState("chat")}
              onProcess={startProcessing}
            />
          )}
          {state === "chat" && answer && (
            <AiChatState
              question={submittedQuestion}
              answer={answer}
              visibleAnswerCount={visibleAnswerCount}
              onBack={returnDashboard}
              onFollowup={fillQuestion}
            />
          )}
          {state === "chat" && !answer && <ChatEmptyState />}
          {state === "processing" && <AiProcessingState step={processingStep} />}
          {state === "result" && <AiResultState onChat={() => setState("chat")} onBack={returnDashboard} />}
        </div>

        {(state === "dashboard" || state === "chat") && (
          <QuestionInput command={command} setCommand={setCommand} onSubmit={submitQuestion} inChatMode={state === "chat"} />
        )}
      </div>
    </aside>
  );
};

const AiWorkbenchHeader = ({
  state,
  processingStep,
  onBack,
}: {
  state: WorkbenchState;
  processingStep: number;
  onBack?: () => void;
}) => {
  const statusText =
    state === "chat"
      ? "正在生成经营回答"
      : state === "processing"
        ? `正在执行 ${Math.min(100, processingStep * 25)}%`
        : state === "result"
          ? "处理结果已生成"
          : "正在监控 12 个经营任务";

  return (
    <div className="relative flex shrink-0 items-center gap-3">
      <div className="ai-avatar-pulse-v2 grid h-[54px] w-[54px] shrink-0 place-items-center rounded-full border border-white/45 bg-white shadow-[0_18px_36px_-22px_rgba(15,71,170,0.72)]">
        <img src="/logo-clean.png" alt="小八" className="h-11 w-11 object-contain" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[18px] font-bold text-white">小八 · 运营分析师</div>
        <div className="mt-1 flex items-center gap-2 text-[12px] font-bold text-blue-50/90">
          <span className="live-status-dot-v2 h-2 w-2 rounded-full bg-[#25C46A]" />
          在线
          <span className="h-1 w-1 rounded-full bg-white/38" />
          {statusText}
        </div>
      </div>
      {onBack ? (
        <button type="button" className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-2xl border border-white/24 bg-white/12 px-3 text-[12px] font-bold text-white transition hover:bg-white/20" onClick={onBack}>
          <ArrowLeft className="h-3.5 w-3.5" />
          返回待办
        </button>
      ) : (
        <button type="button" className="grid h-9 w-9 place-items-center rounded-2xl border border-white/24 bg-white/10 text-white transition hover:bg-white/18">
          <Expand className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};

const AiDashboardState = ({
  panel,
  isRisk,
  recentSummary,
  handled,
  onFillQuestion,
  onContinueChat,
  onProcess,
}: {
  panel: AiPanelConfig;
  isRisk: boolean;
  recentSummary: ChatSummary | null;
  handled: boolean;
  onFillQuestion: (question: string) => void;
  onContinueChat: () => void;
  onProcess: () => void;
}) => (
  <>
    <section className="ai-greeting-panel relative">
      <div className="text-[23px] font-bold leading-tight text-white">{panel.greeting}</div>
      <div className="mt-1.5 text-[14px] font-bold text-blue-50/90">{panel.summary}</div>
    </section>

    {recentSummary && (
      <button type="button" className="mt-4 w-full rounded-[18px] border border-white/44 bg-white/22 px-3.5 py-3 text-left text-white shadow-[inset_0_1px_0_rgba(255,255,255,.18)] backdrop-blur-xl transition hover:bg-white/28" onClick={onContinueChat}>
        <div className="flex items-center justify-between gap-3">
          <span className="text-[12px] font-bold text-blue-50/86">最近问答</span>
          <span className="text-[11px] font-bold">继续追问</span>
        </div>
        <div className="mt-1 truncate text-[13px] font-bold">{recentSummary.question}</div>
        <div className="mt-1 line-clamp-2 text-[11px] font-semibold leading-relaxed text-blue-50/80">{recentSummary.conclusion}</div>
      </button>
    )}

    <section className="relative mt-4">
      <div className="mb-2 text-[13px] font-bold text-white">今日重点事项</div>
      <article className={`ai-task-card ai-task-card-primary rounded-[22px] border border-white/64 bg-white/[0.94] p-3.5 shadow-[0_18px_42px_-28px_rgba(6,45,130,0.68)] backdrop-blur-2xl ${handled ? "opacity-95" : ""}`}>
        <div className="flex items-center justify-between">
          <div className={`grid h-9 w-9 place-items-center rounded-full border ${handled ? "border-[#25C46A]/16 bg-[#25C46A]/10 text-[#18A957]" : isRisk ? "border-[#FF8A1F]/16 bg-[#FF8A1F]/10 text-[#FF8A1F]" : "border-[#25C46A]/16 bg-[#25C46A]/10 text-[#18A957]"}`}>
            {handled ? <CheckCircle2 className="h-4 w-4" /> : isRisk ? <ShieldAlert className="h-4 w-4" /> : <Target className="h-4 w-4" />}
          </div>
          <span className={`priority-badge-v2 rounded-full border px-2.5 py-1 text-[10px] font-bold ${handled ? "border-[#25C46A]/16 bg-[#25C46A]/10 text-[#18A957]" : isRisk ? "border-[#FF8A1F]/16 bg-[#FF8A1F]/8 text-[#FF8A1F]" : "border-[#25C46A]/16 bg-[#25C46A]/10 text-[#18A957]"}`}>
            {handled ? "已处理" : panel.priorityTag}
          </span>
        </div>
        <h3 className="mt-3 text-[16px] font-bold text-[#10233F]">{handled ? "高风险商品已处理" : panel.priorityTitle}</h3>
        <p className="mt-1 text-[12px] font-semibold leading-relaxed text-[#66768F]">{handled ? "AI 已完成处理并生成复盘结果，可继续查看明细或追问。" : panel.priorityDesc}</p>
        <div className="mt-2 flex gap-2">
          {(handled ? ["已暂停异常放量", "复盘已生成"] : isRisk ? ["退款损耗上升", "售后赔付增加"] : ["利润率稳定", "可适度放量"]).map((tag) => (
            <span key={tag} className={`rounded-full px-2 py-1 text-[10px] font-bold ${handled ? "bg-[#25C46A]/10 text-[#18A957]" : isRisk ? "bg-[#FF8A1F]/8 text-[#D66A00]" : "bg-[#25C46A]/10 text-[#18A957]"}`}>
              {tag}
            </span>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between">
          <button type="button" className="inline-flex items-center gap-1 text-[12px] font-bold text-[#1677FF] transition hover:text-[#0F66E8]">
            {handled ? "查看复盘" : "查看详情"}
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button type="button" className="primary-action-arrow-v2 inline-flex min-w-[106px] items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#1268F3] to-[#35A6FF] px-3.5 py-2 text-[12px] font-bold text-white shadow-[0_16px_34px_-22px_rgba(24,104,240,0.95)]" onClick={handled ? onContinueChat : onProcess}>
            {handled ? "继续追问" : panel.priorityButton}
            <ChevronRight className="h-3.5 w-3.5 transition-transform" />
          </button>
        </div>
      </article>

      <div className="mt-3 space-y-2.5">
        {panel.secondaryTasks.map((task, index) => {
          const Icon = index === 0 ? TrendingUp : FileText;
          return (
            <button key={task.title} type="button" className="ai-task-card side-suggestion-idle flex w-full items-center gap-3 rounded-[18px] border border-white/48 bg-white/[0.84] px-3.5 py-2.5 text-left shadow-[0_12px_30px_rgba(20,95,180,0.10)] backdrop-blur-xl" style={{ animationDelay: `${160 + index * 80}ms` }}>
              <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${index === 1 ? "bg-[#25C46A]/10 text-[#25C46A]" : "bg-[#1677FF]/10 text-[#1677FF]"}`}>
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-bold text-[#10233F]">{task.title}</span>
                <span className="mt-0.5 block truncate text-[10px] font-semibold text-[#66768F]">{task.desc}</span>
              </span>
              <span className="shrink-0 rounded-full bg-[#1677FF]/8 px-2 py-1 text-[10px] font-bold text-[#1677FF]">{task.button}</span>
            </button>
          );
        })}
      </div>
    </section>

    <section className="relative mt-4 pb-1">
      <div className="mb-2 flex items-center justify-between">
        <div className="text-[13px] font-bold text-white">你可以问小八</div>
        <button type="button" className="text-[11px] font-bold text-white/84 transition hover:text-white">换一批</button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {panel.quickQuestions.map((question) => (
          <button key={question} type="button" className="quick-pill-idle h-9 rounded-full border border-white/45 bg-white/24 px-3 text-[11px] font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] transition active:scale-[0.98]" onClick={() => onFillQuestion(question)}>
            {question}
          </button>
        ))}
      </div>
    </section>
  </>
);

const AiChatState = ({
  question,
  answer,
  visibleAnswerCount,
  onBack,
  onFollowup,
}: {
  question: string;
  answer: ReturnType<typeof buildAnswer>;
  visibleAnswerCount: number;
  onBack: () => void;
  onFollowup: (question: string) => void;
}) => (
  <section className="flex min-h-full flex-col rounded-[24px] border border-white/50 bg-white/[0.94] p-4 text-[#10233F] shadow-[0_18px_42px_-28px_rgba(6,45,130,0.68)] backdrop-blur-2xl">
    <div className="flex items-start justify-between gap-3">
      <div>
        <div className="text-[16px] font-bold">AI 经营问答</div>
        <div className="mt-1 text-[11px] font-semibold text-[#66768F]">读取订单、退款、投放与售后赔付后生成回答</div>
      </div>
      <button type="button" className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-[#1677FF]/8 px-3 text-[11px] font-bold text-[#1677FF] transition hover:bg-[#1677FF]/12" onClick={onBack}>
        <ArrowLeft className="h-3.5 w-3.5" />
        返回待办
      </button>
    </div>

    <DataScanStrip />

    <div className="mt-4 flex justify-end">
      <div className="max-w-[82%] rounded-[18px] rounded-tr-md bg-[#1677FF] px-4 py-3 text-[13px] font-bold leading-relaxed text-white shadow-[0_14px_28px_-20px_rgba(22,119,255,0.9)]">
        {question}
      </div>
    </div>

    <div className="mt-5 flex items-start gap-3">
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#EAF3FF]">
        <img src="/logo-clean.png" alt="小八" className="h-7 w-7 object-contain" />
      </div>
      <div className="min-w-0 flex-1 space-y-3">
        {visibleAnswerCount === 0 && (
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#1677FF]/8 px-3 py-2 text-[12px] font-bold text-[#1677FF]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
            正在分析经营数据
          </div>
        )}
        {visibleAnswerCount >= 1 && <AnswerBlock title="核心结论" items={[answer.conclusion]} tone="blue" />}
        {visibleAnswerCount >= 2 && <AnswerBlock title="主要原因" items={answer.reasons} tone="orange" />}
        {visibleAnswerCount >= 3 && <AnswerBlock title="建议动作" items={answer.actions} tone="green" />}
        {visibleAnswerCount >= 4 && (
          <div className="rounded-[16px] border border-[#E4EEFF] bg-[#F7FAFF] px-3.5 py-3">
            <div className="text-[12px] font-bold text-[#10233F]">可继续追问</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {answer.followups.map((item) => (
                <button key={item} type="button" className="rounded-full bg-[#1677FF]/8 px-3 py-1.5 text-[11px] font-bold text-[#1677FF]" onClick={() => onFollowup(item)}>
                  {item}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  </section>
);

const ChatEmptyState = () => (
  <section className="flex min-h-full flex-col justify-center rounded-[24px] border border-white/50 bg-white/[0.94] p-5 text-center text-[#10233F]">
    <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#1677FF]/8 text-[#1677FF]">
      <BarChart3 className="h-5 w-5" />
    </div>
    <div className="mt-3 text-[16px] font-bold">AI 经营问答</div>
    <p className="mt-1 text-[12px] font-semibold text-[#66768F]">输入问题后，我会读取经营数据并给出结构化回答。</p>
  </section>
);

const DataScanStrip = () => (
  <div className="relative mt-4 overflow-hidden rounded-[16px] border border-[#1677FF]/10 bg-[#F2F8FF] px-3 py-2">
    <div className="absolute inset-y-0 left-0 w-20 animate-[scanLine_1.8s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/80 to-transparent" />
    <div className="relative flex items-center justify-between gap-2 text-[10px] font-black text-[#1677FF]">
      {["订单", "退款", "投放", "售后赔付"].map((item) => (
        <span key={item} className="rounded-full bg-white/75 px-2 py-1 shadow-[inset_0_1px_0_rgba(255,255,255,.9)]">{item}</span>
      ))}
    </div>
  </div>
);

const AnswerBlock = ({ title, items, tone }: { title: string; items: string[]; tone: "blue" | "orange" | "green" }) => {
  const toneClass = tone === "orange" ? "border-[#FF8A1F]/16 bg-[#FFF7ED] text-[#9A4D00]" : tone === "green" ? "border-[#25C46A]/16 bg-[#F0FFF7] text-[#16784A]" : "border-[#1677FF]/12 bg-[#F7FAFF] text-[#42526A]";
  return (
    <div className={`rounded-[16px] border px-3.5 py-3 ${toneClass}`}>
      <div className="text-[12px] font-black text-[#10233F]">{title}</div>
      <div className="mt-2 space-y-1.5 text-[12px] font-semibold leading-relaxed">
        {items.map((item) => (
          <div key={item} className="flex gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
            <TypewriterText text={item} speed={10} />
          </div>
        ))}
      </div>
    </div>
  );
};

const AiProcessingState = ({ step }: { step: number }) => {
  const progress = Math.min(100, step * 25);
  return (
    <section className="relative min-h-full overflow-hidden rounded-[24px] border border-white/50 bg-white/[0.94] p-4 text-[#10233F] shadow-[0_18px_42px_-28px_rgba(6,45,130,0.68)] backdrop-blur-2xl">
      <div className="pointer-events-none absolute inset-0 opacity-[0.45] [background-image:linear-gradient(90deg,rgba(22,119,255,.08)_1px,transparent_1px),linear-gradient(180deg,rgba(22,119,255,.08)_1px,transparent_1px)] [background-size:28px_28px]" />
      <div className="relative">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-[17px] font-black">AI 正在处理高风险商品</div>
            <p className="mt-1 text-[12px] font-semibold text-[#66768F]">正在分析退款、售后、投放与 SKU 利润数据</p>
          </div>
          <span className="rounded-full border border-[#1677FF]/14 bg-[#1677FF]/8 px-3 py-1 text-[11px] font-black text-[#1677FF]">{progress}%</span>
        </div>

        <AiStepProgress step={step} />
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#EAF2FF]">
          <div className="h-full rounded-full bg-gradient-to-r from-[#1677FF] via-[#35A6FF] to-[#25C46A] transition-all duration-700" style={{ width: `${progress}%` }} />
        </div>

        <div className="mt-4 grid gap-3">
          <ProcessCard active={step >= 1} title="Step 1：读取异常数据" desc="正在读取近 7 日订单、退款、售后赔付与投放数据...">
            <div className="flex flex-wrap gap-2">
              {["订单", "退款", "售后", "投放", "SKU"].map((item, index) => (
                <span key={item} className={`rounded-full px-2.5 py-1 text-[10px] font-black transition ${step >= 1 ? "bg-[#1677FF]/8 text-[#1677FF]" : "bg-slate-100 text-slate-400"}`} style={{ transitionDelay: `${index * 90}ms` }}>
                  {item}
                </span>
              ))}
            </div>
          </ProcessCard>

          <ProcessCard active={step >= 2} title="Step 2：定位高风险商品" desc="已识别 3 个退款异常 SKU，正在计算真实利润影响...">
            <RiskSkuList active={step >= 2} />
          </ProcessCard>

          <ProcessCard active={step >= 3} title="Step 3：生成处理方案" desc="正在生成处理动作：限流、暂停放量、售后标记、单独复盘...">
            <div className="grid gap-1.5">
              {actionItems.map((item, index) => (
                <div key={item} className="flex items-center gap-2 text-[11px] font-bold text-[#42526A]">
                  {step >= 3 && index < 3 ? <CheckCircle2 className="h-3.5 w-3.5 text-[#25C46A]" /> : <Clock3 className="h-3.5 w-3.5 text-[#1677FF]" />}
                  {item}
                </div>
              ))}
            </div>
          </ProcessCard>

          <ProcessCard active={step >= 4} title="Step 4：执行并生成结果" desc="已完成处理，预计减少退款损耗 ¥18,600">
            <div className="rounded-[14px] border border-[#25C46A]/16 bg-[#F0FFF7] px-3 py-2 text-[12px] font-black text-[#16784A]">处理完成，正在收束为结果报告</div>
          </ProcessCard>
        </div>
      </div>
    </section>
  );
};

const AiStepProgress = ({ step }: { step: number }) => (
  <div className="mt-4 grid grid-cols-4 gap-2">
    {["读取", "定位", "方案", "执行"].map((item, index) => {
      const active = step >= index + 1;
      return (
        <div key={item} className={`rounded-[14px] border px-2 py-2 text-center text-[11px] font-black transition ${active ? "border-[#1677FF]/18 bg-[#1677FF]/8 text-[#1677FF]" : "border-slate-100 bg-white/70 text-slate-400"}`}>
          {item}
        </div>
      );
    })}
  </div>
);

const ProcessCard = ({ active, title, desc, children }: { active: boolean; title: string; desc: string; children: ReactNode }) => (
  <article className={`relative overflow-hidden rounded-[18px] border p-3.5 transition duration-500 ${active ? "border-[#1677FF]/18 bg-white shadow-[0_16px_34px_-30px_rgba(22,119,255,.9)]" : "border-slate-100 bg-white/55 opacity-65"}`}>
    {active && <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#35A6FF] to-transparent" />}
    <div className="text-[13px] font-black text-[#10233F]">{title}</div>
    <p className="mt-1 text-[11px] font-semibold leading-relaxed text-[#66768F]">{desc}</p>
    <div className="mt-3">{children}</div>
  </article>
);

const RiskSkuList = ({ active }: { active: boolean }) => (
  <div className="grid gap-2">
    {riskSkus.map((item, index) => (
      <div key={item.sku} className={`relative overflow-hidden rounded-[13px] border px-2.5 py-2 text-[10px] font-bold transition ${active ? "border-[#FF8A1F]/16 bg-[#FFF7ED]" : "border-slate-100 bg-slate-50"}`} style={{ transitionDelay: `${index * 120}ms` }}>
        {active && <span className="absolute inset-y-0 left-0 w-10 animate-[scanLine_1.8s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/75 to-transparent" />}
        <div className="relative grid grid-cols-[1fr_auto] gap-2">
          <div className="min-w-0">
            <div className="truncate text-[#10233F]">{item.sku} {item.name}</div>
            <div className="mt-1 text-[#9A4D00]">退款率 {item.refundRate} · 售后赔付 {item.compensation}</div>
          </div>
          <div className="text-right text-[#FF4D4F]">{formatYuan(item.impact)}</div>
        </div>
      </div>
    ))}
  </div>
);

const AiResultState = ({ onChat, onBack }: { onChat: () => void; onBack: () => void }) => (
  <section className="flex min-h-full flex-col rounded-[24px] border border-white/50 bg-white/[0.94] p-4 text-[#10233F] shadow-[0_18px_42px_-28px_rgba(6,45,130,0.68)] backdrop-blur-2xl">
    <div className="flex items-start justify-between gap-3">
      <div>
        <div className="text-[18px] font-black">处理完成</div>
        <p className="mt-1 text-[12px] font-semibold text-[#66768F]">AI 已完成高风险商品处理，并生成复盘结果</p>
      </div>
      <CheckCircle2 className="h-7 w-7 text-[#25C46A]" />
    </div>

    <div className="mt-4 grid grid-cols-2 gap-2">
      <ResultMetric label="已处理高风险 SKU" value="3 个" />
      <ResultMetric label="暂停异常放量计划" value="2 个" />
      <ResultMetric label="预计减少退款损耗" value="¥18,600" tone="green" />
      <ResultMetric label="预计释放真实利润" value="¥12,400" tone="green" />
    </div>

    <MiniImpactChart />
    <SkuRiskRanking />
    <AiExecutionLog />

    <div className="mt-4 grid grid-cols-3 gap-2">
      <button type="button" className="rounded-full border border-[#1677FF]/14 bg-[#1677FF]/8 px-3 py-2 text-[11px] font-black text-[#1677FF]">查看处理明细</button>
      <button type="button" className="rounded-full bg-[#1677FF] px-3 py-2 text-[11px] font-black text-white" onClick={onChat}>继续追问</button>
      <button type="button" className="rounded-full border border-[#1677FF]/14 bg-white px-3 py-2 text-[11px] font-black text-[#1677FF]" onClick={onBack}>返回待办</button>
    </div>

    <p className="mt-3 text-center text-[10px] font-semibold text-[#7B8EA8]">所有自动处理均已记录，可在任务中心查看和撤回。</p>
  </section>
);

const ResultMetric = ({ label, value, tone = "blue" }: { label: string; value: string; tone?: "blue" | "green" }) => (
  <div className={`rounded-[16px] border px-3 py-2.5 ${tone === "green" ? "border-[#25C46A]/16 bg-[#F0FFF7] text-[#16784A]" : "border-[#1677FF]/12 bg-[#F7FAFF] text-[#1677FF]"}`}>
    <div className="text-[10px] font-bold opacity-75">{label}</div>
    <div className="mt-1 text-[18px] font-black">{value}</div>
  </div>
);

const MiniImpactChart = () => {
  const rows = [
    { label: "处理前", value: 91520, color: "#FF8A1F" },
    { label: "预计处理后", value: 72920, color: "#1677FF" },
    { label: "预计减少", value: 18600, color: "#25C46A" },
  ];
  const max = Math.max(...rows.map((row) => row.value));
  return (
    <section className="mt-4 rounded-[18px] border border-[#4984FF]/10 bg-[#F7FAFF] p-3">
      <div className="text-[13px] font-black text-[#10233F]">退款损耗影响</div>
      <div className="mt-3 flex h-28 items-end gap-5 px-2">
        {rows.map((row) => (
          <div key={row.label} className="flex flex-1 flex-col items-center gap-2">
            <div className="w-9 rounded-t-lg transition-all" style={{ height: `${Math.max(18, (row.value / max) * 86)}px`, background: row.color }} />
            <div className="text-center text-[10px] font-bold text-[#66768F]">{row.label}<br /><span className="text-[#10233F]">{formatYuan(row.value)}</span></div>
          </div>
        ))}
      </div>
    </section>
  );
};

const SkuRiskRanking = () => (
  <section className="mt-3 rounded-[18px] border border-[#4984FF]/10 bg-white/74 p-3">
    <div className="text-[13px] font-black text-[#10233F]">SKU 风险排序</div>
    <div className="mt-3 grid gap-2">
      {riskSkus.map((item, index) => (
        <div key={item.sku} className="grid grid-cols-[72px_1fr_34px] items-center gap-2 text-[11px] font-bold">
          <span className="text-[#66768F]">{item.sku}</span>
          <div className="h-2 overflow-hidden rounded-full bg-[#EAF2FF]">
            <div className="h-full rounded-full bg-[#FF8A1F]" style={{ width: `${92 - index * 14}%` }} />
          </div>
          <span className="text-[#D66A00]">{item.level}</span>
        </div>
      ))}
    </div>
  </section>
);

const AiExecutionLog = () => (
  <section className="mt-3 rounded-[18px] border border-[#4984FF]/10 bg-white/74 p-3">
    <div className="flex items-center gap-2 text-[13px] font-black text-[#10233F]">
      <ListChecks className="h-4 w-4 text-[#1677FF]" />
      执行日志
    </div>
    <div className="mt-3 grid gap-1.5">
      {executionLogs.map((log) => (
        <div key={log} className="flex items-center gap-2 text-[11px] font-semibold text-[#42526A]">
          <CheckCircle2 className="h-3.5 w-3.5 text-[#25C46A]" />
          {log}
        </div>
      ))}
    </div>
  </section>
);

const QuestionInput = ({
  command,
  setCommand,
  onSubmit,
  inChatMode,
}: {
  command: string;
  setCommand: (value: string) => void;
  onSubmit: () => void;
  inChatMode: boolean;
}) => (
  <form
    className="relative shrink-0 pt-4"
    onSubmit={(event) => {
      event.preventDefault();
      onSubmit();
    }}
  >
    <div className={`agent-input-idle flex min-h-12 items-center gap-1.5 rounded-[24px] border border-white bg-white p-1.5 shadow-[0_18px_40px_-28px_rgba(6,45,130,0.72)] transition duration-300 ${command ? "has-command border-[#8DC3FF] shadow-[0_0_0_4px_rgba(255,255,255,0.18),0_18px_40px_-28px_rgba(6,45,130,0.72)]" : ""}`}>
      <button type="button" className="grid h-8 w-8 place-items-center rounded-2xl text-[#1677FF] transition hover:bg-[#1677FF]/8">
        <Paperclip className="h-4 w-4" />
      </button>
      <input
        value={command}
        onChange={(event) => setCommand(event.target.value)}
        className="h-9 min-w-0 flex-1 bg-transparent text-[13px] font-bold text-[#10233F] outline-none placeholder:text-[#66768F]"
        placeholder={inChatMode ? "继续追问经营数据..." : "向小八提问，或输入指令..."}
      />
      <button type="button" className="grid h-8 w-8 place-items-center rounded-2xl text-[#1677FF] transition hover:bg-[#1677FF]/8">
        <Mic className="h-4 w-4" />
      </button>
      <button type="submit" className={`send-button-v2 grid h-9 w-9 place-items-center rounded-full bg-[#1677FF] text-white shadow-[0_14px_28px_-18px_rgba(6,45,130,1)] transition hover:bg-[#0F66E8] ${command ? "is-active scale-105" : ""}`} aria-label="发送问题">
        <Send className="h-4 w-4" />
      </button>
    </div>
    <div className="mt-2 text-center text-[10px] font-bold text-blue-50/64">内容由 AI 生成，仅供参考。</div>
  </form>
);

const TypewriterText = ({ text, speed = 14 }: { text: string; speed?: number }) => {
  const [length, setLength] = useState(0);

  useEffect(() => {
    setLength(0);
    const timer = window.setInterval(() => {
      setLength((current) => {
        if (current >= text.length) {
          window.clearInterval(timer);
          return current;
        }
        return current + 1;
      });
    }, speed);

    return () => window.clearInterval(timer);
  }, [speed, text]);

  return (
    <span>
      {text.slice(0, length)}
      {length < text.length && <span className="ml-0.5 inline-block h-3 w-1 translate-y-0.5 animate-pulse rounded-full bg-[#1677FF]" />}
    </span>
  );
};

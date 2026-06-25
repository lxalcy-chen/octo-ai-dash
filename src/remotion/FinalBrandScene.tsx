import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  BarChart3,
  Bot,
  BrainCircuit,
  CheckCircle2,
  ChevronRight,
  CircleDollarSign,
  Database,
  FileSpreadsheet,
  MessageCircle,
  Send,
  Sparkles,
  TrendingUp,
  WalletCards,
} from "lucide-react";
import type { CSSProperties } from "react";

export type BackgroundMode = "blueWhite" | "greenScreen";

type FinalBrandSceneProps = {
  backgroundMode?: BackgroundMode;
};

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const BLUE = "#1677FF";
const BLUE_2 = "#2F8CFF";
const BLUE_3 = "#5BB8FF";
const GOLD = "#F59E0B";
const GOLD_2 = "#FBBF24";
const ORANGE = "#F97316";
const RED = "#EF4444";
const INK = "#0B1F3A";
const MUTED = "rgba(70, 91, 122, 0.68)";

export const FinalBrandScene = ({ backgroundMode = "blueWhite" }: FinalBrandSceneProps) => {
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <SceneBackground mode={backgroundMode} />
      <ForegroundUI />
    </AbsoluteFill>
  );
};

const SceneBackground = ({ mode }: { mode: BackgroundMode }) => {
  if (mode === "greenScreen") {
    return <AbsoluteFill style={{ backgroundColor: "#00FF00" }} />;
  }

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(135deg, #F5FBFF 0%, #EAF5FF 45%, #DCEEFF 100%)",
      }}
    >
      <div style={gridBackground} />
      <div style={{ ...halo, left: -120, top: 110, background: "rgba(47,140,255,0.18)" }} />
      <div style={{ ...halo, right: -170, bottom: -90, background: "rgba(251,191,36,0.12)" }} />
    </AbsoluteFill>
  );
};

const ForegroundUI = () => {
  const frame = useCurrentFrame();
  const brand = interpolate(frame, [1050, 1110], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const stageShift = interpolate(frame, [1050, 1140], [0, -30], clamp);

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          inset: 64,
          transform: `translateY(${stageShift}px) scale(${1 - brand * 0.035})`,
          filter: `blur(${brand * 18}px)`,
        }}
      >
        <DashboardHint />
        <GMVDeemphasisCard />
        <ThreeThingsPanel />
        <AIOperatingSystemCore />
        <BossDecisionSteps />
      </div>
      <BrandReveal />
    </AbsoluteFill>
  );
};

const DashboardHint = () => {
  const frame = useCurrentFrame();
  const reveal = interpolate(frame, [0, 65], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const fade = interpolate(frame, [520, 840], [1, 0.35], clamp);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: 34,
        background: "#F5FAFF",
        border: "1px solid rgba(80,150,255,0.22)",
        boxShadow: "0 42px 120px -92px rgba(15,31,58,0.42)",
        overflow: "hidden",
        opacity: reveal,
        transform: `translateY(${(1 - reveal) * 24}px)`,
      }}
    >
      <div style={{ height: 72, display: "grid", gridTemplateColumns: "360px 1fr 230px", alignItems: "center", padding: "0 28px", background: "#FFFFFF", borderBottom: "1px solid rgba(80,150,255,0.18)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Img src={staticFile("logo.png")} style={{ width: 46, height: 46, objectFit: "contain" }} />
          <div style={{ color: INK, fontSize: 17, fontWeight: 950 }}>八爪鱼Agent | 电商AI合伙人</div>
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: 48, color: "#7688A0", fontSize: 15, fontWeight: 850 }}>
          <span style={{ color: BLUE }}>AI数字员工</span>
          <span>模型市场</span>
          <span>AI数字大脑</span>
          <span>AI学习场</span>
        </div>
        <div style={{ justifySelf: "end", width: 42, height: 42, borderRadius: 999, background: `linear-gradient(135deg, ${BLUE_3}, ${BLUE})`, color: "white", display: "grid", placeItems: "center", fontWeight: 950 }}>林</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "236px 1fr 450px", height: "calc(100% - 72px)" }}>
        <div style={{ borderRight: "1px solid rgba(80,150,255,0.16)", padding: 18, display: "grid", alignContent: "start", gap: 10 }}>
          {["新建智能体", "智能体", "店铺管理", "历史问答", "任务中心", "数据源", "报表中心"].map((item, index) => (
            <div key={item} style={{ height: 38, borderRadius: 13, padding: "0 13px", display: "flex", alignItems: "center", gap: 8, background: index === 0 ? `linear-gradient(135deg, ${BLUE}, ${BLUE_3})` : index === 1 ? "rgba(47,140,255,0.10)" : "transparent", color: index === 0 ? "white" : index === 1 ? BLUE : "#53677F", fontWeight: index < 2 ? 900 : 760, fontSize: 14 }}>
              <span style={{ width: 7, height: 7, borderRadius: 99, background: index === 0 ? "white" : BLUE_3 }} />
              {item}
            </div>
          ))}
        </div>
        <div style={{ padding: 26, display: "grid", gridTemplateColumns: "1.1fr 0.9fr", gridTemplateRows: "160px 160px 160px", gap: 18 }}>
          <GhostCard title="运营仪表盘" value="¥295,023" />
          <GhostChart />
          <GhostCard title="真实利润" value="¥40,123" accent={GOLD} />
          <GhostCard title="投放 ROI" value="3.82" accent={ORANGE} />
          <GhostChart wide />
        </div>
        <div style={{ borderLeft: "1px solid rgba(80,150,255,0.16)", padding: 22 }}>
          <div style={panelCard}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={iconBox(BLUE)}>
                <Bot size={20} />
              </div>
              <div>
                <div style={{ color: INK, fontSize: 16, fontWeight: 940 }}>小八 · 运营分析师</div>
                <div style={{ color: "#6D819A", fontSize: 11, fontWeight: 800, marginTop: 3 }}>数字员工建议</div>
              </div>
            </div>
            <div style={{ marginTop: 18, display: "grid", gap: 9 }}>
              {["为什么利润下降？", "哪个平台拖后腿？", "预算投哪里？"].map((item) => (
                <div key={item} style={{ height: 34, borderRadius: 999, background: "#EDF6FF", color: BLUE, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 12px", fontSize: 13, fontWeight: 830 }}>
                  {item}
                  <ChevronRight size={13} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const GMVDeemphasisCard = () => {
  const frame = useCurrentFrame();
  const inP = spring({ frame, fps: 30, config: { damping: 20, stiffness: 90 } });
  const demote = interpolate(frame, [96, 180], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const numberPulse = Math.sin(frame * 0.45) * (1 - demote);

  return (
    <div
      style={{
        position: "absolute",
        left: 560 - demote * 410,
        top: 264 - demote * 80,
        width: 610 - demote * 130,
        height: 250 - demote * 54,
        borderRadius: 30,
        padding: 30,
        background: "#FFFFFF",
        border: `1px solid rgba(80,150,255,${0.32 - demote * 0.1})`,
        boxShadow: `0 ${32 - demote * 12}px ${86 - demote * 26}px -58px rgba(22,119,255,0.76)`,
        opacity: inP * interpolate(frame, [230, 380, 520], [1, 0.26, 0], clamp),
        transform: `scale(${0.82 + inP * 0.18 - demote * 0.1})`,
        zIndex: 8,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={iconBox(BLUE)}>
            <CircleDollarSign size={27} />
          </div>
          <div>
            <div style={{ color: MUTED, fontSize: 16, fontWeight: 850 }}>GMV / 今日成交额</div>
            <div style={{ marginTop: 8, color: INK, fontSize: 56 - demote * 14, fontWeight: 980, letterSpacing: 0 }}>
              ¥{Math.round(295023 + numberPulse * 7820).toLocaleString("en-US")}
            </div>
          </div>
        </div>
        <div style={{ color: GOLD, fontSize: 14, fontWeight: 950, background: "#FFF7E6", border: "1px solid rgba(245,158,11,0.26)", borderRadius: 999, padding: "8px 13px" }}>
          GMV 只是开始
        </div>
      </div>
      <div
        style={{
          marginTop: 24,
          color: INK,
          fontSize: 28,
          fontWeight: 960,
          opacity: interpolate(frame, [55, 90], [0, 1], clamp),
        }}
      >
        未来老板，不只看 GMV
      </div>
      <div style={{ marginTop: 12, color: "rgba(70,91,122,0.62)", fontSize: 15, fontWeight: 760 }}>成交额之外，还要看利润、平台、风险和决策速度。</div>
    </div>
  );
};

const ThreeThingsPanel = () => {
  const frame = useCurrentFrame();
  const fade = interpolate(frame, [180, 250, 535, 610], [0, 1, 1, 0.18], clamp);
  const gather = interpolate(frame, [540, 720], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const cards = [
    { title: "多平台数据", sub: "及时汇总", icon: Database, left: 210, top: 380, start: 180, visual: <PlatformDataFlow /> },
    { title: "真实利润", sub: "实时算清", icon: WalletCards, left: 670, top: 380, start: 300, visual: <ProfitCalculationFlow /> },
    { title: "经营问题", sub: "直接问 AI", icon: MessageCircle, left: 1130, top: 380, start: 420, visual: <AIQuestionFlow /> },
  ];

  return (
    <div style={{ opacity: fade }}>
      {cards.map((card, index) => {
        const p = spring({ frame: frame - card.start, fps: 30, config: { damping: 18, stiffness: 82 } });
        const centerX = 710;
        const centerY = 368;
        const x = card.left + (centerX - card.left) * gather;
        const y = card.top + (centerY - card.top) * gather;
        return (
          <CapabilityCard
            key={card.title}
            title={card.title}
            subtitle={card.sub}
            Icon={card.icon}
            progress={p}
            style={{
              left: x,
              top: y,
              transform: `scale(${0.9 + p * 0.1 - gather * 0.26}) rotate(${(index - 1) * gather * 4}deg)`,
              opacity: p * (1 - gather * 0.16),
            }}
          >
            {card.visual}
          </CapabilityCard>
        );
      })}
      <DataFlowLines progress={gather} />
    </div>
  );
};

const CapabilityCard = ({
  title,
  subtitle,
  Icon,
  progress,
  style,
  children,
}: {
  title: string;
  subtitle: string;
  Icon: typeof Database;
  progress: number;
  style?: CSSProperties;
  children: React.ReactNode;
}) => (
  <div
    style={{
      position: "absolute",
      width: 380,
      height: 260,
      borderRadius: 28,
      padding: 22,
      background: "#FFFFFF",
      border: "1px solid rgba(80,150,255,0.28)",
      boxShadow: "0 24px 70px -54px rgba(15,31,58,0.44)",
      opacity: progress,
      ...style,
    }}
  >
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div>
        <div style={{ color: INK, fontSize: 30, fontWeight: 980 }}>{title}</div>
        <div style={{ color: BLUE, fontSize: 20, fontWeight: 950, marginTop: 6 }}>{subtitle}</div>
      </div>
      <div style={iconBox(BLUE)}>
        <Icon size={25} />
      </div>
    </div>
    <div style={{ marginTop: 22 }}>{children}</div>
  </div>
);

const PlatformDataFlow = () => {
  const frame = useCurrentFrame();
  const platforms = ["抖音", "淘宝", "拼多多", "京东", "小红书"];
  return (
    <div style={{ height: 142, position: "relative" }}>
      {platforms.map((item, index) => {
        const p = interpolate(frame, [210 + index * 8, 255 + index * 8], [0, 1], clamp);
        return (
          <div key={item} style={{ position: "absolute", left: 4 + index * 62, top: 12 + Math.sin(index) * 18, height: 34, padding: "0 13px", display: "grid", placeItems: "center", borderRadius: 999, background: "#EAF4FF", color: BLUE, fontWeight: 900, fontSize: 14, opacity: p, transform: `translateY(${(1 - p) * -16}px)` }}>
            {item}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 82, right: 82, bottom: 8, height: 54, borderRadius: 18, background: "linear-gradient(135deg, rgba(47,140,255,0.18), rgba(91,184,255,0.14))", border: "1px solid rgba(47,140,255,0.24)", display: "grid", placeItems: "center", color: INK, fontWeight: 950 }}>
        统一数据池
      </div>
    </div>
  );
};

const ProfitCalculationFlow = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [320, 390], [0, 1], clamp);
  const items = [
    ["GMV", BLUE],
    ["成本", ORANGE],
    ["佣金", GOLD],
    ["投流", ORANGE],
    ["退款", RED],
    ["税费", GOLD],
    ["净利润", BLUE],
  ] as const;

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
        {items.map(([item, color], index) => (
          <div key={item} style={{ display: "flex", alignItems: "center", gap: 7, opacity: interpolate(p, [index / items.length, (index + 2) / items.length], [0, 1], clamp) }}>
            <span style={{ padding: "8px 10px", borderRadius: 12, color, background: `${color}14`, border: `1px solid ${color}2E`, fontSize: 13, fontWeight: 920 }}>{item}</span>
            {index < items.length - 1 && <span style={{ color: "#A4B4C8", fontWeight: 950 }}>→</span>}
          </div>
        ))}
      </div>
      <div style={{ marginTop: 10, padding: "12px 14px", borderRadius: 16, background: "#EDF6FF", border: "1px solid rgba(22,119,255,0.18)", color: INK, fontWeight: 950, fontSize: 22 }}>
        真实利润 ¥40,123
      </div>
    </div>
  );
};

const AIQuestionFlow = () => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "grid", gap: 10 }}>
      {["为什么利润下降？", "哪个平台拖后腿？", "下个月预算投哪里？"].map((item, index) => {
        const p = interpolate(frame, [442 + index * 16, 482 + index * 16], [0, 1], clamp);
        return (
          <div key={item} style={{ display: "flex", justifyContent: index % 2 ? "flex-start" : "flex-end", opacity: p, transform: `translateX(${(1 - p) * (index % 2 ? -18 : 18)}px)` }}>
            <div style={{ maxWidth: 265, padding: "10px 13px", borderRadius: index % 2 ? "16px 16px 16px 5px" : "16px 16px 5px 16px", background: index % 2 ? "#FFFFFF" : `linear-gradient(135deg, ${BLUE}, ${BLUE_3})`, border: index % 2 ? "1px solid rgba(80,150,255,0.24)" : "none", color: index % 2 ? INK : "white", fontSize: 14, fontWeight: 880 }}>
              {item}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const DataFlowLines = ({ progress }: { progress: number }) => (
  <svg style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", pointerEvents: "none", opacity: progress }} viewBox="0 0 1792 952">
    {[
      "M410 500 C600 430 720 455 880 470",
      "M880 500 C930 455 960 445 980 470",
      "M1320 500 C1175 420 1030 455 970 470",
    ].map((d, index) => (
      <path key={d} d={d} fill="none" stroke={index === 1 ? GOLD : BLUE} strokeWidth="4" strokeLinecap="round" strokeDasharray="12 16" strokeDashoffset={(1 - progress) * 80} opacity="0.72" />
    ))}
  </svg>
);

const AIOperatingSystemCore = () => {
  const frame = useCurrentFrame();
  const p = spring({ frame: frame - 540, fps: 30, config: { damping: 20, stiffness: 82 } });
  const hold = interpolate(frame, [540, 620, 850, 1030], [0, 1, 1, 0], clamp);
  const ring = interpolate(frame, [590, 760], [0, 1], clamp);

  return (
    <div style={{ opacity: hold }}>
      <div
        style={{
          position: "absolute",
          left: 638,
          top: 276,
          width: 520,
          height: 330,
          borderRadius: 38,
          padding: 30,
          background: "#FFFFFF",
          border: "1px solid rgba(80,150,255,0.32)",
          boxShadow: "0 34px 98px -62px rgba(22,119,255,0.62), inset 0 1px 0 rgba(255,255,255,0.94)",
          transform: `scale(${0.84 + p * 0.16})`,
          opacity: p,
          zIndex: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ ...iconBox(BLUE), width: 64, height: 64, borderRadius: 24 }}>
            <BrainCircuit size={32} />
          </div>
          <div>
            <div style={{ color: BLUE, fontSize: 18, fontWeight: 950 }}>AI 操作系统</div>
            <div style={{ color: INK, fontSize: 36, fontWeight: 980, marginTop: 5 }}>电商 AI 数字大脑</div>
          </div>
        </div>
        <div style={{ marginTop: 28, display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}>
          {["数据自动抓", "利润自动算", "问题直接问", "数字员工执行", "经营建议生成"].map((item, index) => (
            <div key={item} style={{ height: 46, borderRadius: 15, display: "flex", alignItems: "center", gap: 9, padding: "0 13px", background: index === 4 ? "#FFF7E6" : "#EDF6FF", border: index === 4 ? "1px solid rgba(245,158,11,0.28)" : "1px solid rgba(22,119,255,0.18)", color: index === 4 ? GOLD : BLUE, fontSize: 14, fontWeight: 930, opacity: interpolate(ring, [index * 0.12, index * 0.12 + 0.3], [0, 1], clamp) }}>
              <CheckCircle2 size={16} />
              {item}
            </div>
          ))}
        </div>
      </div>
      <DigitalEmployeeMatrix progress={ring} />
    </div>
  );
};

const DigitalEmployeeMatrix = ({ progress }: { progress: number }) => {
  const employees = [
    { label: "AI 财务", x: 430, y: 232, icon: WalletCards, color: BLUE },
    { label: "AI 运营", x: 1228, y: 232, icon: BarChart3, color: BLUE_2 },
    { label: "AI 投手", x: 420, y: 646, icon: TrendingUp, color: GOLD },
    { label: "AI 老板助理", x: 1210, y: 646, icon: Bot, color: ORANGE },
  ];
  return (
    <>
      {employees.map((item, index) => {
        const Icon = item.icon;
        const p = interpolate(progress, [index * 0.12, index * 0.12 + 0.36], [0, 1], clamp);
        return (
          <div key={item.label} style={{ position: "absolute", left: item.x, top: item.y, width: 170, height: 64, borderRadius: 20, display: "flex", alignItems: "center", gap: 11, padding: "0 15px", background: "#FFFFFF", border: `1px solid ${item.color}40`, boxShadow: "0 22px 64px -52px rgba(15,31,58,0.45)", opacity: p, transform: `scale(${0.9 + p * 0.1})` }}>
            <div style={{ ...iconBox(item.color), width: 38, height: 38, borderRadius: 14 }}>
              <Icon size={18} />
            </div>
            <div style={{ color: INK, fontSize: 16, fontWeight: 950 }}>{item.label}</div>
          </div>
        );
      })}
    </>
  );
};

const BossDecisionSteps = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [840, 910], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const fade = interpolate(frame, [1000, 1080], [1, 0.15], clamp);

  return (
    <div style={{ position: "absolute", left: 238, right: 238, bottom: 112, height: 190, opacity: p }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 120px 1fr", gap: 24, alignItems: "center" }}>
        <StepGroup title="系统自动完成" items={["数据自动抓", "利润自动算", "问题直接问"]} start={850} />
        <div style={{ display: "grid", placeItems: "center", color: BLUE, fontWeight: 950, fontSize: 34 }}>→</div>
        <StepGroup title="老板最后一步" items={["判断", "拍板", "执行"]} start={910} highlight />
      </div>
    </div>
  );
};

const StepGroup = ({ title, items, start, highlight }: { title: string; items: string[]; start: number; highlight?: boolean }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ ...panelCard, padding: 22, height: 168 }}>
      <div style={{ color: highlight ? GOLD : BLUE, fontSize: 19, fontWeight: 960 }}>{title}</div>
      <div style={{ marginTop: 18, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
        {items.map((item, index) => {
          const p = spring({ frame: frame - start - index * 18, fps: 30, config: { damping: 17, stiffness: 100 } });
          return (
            <div key={item} style={{ height: 72, borderRadius: 18, display: "grid", placeItems: "center", color: highlight ? INK : BLUE, background: highlight ? "#FFF7E6" : "#EDF6FF", border: highlight ? "1px solid rgba(245,158,11,0.28)" : "1px solid rgba(22,119,255,0.20)", fontSize: highlight ? 26 : 17, fontWeight: 980, opacity: p, transform: `scale(${0.86 + p * 0.14})` }}>
              {item}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const BrandReveal = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const show = spring({ frame: frame - 1050, fps, config: { damping: 20, stiffness: 90 } });
  const text = interpolate(frame, [1080, 1130], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const hold = interpolate(frame, [1050, 1080], [0, 1], clamp);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "grid",
        placeItems: "center",
        opacity: hold,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          minWidth: 820,
          padding: "42px 72px 38px",
          textAlign: "center",
          borderRadius: 42,
          background: "linear-gradient(180deg, rgba(255,255,255,0.96), rgba(244,250,255,0.94))",
          border: "1px solid rgba(80,150,255,0.34)",
          boxShadow: "0 38px 120px -72px rgba(11,31,58,0.62), inset 0 1px 0 rgba(255,255,255,0.92)",
          transform: `translateY(${(1 - show) * 18}px) scale(${0.92 + show * 0.08})`,
          overflow: "hidden",
        }}
      >
        <div style={{ position: "relative", width: 194, height: 194, margin: "0 auto" }}>
          <div style={{ position: "absolute", inset: -28, borderRadius: 999, background: "rgba(22,119,255,0.16)", filter: "blur(22px)", opacity: show }} />
          <div style={{ position: "absolute", inset: 0, borderRadius: 48, display: "grid", placeItems: "center", background: "#FFFFFF", border: "1px solid rgba(80,150,255,0.28)", boxShadow: "0 34px 96px -62px rgba(22,119,255,0.65)", transform: `scale(${0.78 + show * 0.22})` }}>
            <Img src={staticFile("logo-clean-crop.png")} style={{ width: 142, height: 142, objectFit: "contain" }} />
          </div>
        </div>
        <div style={{ marginTop: 32, color: INK, fontSize: 58, fontWeight: 980, letterSpacing: 0, opacity: text, transform: `translateY(${(1 - text) * 16}px)` }}>八爪鱼电商 AI Agent</div>
        <div style={{ marginTop: 16, color: "rgba(35,58,92,0.72)", fontSize: 25, fontWeight: 860, opacity: text, transform: `translateY(${(1 - text) * 12}px)` }}>AI 大脑 + 数字员工，帮老板管经营</div>
        <div style={{ marginTop: 24, display: "inline-flex", gap: 12, opacity: text }}>
          {["数据自动抓", "利润自动算", "问题直接问"].map((item) => (
            <span key={item} style={{ height: 38, padding: "0 17px", display: "inline-grid", placeItems: "center", borderRadius: 999, color: BLUE, background: "#FFFFFF", border: "1px solid rgba(80,150,255,0.28)", fontSize: 15, fontWeight: 920 }}>
              {item}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

const GhostCard = ({ title, value, accent = BLUE }: { title: string; value: string; accent?: string }) => (
  <div style={{ ...panelCard, padding: 20 }}>
    <div style={{ color: "#72829B", fontSize: 13, fontWeight: 830 }}>{title}</div>
    <div style={{ marginTop: 12, color: accent, fontSize: 35, fontWeight: 980 }}>{value}</div>
    <div style={{ marginTop: 20, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
      {[74, 48, 62].map((w, index) => (
        <div key={index} style={{ height: 9, borderRadius: 99, background: "#EAF4FF", overflow: "hidden" }}>
          <div style={{ width: `${w}%`, height: "100%", background: index === 1 ? GOLD : BLUE_3, borderRadius: 99 }} />
        </div>
      ))}
    </div>
  </div>
);

const GhostChart = ({ wide }: { wide?: boolean }) => (
  <div style={{ ...panelCard, padding: 18, gridColumn: wide ? "span 2" : undefined }}>
    <div style={{ display: "flex", alignItems: "center", gap: 8, color: INK, fontSize: 15, fontWeight: 920 }}>
      <BarChart3 size={18} color={BLUE} />
      数据看板
    </div>
    <div style={{ height: 92, display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 10, alignItems: "end", marginTop: 18 }}>
      {[42, 68, 54, 82, 63, 74, 58].map((h, index) => (
        <div key={index} style={{ height: `${h}%`, borderRadius: 999, background: index === 3 ? `linear-gradient(180deg, ${GOLD_2}, ${GOLD})` : `linear-gradient(180deg, ${BLUE_3}, ${BLUE})` }} />
      ))}
    </div>
  </div>
);

const iconBox = (color: string): CSSProperties => ({
  width: 48,
  height: 48,
  borderRadius: 18,
  display: "grid",
  placeItems: "center",
  color: "white",
  background: `linear-gradient(135deg, ${color}, ${BLUE_3})`,
  boxShadow: `0 18px 46px -30px ${color}`,
});

const panelCard: CSSProperties = {
  borderRadius: 24,
  background: "#FFFFFF",
  border: "1px solid rgba(80,150,255,0.28)",
  boxShadow: "0 10px 30px rgba(15, 23, 42, 0.10)",
};

const gridBackground: CSSProperties = {
  position: "absolute",
  inset: 0,
  backgroundImage:
    "linear-gradient(rgba(22,119,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(22,119,255,0.06) 1px, transparent 1px)",
  backgroundSize: "56px 56px",
  maskImage: "radial-gradient(circle at 50% 46%, black, transparent 78%)",
};

const halo: CSSProperties = {
  position: "absolute",
  width: 560,
  height: 560,
  borderRadius: 999,
  filter: "blur(52px)",
};

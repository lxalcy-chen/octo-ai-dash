import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  AlertTriangle,
  BarChart3,
  Bot,
  BrainCircuit,
  CheckCircle2,
  ChevronRight,
  Database,
  FileSpreadsheet,
  History,
  LayoutDashboard,
  MessageCircle,
  Mic,
  Paperclip,
  Plus,
  Send,
  ShoppingBag,
  Sparkles,
  Store,
  TableProperties,
  TrendingDown,
  TrendingUp,
  Users,
  WalletCards,
} from "lucide-react";
import type { CSSProperties } from "react";

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const W = 1920;
const H = 1080;

const reportCards = [
  { title: "财务报表", owner: "财务", color: "#2563eb", x: 210, y: 190, r: -8 },
  { title: "投流报表", owner: "投手", color: "#f59e0b", x: 930, y: 150, r: 7 },
  { title: "店铺利润表", owner: "运营", color: "#14b8a6", x: 600, y: 260, r: -3 },
  { title: "SKU 销量表", owner: "运营", color: "#7c3aed", x: 1120, y: 330, r: -9 },
  { title: "退款统计", owner: "财务", color: "#ef4444", x: 350, y: 460, r: 10 },
  { title: "平台佣金表", owner: "财务", color: "#0ea5e9", x: 780, y: 500, r: 4 },
  { title: "广告消耗表", owner: "投手", color: "#f97316", x: 1180, y: 520, r: 8 },
  { title: "店铺经营表", owner: "运营", color: "#22c55e", x: 520, y: 670, r: -7 },
  { title: "达人佣金明细", owner: "投手", color: "#ec4899", x: 960, y: 700, r: -2 },
];

const questions = [
  "这个月利润为什么下降？",
  "哪个平台拖了后腿？",
  "哪个 SKU 销量高但不赚钱？",
  "哪个店铺退款率异常？",
  "下个月预算应该优先投哪个平台？",
];

const answerData = [
  {
    title: "利润下降原因",
    points: ["退款率上升 3.2%", "抖音投流成本增加 18%", "达人佣金增加 12%"],
    type: "line" as const,
    tone: "#2563eb",
  },
  {
    title: "平台利润贡献",
    points: ["抖音 ROI 下降", "淘宝利润稳定", "拼多多退款率偏高"],
    type: "bar" as const,
    tone: "#f97316",
  },
  {
    title: "SKU 利润分析",
    points: ["SKU-236 销量高", "投流成本偏高", "实际利润 -4.8%"],
    type: "sku" as const,
    tone: "#7c3aed",
  },
  {
    title: "退款异常",
    points: ["店铺 C 退款率异常", "近 7 天上升 3.2%", "建议检查描述和发货时效"],
    type: "line" as const,
    tone: "#ef4444",
  },
  {
    title: "预算建议",
    points: ["抖音优先加投", "淘宝维持", "拼多多谨慎", "京东观察"],
    type: "budget" as const,
    tone: "#14b8a6",
  },
];

export const AiQaDashboardExplainer = () => {
  return (
    <AbsoluteFill style={{ background: "linear-gradient(135deg, #eef7ff 0%, #f8fbff 52%, #eaf5ff 100%)", overflow: "hidden" }}>
      <Sequence from={0} durationInFrames={300}>
        <ReportChaosScene />
      </Sequence>
      <Sequence from={210} durationInFrames={120}>
        <ReportExplosionTransition />
      </Sequence>
      <Sequence from={270} durationInFrames={630}>
        <DashboardScene />
      </Sequence>
    </AbsoluteFill>
  );
};

const ReportChaosScene = () => {
  const frame = useCurrentFrame();
  const questionIn = interpolate(frame, [14, 44], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const chaos = interpolate(frame, [30, 210], [0, 1], clamp);

  return (
    <AbsoluteFill>
      <div style={softGrid} />
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 78,
          display: "flex",
          alignItems: "center",
          gap: 16,
          opacity: questionIn,
          transform: `translateY(${(1 - questionIn) * 20}px)`,
        }}
      >
        <div style={avatarBadge("#2563eb")}>
          <Users size={26} />
        </div>
        <div>
          <div style={{ fontSize: 44, fontWeight: 950, color: "#10213d", letterSpacing: 0 }}>利润为什么下降？</div>
          <div style={{ marginTop: 8, fontSize: 20, fontWeight: 760, color: "rgba(38,66,107,0.62)" }}>要开会、问人、翻表，但答案还没出现</div>
        </div>
      </div>

      <div style={{ position: "absolute", inset: 0, filter: `blur(${chaos * 0.7}px)` }}>
        {reportCards.map((card, index) => (
          <FlyingReportCard key={card.title} card={card} index={index} chaos={chaos} />
        ))}
      </div>

      {["财务", "运营", "投手"].map((label, index) => {
        const p = spring({ frame: frame - 52 - index * 20, fps: 30, config: { damping: 18, stiffness: 120 } });
        return (
          <div
            key={label}
            style={{
              position: "absolute",
              left: 260 + index * 260,
              bottom: 112,
              height: 54,
              padding: "0 24px",
              borderRadius: 18,
              display: "flex",
              alignItems: "center",
              gap: 10,
              background: "rgba(255,255,255,0.82)",
              border: "1px solid rgba(125,165,219,0.28)",
              boxShadow: "0 20px 60px -42px rgba(23,85,180,0.58)",
              color: "#1f3b63",
              fontSize: 22,
              fontWeight: 900,
              opacity: p,
              transform: `translateY(${(1 - p) * 24}px) scale(${0.92 + p * 0.08})`,
            }}
          >
            <FileSpreadsheet size={22} color={["#2563eb", "#14b8a6", "#f59e0b"][index]} />
            {label}
          </div>
        );
      })}

      <div
        style={{
          position: "absolute",
          right: 120,
          bottom: 104,
          fontSize: 50,
          fontWeight: 950,
          color: "#ef4444",
          opacity: interpolate(frame, [166, 204], [0, 1], clamp),
          transform: `rotate(${Math.sin(frame * 0.5) * 1.6}deg) scale(${1 + Math.sin(frame * 0.42) * 0.025})`,
          textShadow: "0 20px 70px rgba(239,68,68,0.18)",
        }}
      >
        越看越乱
      </div>
    </AbsoluteFill>
  );
};

const FlyingReportCard = ({
  card,
  index,
  chaos,
}: {
  card: (typeof reportCards)[number];
  index: number;
  chaos: number;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = 36 + index * 15;
  const p = spring({ frame: frame - start, fps, config: { damping: 16, stiffness: 90, mass: 0.9 } });
  const shake = Math.sin(frame * (0.34 + index * 0.03) + index) * chaos * 5;
  const stackPull = interpolate(frame, [132, 210], [0, 1], clamp);
  const x = card.x + (880 - card.x) * stackPull * 0.28 + shake;
  const y = card.y + (420 - card.y) * stackPull * 0.22 + Math.cos(frame * 0.31 + index) * chaos * 4;
  const scale = 0.86 + p * 0.14 + stackPull * 0.04;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 410,
        height: 238,
        borderRadius: 22,
        padding: 18,
        background: "rgba(255,255,255,0.88)",
        border: "1px solid rgba(142,169,211,0.36)",
        boxShadow: "0 28px 90px -58px rgba(30,74,140,0.72)",
        opacity: p,
        transform: `translate(${(1 - p) * (index % 2 === 0 ? -280 : 280)}px, ${(1 - p) * -120}px) rotate(${card.r + stackPull * (index - 4) * 1.8}deg) scale(${scale})`,
        zIndex: index + 2,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ ...smallIcon(card.color), color: "white" }}>
            <FileSpreadsheet size={18} />
          </div>
          <div>
            <div style={{ color: "#17345d", fontSize: 20, fontWeight: 950 }}>{card.title}</div>
            <div style={{ color: "rgba(47,74,113,0.56)", fontSize: 12, fontWeight: 800 }}>{card.owner} 提供</div>
          </div>
        </div>
        <div style={{ color: "#ef4444", fontSize: 13, fontWeight: 900 }}>待解释</div>
      </div>
      <ReportTable color={card.color} seed={index} />
    </div>
  );
};

const ReportTable = ({ color, seed }: { color: string; seed: number }) => (
  <div style={{ marginTop: 18, display: "grid", gap: 7 }}>
    {Array.from({ length: 5 }).map((_, row) => (
      <div key={row} style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr 1fr 0.7fr", gap: 7 }}>
        {Array.from({ length: 4 }).map((__, col) => {
          const width = 38 + ((seed * 13 + row * 17 + col * 11) % 48);
          return (
            <div key={col} style={{ height: 18, borderRadius: 6, background: col === 0 && row === 2 ? `${color}22` : "rgba(228,238,250,0.92)", overflow: "hidden" }}>
              <div style={{ width: `${width}%`, height: "100%", background: col === 0 && row === 2 ? color : "rgba(146,173,211,0.36)", borderRadius: 6 }} />
            </div>
          );
        })}
      </div>
    ))}
  </div>
);

const ReportExplosionTransition = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [8, 54], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const gather = interpolate(frame, [58, 96], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 68 }).map((_, index) => {
        const angle = (index / 68) * Math.PI * 2;
        const radius = 120 + (index % 9) * 46;
        const sx = 835 + Math.cos(angle) * 90 + ((index % 5) - 2) * 20;
        const sy = 430 + Math.sin(angle) * 54 + ((index % 7) - 3) * 13;
        const ex = sx + Math.cos(angle) * radius;
        const ey = sy + Math.sin(angle) * radius;
        const gx = 96 + (index % 17) * 102;
        const gy = 88 + Math.floor(index / 17) * 222;
        const x = sx + (ex - sx) * p + (gx - ex) * gather;
        const y = sy + (ey - sy) * p + (gy - ey) * gather;
        const color = index % 5 === 0 ? "#2563eb" : index % 5 === 1 ? "#bfdbfe" : index % 5 === 2 ? "#e0f2fe" : index % 5 === 3 ? "#ffffff" : "#60a5fa";
        return (
          <div
            key={index}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: 28 + (index % 4) * 18,
              height: 12 + (index % 3) * 10,
              borderRadius: 6,
              background: color,
              opacity: interpolate(frame, [0, 18, 96, 120], [0, 1, 0.8, 0], clamp),
              transform: `rotate(${index * 17 + p * 210 - gather * 160}deg) scale(${1 - p * 0.18 + gather * 0.3})`,
              boxShadow: "0 16px 44px -28px rgba(37,99,235,0.65)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const DashboardScene = () => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [0, 55], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const focus = interpolate(frame, [150, 240], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const closing = interpolate(frame, [540, 630], [0, 1], clamp);

  return (
    <AbsoluteFill>
      <div style={softGrid} />
      <div
        style={{
          position: "absolute",
          inset: 28,
          borderRadius: 30,
          overflow: "hidden",
          background: "#f5faff",
          border: "1px solid rgba(143,181,227,0.38)",
          boxShadow: "0 44px 130px -82px rgba(37,99,235,0.55)",
          opacity: enter,
          transform: `translateY(${(1 - enter) * 38}px) scale(${0.94 + enter * 0.06})`,
        }}
      >
        <HeaderNav />
        <div style={{ height: H - 56 - 72, display: "grid", gridTemplateColumns: "238px 1fr 490px" }}>
          <div style={{ filter: `blur(${focus * 4.5}px)`, opacity: 1 - focus * 0.34 }}>
            <SidebarNav />
          </div>
          <div style={{ filter: `blur(${focus * 5}px)`, opacity: 1 - focus * 0.44, transform: `translateX(${-focus * 42}px)` }}>
            <MainDashboardPanel />
          </div>
          <div
            style={{
              position: "relative",
              zIndex: 5,
              transformOrigin: "88% 48%",
              transform: `translateX(${-focus * 76}px) scale(${1 + focus * 0.12})`,
              filter: `brightness(${1 + focus * 0.08})`,
            }}
          >
            <AIAssistantPanel focus={focus} closing={closing} />
          </div>
        </div>
      </div>
      <FinalTagline visible={closing} />
    </AbsoluteFill>
  );
};

const HeaderNav = () => (
  <div
    style={{
      height: 72,
      display: "grid",
      gridTemplateColumns: "360px 1fr 250px",
      alignItems: "center",
      padding: "0 28px",
      background: "rgba(255,255,255,0.84)",
      borderBottom: "1px solid rgba(132,170,220,0.26)",
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <Img src={staticFile("logo.png")} style={{ width: 48, height: 48, objectFit: "contain" }} />
      <div style={{ fontSize: 18, fontWeight: 950, color: "#0f1f39" }}>八爪鱼Agent | 电商AI合伙人</div>
    </div>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 64, fontSize: 16, fontWeight: 850, color: "#73839d" }}>
      {["AI数字员工", "模型市场", "AI数字大脑", "AI学习场"].map((item, index) => (
        <div key={item} style={{ color: index === 0 ? "#2f80ed" : "#71819a", position: "relative", height: 72, display: "grid", placeItems: "center" }}>
          {item}
          {index === 0 && <div style={{ position: "absolute", bottom: 0, width: 36, height: 3, borderRadius: 99, background: "#2f80ed" }} />}
        </div>
      ))}
    </div>
    <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 10 }}>
      <div style={{ width: 42, height: 42, borderRadius: 999, background: "linear-gradient(135deg,#60a5fa,#2f80ed)", color: "white", display: "grid", placeItems: "center", fontWeight: 950 }}>林</div>
      <div>
        <div style={{ fontSize: 16, fontWeight: 900, color: "#253858" }}>林夏</div>
        <div style={{ fontSize: 11, fontWeight: 760, color: "#72829b" }}>运营总监</div>
      </div>
    </div>
  </div>
);

const SidebarNav = () => {
  const items = [
    { label: "新建智能体", icon: Plus, active: "button" },
    { label: "智能体", icon: Bot, active: "tab" },
    { label: "店铺管理", icon: Store },
    { label: "淘宝", dot: true },
    { label: "京东", dot: true },
    { label: "抖音", dot: true },
    { label: "拼多多", dot: true },
    { label: "历史问答", icon: History },
    { label: "任务中心", icon: LayoutDashboard },
    { label: "数据源", icon: Database },
    { label: "报表中心", icon: TableProperties },
  ];
  return (
    <aside style={{ height: "100%", padding: "14px 14px 18px", background: "rgba(255,255,255,0.58)", borderRight: "1px solid rgba(132,170,220,0.26)" }}>
      <div style={{ display: "grid", gap: 8 }}>
        {items.map((item) => {
          const Icon = item.icon;
          const isButton = item.active === "button";
          const isTab = item.active === "tab";
          return (
            <div
              key={item.label}
              style={{
                height: isButton ? 44 : item.dot ? 34 : 42,
                borderRadius: 14,
                padding: item.dot ? "0 0 0 44px" : "0 14px",
                display: "flex",
                alignItems: "center",
                gap: 10,
                background: isButton ? "linear-gradient(135deg,#3b82f6,#38bdf8)" : isTab ? "rgba(225,244,255,0.9)" : "transparent",
                color: isButton ? "white" : isTab ? "#2f80ed" : item.dot ? "#7a8da8" : "#4c5f7a",
                fontSize: isButton ? 16 : 15,
                fontWeight: isButton || isTab ? 920 : 760,
              }}
            >
              {Icon ? <Icon size={18} /> : <span style={{ width: 7, height: 7, borderRadius: 99, background: "#93c5fd" }} />}
              {item.label}
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 14, right: 14, bottom: 20, padding: 14, borderRadius: 14, background: "linear-gradient(135deg,#f6fbff,#eef7ff)", border: "1px solid rgba(147,197,253,0.38)" }}>
        <div style={{ fontSize: 13, fontWeight: 900, color: "#3b82f6" }}>本月任务额度</div>
        <div style={{ marginTop: 8, fontSize: 12, color: "#70839f", fontWeight: 760 }}>已用 1,284 / 3,000</div>
        <div style={{ marginTop: 10, height: 6, borderRadius: 99, background: "#e8f0fb", overflow: "hidden" }}>
          <div style={{ width: "42%", height: "100%", background: "linear-gradient(90deg,#60a5fa,#22d3ee)" }} />
        </div>
      </div>
    </aside>
  );
};

const MainDashboardPanel = () => {
  const frame = useCurrentFrame();
  const grow = interpolate(frame, [42, 92], [0, 1], clamp);
  return (
    <main style={{ height: "100%", padding: "28px 26px", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontSize: 30, fontWeight: 950, color: "#0f1f39" }}>运营仪表盘</div>
          <div style={{ marginTop: 8, fontSize: 14, fontWeight: 750, color: "#75869f" }}>实时洞察 · AI 数字员工正在监控 12 项核心指标</div>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          {["今日", "近 7 天", "近 30 天"].map((item, index) => (
            <div key={item} style={{ padding: "9px 18px", borderRadius: 999, background: index === 0 ? "#3b82f6" : "rgba(255,255,255,0.75)", color: index === 0 ? "white" : "#73839d", fontWeight: 850, fontSize: 14 }}>
              {item}
            </div>
          ))}
        </div>
      </div>
      <div style={{ marginTop: 26, height: 90, borderRadius: 22, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 22px", background: "rgba(255,255,255,0.82)", border: "1px solid rgba(147,197,253,0.28)", boxShadow: "0 22px 62px -48px rgba(37,99,235,0.52)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={avatarBadge("#3b82f6")}>
            <Sparkles size={22} />
          </div>
          <div>
            <div style={{ fontSize: 17, fontWeight: 940, color: "#193456" }}>AI 自动发现：抖音渠道增长最快，但退款率同步抬升</div>
            <div style={{ marginTop: 7, fontSize: 13, fontWeight: 740, color: "#70839f" }}>已定位 3 个高关注商品、2 个异常订单类型，建议优先检查短视频成交链路。</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Pill title="机会点" value="抖音 +15.2%" color="#22c55e" />
          <Pill title="风险点" value="退款率上升" color="#f59e0b" />
          <Pill title="下一步" value="生成建议" color="#3b82f6" />
        </div>
      </div>
      <div style={{ marginTop: 26, display: "grid", gridTemplateColumns: "1.35fr 0.7fr", gap: 20 }}>
        <div style={dashCard({ height: 255 })}>
          <div style={{ color: "#697d98", fontSize: 15, fontWeight: 800 }}>今日成交额 <span style={{ color: "#22c55e", marginLeft: 8 }}>↗ +12.4%</span></div>
          <div style={{ marginTop: 12, fontSize: 54, fontWeight: 950, color: "#111827" }}>¥ 295,023</div>
          <div style={{ marginTop: 12, color: "#71829b", fontSize: 13, fontWeight: 760 }}>AI 已接入电子税务局，自动核算税后利润、退款压力和平台贡献。</div>
          <div style={{ marginTop: 26, display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12 }}>
            {[
              ["扣税后利润", "¥ 40,123", "#22c55e"],
              ["客单价", "¥ 160", "#111827"],
              ["主力平台", "抖音 35.8%", "#3b82f6"],
              ["退款占比", "3.26%", "#f59e0b"],
            ].map(([a, b, c]) => (
              <div key={a} style={{ padding: 14, borderRadius: 14, border: "1px solid #e6eef8", background: "#fbfdff" }}>
                <div style={{ color: "#7b8ca5", fontSize: 12, fontWeight: 800 }}>{a}</div>
                <div style={{ marginTop: 8, color: c, fontSize: 18, fontWeight: 950 }}>{b}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={dashCard({ height: 255 })}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ color: "#697d98", fontSize: 14, fontWeight: 800 }}>利润质量评分</div>
              <div style={{ marginTop: 6, fontSize: 18, color: "#0f1f39", fontWeight: 930 }}>成交增长是否健康</div>
            </div>
            <div style={{ color: "#22c55e", fontWeight: 900, fontSize: 13 }}>健康</div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "130px 1fr", gap: 18, marginTop: 22, alignItems: "center" }}>
            <ScoreRing progress={grow} />
            <div style={{ display: "grid", gap: 12 }}>
              <MiniMetric label="净利率" value="13.6%" good />
              <MiniMetric label="退款侵蚀" value="3.26%" warn />
              <MiniMetric label="投放消耗占比" value="6.8%" />
            </div>
          </div>
        </div>
      </div>
      <div style={{ marginTop: 18, display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 18 }}>
        {[
          ["订单数", "1,841", ShoppingBag, "#06b6d4", "+8.1%"],
          ["访客数", "13,883", Users, "#6366f1", "+3.6%"],
          ["转化率", "12.82%", TrendingUp, "#22c55e", "-0.8%"],
          ["今日退款金额", "¥ 9,611", AlertTriangle, "#22c55e", "+5.8%"],
        ].map(([label, value, Icon, color, delta]) => (
          <div key={label as string} style={dashCard({ height: 148, padding: 20 })}>
            <div style={{ ...smallIcon(color as string), color: "white" }}>
              <Icon size={19} />
            </div>
            <div style={{ marginTop: 14, color: "#73839d", fontSize: 13, fontWeight: 850 }}>{label as string}</div>
            <div style={{ marginTop: 6, display: "flex", justifyContent: "space-between", alignItems: "end" }}>
              <div style={{ color: "#111827", fontSize: 29, fontWeight: 950 }}>{value as string}</div>
              <div style={{ color: (delta as string).startsWith("-") ? "#ef4444" : "#22c55e", fontSize: 12, fontWeight: 900 }}>{delta as string}</div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 18, ...dashCard({ height: 172, padding: 22 }) }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ color: "#0f1f39", fontSize: 18, fontWeight: 950 }}>投放数据看板</div>
            <div style={{ color: "#73839d", fontSize: 13, fontWeight: 760, marginTop: 4 }}>消费、产出与总 ROI 表现</div>
          </div>
          <div style={{ color: "#3b82f6", fontSize: 13, fontWeight: 900 }}>实时投放</div>
        </div>
        <div style={{ marginTop: 18, height: 74 }}>
          <MiniBarChart values={[45, 74, 62, 88, 58, 96, 72]} color="#3b82f6" progress={grow} />
        </div>
      </div>
    </main>
  );
};

const AIAssistantPanel = ({ focus, closing }: { focus: number; closing: number }) => {
  const frame = useCurrentFrame();
  const qaFrame = Math.max(0, frame - 240);
  const active = Math.min(4, Math.floor(qaFrame / 60));
  const local = qaFrame - active * 60;
  const question = questions[active] ?? questions[4];
  const answer = answerData[active] ?? answerData[4];
  const typed = Math.floor(interpolate(local, [3, 24], [0, question.length], clamp));
  const replyIn = interpolate(local, [22, 42], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

  return (
    <aside style={{ height: "100%", padding: 24, borderLeft: "1px solid rgba(132,170,220,0.3)", background: "linear-gradient(180deg,rgba(244,250,255,0.9),rgba(236,247,255,0.86))", position: "relative" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={avatarBadge("#3b82f6")}>
            <Bot size={22} />
          </div>
          <div>
            <div style={{ fontSize: 17, fontWeight: 950, color: "#0f1f39" }}>小八 · 运营分析师</div>
            <div style={{ marginTop: 4, color: "#22c55e", fontSize: 12, fontWeight: 850 }}>在线 · 数字员工已接管 12 个任务</div>
          </div>
        </div>
        <Sparkles size={22} color="#3b82f6" />
      </div>

      <div style={{ marginTop: 34, ...assistantCard({ padding: 18 }) }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={smallIcon("#3b82f6")}>
              <Sparkles size={17} color="white" />
            </div>
            <div>
              <div style={{ fontSize: 17, fontWeight: 950, color: "#0f1f39" }}>数字员工建议</div>
              <div style={{ marginTop: 3, color: "#74849e", fontSize: 12, fontWeight: 760 }}>可直接下达运营任务</div>
            </div>
          </div>
          <div style={{ borderRadius: 999, padding: "6px 12px", background: "#e9f2ff", color: "#3b82f6", fontSize: 12, fontWeight: 900 }}>待执行</div>
        </div>
        <div style={{ marginTop: 16, display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
          <TaskMini title="调整投放出价" color="#22c55e" />
          <TaskMini title="制作统计报表" color="#3b82f6" />
          <TaskMini title="生成高风险商品处理方案" color="#f59e0b" />
        </div>
      </div>

      <div style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 8, color: "#687b96", fontSize: 13, fontWeight: 900 }}>
        <Sparkles size={14} color="#3b82f6" />
        猜你想问
      </div>
      <div style={{ marginTop: 12, display: "grid", gap: 10 }}>
        {questions.slice(0, 3).map((item, index) => (
          <SuggestedQuestionChip key={item} text={item} active={active === index && qaFrame >= 0} />
        ))}
      </div>

      <div style={{ marginTop: 18, display: "grid", gap: 12, maxHeight: 452, overflow: "hidden" }}>
        {qaFrame >= 0 && (
          <div style={{ justifySelf: "end", maxWidth: 360, borderRadius: "18px 18px 5px 18px", padding: "13px 16px", background: "linear-gradient(135deg,#3b82f6,#38bdf8)", color: "white", fontSize: 15, fontWeight: 870, boxShadow: "0 18px 40px -28px rgba(37,99,235,0.72)" }}>
            {question.slice(0, typed)}
            {typed < question.length && <span style={{ opacity: Math.sin(frame * 0.5) > 0 ? 1 : 0 }}>|</span>}
          </div>
        )}
        {replyIn > 0 && <AIAnswerCard answer={answer} progress={replyIn} />}
      </div>

      <div style={{ position: "absolute", left: 24, right: 24, bottom: 18 }}>
        <QuestionInputMock focus={focus} closing={closing} />
      </div>
    </aside>
  );
};

const SuggestedQuestionChip = ({ text, active }: { text: string; active: boolean }) => (
  <div
    style={{
      height: 36,
      borderRadius: 999,
      padding: "0 16px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      background: active ? "linear-gradient(135deg,#dff1ff,#eff8ff)" : "rgba(232,246,255,0.76)",
      border: active ? "1px solid rgba(59,130,246,0.36)" : "1px solid rgba(147,197,253,0.24)",
      color: active ? "#2563eb" : "#3f78c4",
      fontSize: 14,
      fontWeight: active ? 950 : 800,
    }}
  >
    {text}
    <ChevronRight size={15} />
  </div>
);

const QuestionInputMock = ({ focus, closing }: { focus: number; closing: number }) => (
  <div
    style={{
      height: 56,
      borderRadius: 20,
      display: "flex",
      alignItems: "center",
      gap: 12,
      padding: "0 12px 0 16px",
      background: "rgba(255,255,255,0.9)",
      border: `1px solid rgba(59,130,246,${0.18 + focus * 0.24})`,
      boxShadow: `0 18px 52px -40px rgba(37,99,235,${0.38 + focus * 0.24})`,
      opacity: 1 - closing * 0.15,
    }}
  >
    <Paperclip size={17} color="#7b8ca5" />
    <div style={{ flex: 1, color: "#7b8ca5", fontSize: 14, fontWeight: 800 }}>向小八提问，或下达运营任务</div>
    <Mic size={17} color="#7b8ca5" />
    <div style={{ width: 38, height: 38, borderRadius: 15, display: "grid", placeItems: "center", background: "linear-gradient(135deg,#93c5fd,#3b82f6)", color: "white" }}>
      <Send size={17} />
    </div>
  </div>
);

const AIAnswerCard = ({ answer, progress }: { answer: (typeof answerData)[number]; progress: number }) => (
  <div
    style={{
      borderRadius: 22,
      padding: 16,
      background: "rgba(255,255,255,0.9)",
      border: "1px solid rgba(147,197,253,0.28)",
      boxShadow: "0 22px 62px -48px rgba(37,99,235,0.55)",
      opacity: progress,
      transform: `translateY(${(1 - progress) * 18}px) scale(${0.98 + progress * 0.02})`,
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={smallIcon(answer.tone)}>
        <BrainCircuit size={16} color="white" />
      </div>
      <div style={{ fontSize: 16, color: "#0f1f39", fontWeight: 950 }}>{answer.title}</div>
    </div>
    <div style={{ marginTop: 12, display: "grid", gap: 8 }}>
      {answer.points.map((point) => (
        <div key={point} style={{ display: "flex", alignItems: "center", gap: 8, color: "#425a78", fontSize: 13, fontWeight: 800 }}>
          <CheckCircle2 size={14} color={answer.tone} />
          {point}
        </div>
      ))}
    </div>
    <div style={{ marginTop: 14, height: 116, borderRadius: 16, background: "linear-gradient(135deg,#f6fbff,#edf7ff)", border: "1px solid #e3eefb", padding: 14 }}>
      {answer.type === "line" && <MiniLineChart color={answer.tone} progress={progress} />}
      {answer.type === "bar" && <PlatformBarChart progress={progress} />}
      {answer.type === "sku" && <SkuProfitChart progress={progress} />}
      {answer.type === "budget" && <BudgetChart progress={progress} />}
    </div>
  </div>
);

const MiniLineChart = ({ color, progress }: { color: string; progress: number }) => {
  const points = [
    [6, 74],
    [58, 65],
    [110, 70],
    [162, 54],
    [214, 42],
    [266, 34],
  ];
  const line = points.map(([x, y]) => `${x},${y}`).join(" ");
  return (
    <svg width="100%" height="100%" viewBox="0 0 286 88">
      {[22, 44, 66].map((y) => (
        <line key={y} x1="0" x2="286" y1={y} y2={y} stroke="#d8e8fb" strokeDasharray="5 6" />
      ))}
      <polyline points={line} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="420" strokeDashoffset={420 * (1 - progress)} />
      <circle cx="266" cy="34" r={7} fill={color} opacity={progress} />
      <text x="190" y="22" fill={color} fontSize="13" fontWeight="900">趋势异常</text>
    </svg>
  );
};

const MiniBarChart = ({ values, color, progress }: { values: number[]; color: string; progress: number }) => (
  <div style={{ height: "100%", display: "grid", gridTemplateColumns: `repeat(${values.length},1fr)`, gap: 10, alignItems: "end" }}>
    {values.map((value, index) => (
      <div key={index} style={{ height: `${value * progress}%`, minHeight: 8, borderRadius: 999, background: `linear-gradient(180deg, ${color}, #38bdf8)` }} />
    ))}
  </div>
);

const PlatformBarChart = ({ progress }: { progress: number }) => {
  const rows = [
    ["抖音", 42, "#f97316"],
    ["淘宝", 72, "#3b82f6"],
    ["京东", 62, "#60a5fa"],
    ["拼多多", 38, "#fb7185"],
  ] as const;
  return (
    <div style={{ display: "grid", gap: 8 }}>
      {rows.map(([label, value, color]) => (
        <div key={label} style={{ display: "grid", gridTemplateColumns: "54px 1fr 40px", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 850, color: "#536982" }}>
          <span>{label}</span>
          <div style={{ height: 12, borderRadius: 999, background: "#dceafa", overflow: "hidden" }}>
            <div style={{ width: `${value * progress}%`, height: "100%", borderRadius: 999, background: color }} />
          </div>
          <span style={{ color }}>{value}%</span>
        </div>
      ))}
    </div>
  );
};

const SkuProfitChart = ({ progress }: { progress: number }) => (
  <div style={{ height: "100%", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, alignItems: "end" }}>
    <CompareColumn label="销量" value={92} color="#3b82f6" progress={progress} />
    <CompareColumn label="利润" value={24} color="#ef4444" progress={progress} />
  </div>
);

const CompareColumn = ({ label, value, color, progress }: { label: string; value: number; color: string; progress: number }) => (
  <div style={{ height: "100%", display: "grid", gridTemplateRows: "1fr 20px", gap: 6, justifyItems: "center" }}>
    <div style={{ width: 42, alignSelf: "end", height: `${value * progress}%`, borderRadius: 12, background: color }} />
    <div style={{ color, fontSize: 12, fontWeight: 900 }}>{label}</div>
  </div>
);

const BudgetChart = ({ progress }: { progress: number }) => {
  const rows = [
    ["抖音", 42, "#14b8a6"],
    ["淘宝", 26, "#3b82f6"],
    ["京东", 18, "#60a5fa"],
    ["拼多多", 14, "#f59e0b"],
  ] as const;
  return (
    <div style={{ display: "grid", gap: 8 }}>
      {rows.map(([label, value, color]) => (
        <div key={label} style={{ display: "grid", gridTemplateColumns: "54px 1fr 44px", alignItems: "center", gap: 8, color: "#536982", fontSize: 12, fontWeight: 860 }}>
          <span>{label}</span>
          <div style={{ height: 12, borderRadius: 99, background: "#dceafa", overflow: "hidden" }}>
            <div style={{ width: `${value * progress}%`, height: "100%", background: color, borderRadius: 99 }} />
          </div>
          <span style={{ color }}>{value}%</span>
        </div>
      ))}
    </div>
  );
};

const FinalTagline = ({ visible }: { visible: number }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 58,
      display: "grid",
      placeItems: "center",
      opacity: visible,
      transform: `translateY(${(1 - visible) * 24}px)`,
    }}
  >
    <div style={{ padding: "18px 34px", borderRadius: 999, background: "rgba(255,255,255,0.92)", border: "1px solid rgba(59,130,246,0.25)", boxShadow: "0 30px 90px -60px rgba(37,99,235,0.7)", color: "#0f1f39", fontSize: 32, fontWeight: 950 }}>
      不用翻报表，AI直接告诉你答案
    </div>
  </div>
);

const TaskMini = ({ title, color }: { title: string; color: string }) => (
  <div style={{ borderRadius: 14, padding: 10, background: `${color}12`, border: `1px solid ${color}30` }}>
    <CheckCircle2 size={15} color={color} />
    <div style={{ marginTop: 8, color, fontSize: 12, fontWeight: 920, lineHeight: 1.25 }}>{title}</div>
  </div>
);

const Pill = ({ title, value, color }: { title: string; value: string; color: string }) => (
  <div style={{ minWidth: 108, borderRadius: 14, padding: "9px 12px", background: `${color}12`, border: `1px solid ${color}28` }}>
    <div style={{ fontSize: 11, fontWeight: 800, color: "#7890ac" }}>{title}</div>
    <div style={{ marginTop: 3, fontSize: 13, fontWeight: 950, color }}>{value}</div>
  </div>
);

const MiniMetric = ({ label, value, good, warn }: { label: string; value: string; good?: boolean; warn?: boolean }) => (
  <div style={{ height: 36, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 14px", background: "#fbfdff", border: "1px solid #e6eef8" }}>
    <span style={{ color: "#7b8ca5", fontSize: 12, fontWeight: 820 }}>{label}</span>
    <span style={{ color: good ? "#22c55e" : warn ? "#f59e0b" : "#3b82f6", fontSize: 15, fontWeight: 950 }}>{value}</span>
  </div>
);

const ScoreRing = ({ progress }: { progress: number }) => {
  const r = 45;
  const c = Math.PI * 2 * r;
  return (
    <svg width="124" height="124" viewBox="0 0 124 124">
      <circle cx="62" cy="62" r={r} fill="none" stroke="#e6eef8" strokeWidth="11" />
      <circle cx="62" cy="62" r={r} fill="none" stroke="#3b82f6" strokeWidth="11" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - 0.86 * progress)} transform="rotate(-90 62 62)" />
      <text x="62" y="62" textAnchor="middle" dominantBaseline="central" fill="#3b82f6" fontSize="32" fontWeight="950">86</text>
      <text x="62" y="87" textAnchor="middle" fill="#70839f" fontSize="12" fontWeight="850">/ 100</text>
    </svg>
  );
};

const avatarBadge = (color: string): CSSProperties => ({
  width: 48,
  height: 48,
  borderRadius: 17,
  display: "grid",
  placeItems: "center",
  background: `linear-gradient(135deg, ${color}, #38bdf8)`,
  color: "white",
  boxShadow: `0 18px 44px -28px ${color}`,
});

const smallIcon = (color: string): CSSProperties => ({
  width: 40,
  height: 40,
  borderRadius: 14,
  display: "grid",
  placeItems: "center",
  background: `linear-gradient(135deg, ${color}, #38bdf8)`,
});

const dashCard = ({ height, padding = 22 }: { height: number; padding?: number }): CSSProperties => ({
  height,
  padding,
  borderRadius: 22,
  background: "rgba(255,255,255,0.86)",
  border: "1px solid rgba(147,197,253,0.22)",
  boxShadow: "0 20px 62px -50px rgba(37,99,235,0.5)",
});

const assistantCard = ({ padding }: { padding: number }): CSSProperties => ({
  padding,
  borderRadius: 22,
  background: "rgba(255,255,255,0.82)",
  border: "1px solid rgba(147,197,253,0.28)",
  boxShadow: "0 20px 62px -50px rgba(37,99,235,0.5)",
});

const softGrid: CSSProperties = {
  position: "absolute",
  inset: 0,
  backgroundImage:
    "linear-gradient(rgba(37,99,235,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(37,99,235,0.055) 1px, transparent 1px)",
  backgroundSize: "54px 54px",
  maskImage: "radial-gradient(circle at 50% 44%, black, transparent 82%)",
};

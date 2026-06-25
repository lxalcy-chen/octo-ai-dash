import type React from "react";
import type {CSSProperties} from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  AlertTriangle,
  Bot,
  Calculator,
  Database,
  MessageCircle,
  MousePointer2,
  Search,
  Send,
  Sparkles,
  Store,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const ease = Easing.bezier(0.16, 1, 0.3, 1);
const easeInOut = Easing.bezier(0.45, 0, 0.55, 1);
const fps = 30;
const sceneLength = 210;
const totalFrames = 1950;

type Segment = {
  text: string;
  startMs: number;
  endMs: number;
  timestampMs: null;
  confidence: null;
};

export const correctedSegments: Segment[] = [
  {text: "用真实利润替代GMV做决策", startMs: 0, endMs: 7000, timestampMs: null, confidence: null},
  {text: "全平台数据一次到位", startMs: 7000, endMs: 10300, timestampMs: null, confidence: null},
  {text: "订单退款回款统一归集", startMs: 10300, endMs: 13900, timestampMs: null, confidence: null},
  {text: "不用逐个后台导出拼接", startMs: 13900, endMs: 16800, timestampMs: null, confidence: null},
  {text: "每个SKU看真实退款率", startMs: 16800, endMs: 22000, timestampMs: null, confidence: null},
  {text: "不再只看全店平均值", startMs: 22000, endMs: 25500, timestampMs: null, confidence: null},
  {text: "GMV第一也可能是亏品", startMs: 25500, endMs: 30500, timestampMs: null, confidence: null},
  {text: "退款率40%直接标红", startMs: 30500, endMs: 32600, timestampMs: null, confidence: null},
  {text: "GMV扣完费用才是利润", startMs: 32600, endMs: 37100, timestampMs: null, confidence: null},
  {text: "自动算出真实到手利润", startMs: 37100, endMs: 41000, timestampMs: null, confidence: null},
  {text: "每个SKU赚亏一眼看清", startMs: 41000, endMs: 47600, timestampMs: null, confidence: null},
  {text: "真正该看的是净利润排名", startMs: 47600, endMs: 49800, timestampMs: null, confidence: null},
  {text: "扣完费用后排名会变", startMs: 49800, endMs: 50600, timestampMs: null, confidence: null},
  {text: "直接问AI秒回精确数据", startMs: 50600, endMs: 65000, timestampMs: null, confidence: null},
];

const platforms = [
  {name: "抖音", value: "订单 38,420", color: "#2563eb"},
  {name: "天猫", value: "回款 2,186万", color: "#0ea5e9"},
  {name: "京东", value: "佣金 286万", color: "#38bdf8"},
  {name: "拼多多", value: "退款 464万", color: "#6366f1"},
];

const skuRows = [
  {sku: "高速氮化镓充电器", gmv: "GMV #1", refund: "40.0%", profit: "-14.2万", net: "亏损", risk: true},
  {sku: "无线降噪耳机 Pro", gmv: "GMV #2", refund: "2.7%", profit: "+186.4万", net: "盈利"},
  {sku: "智能手表 S9", gmv: "GMV #3", refund: "3.1%", profit: "+142.8万", net: "盈利"},
  {sku: "智能摄像头 Mini", gmv: "GMV #4", refund: "16.2%", profit: "+18.9万", net: "低利"},
  {sku: "便携蓝牙音箱", gmv: "GMV #5", refund: "14.8%", profit: "-15.2万", net: "亏损", risk: true},
  {sku: "桌面补光灯 Air", gmv: "GMV #8", refund: "5.6%", profit: "+42.6万", net: "盈利"},
  {sku: "磁吸移动电源", gmv: "GMV #11", refund: "8.9%", profit: "+21.3万", net: "盈利"},
  {sku: "轻量电动牙刷", gmv: "GMV #15", refund: "12.1%", profit: "-3.8万", net: "亏损", risk: true},
];

const gmvRanking = ["高速氮化镓充电器", "无线降噪耳机 Pro", "智能手表 S9", "智能摄像头 Mini"];
const profitRanking = ["无线降噪耳机 Pro", "智能手表 S9", "桌面补光灯 Air", "高速氮化镓充电器"];
const aiQuestions = ["这个月哪个SKU利润最高", "哪些SKU退款最多", "GMV前五实际利润多少"];

export const EcommerceProfitScreenDemoVertical = () => {
  const frame = useCurrentFrame();
  const config = useVideoConfig();
  const scene = Math.min(7, Math.floor(frame / sceneLength));
  const local = frame - scene * sceneLength;
  const t = frame / config.fps;
  const entry = interpolate(frame, [0, 42], [0, 1], {...clamp, easing: ease});
  const finalHold = interpolate(frame, [1668, totalFrames - 1], [0, 1], clamp);
  const cam = getCamera(frame);

  return (
    <AbsoluteFill style={stage}>
      <Audio src={staticFile("profit-screen-demo-voiceover.wav")} volume={0.95} />
      <Backplate frame={frame} />
      <SafeGuides />
      <div style={browserSlot}>
        <div
          style={{
            ...browserWrap,
            opacity: entry,
            filter: `blur(${interpolate(frame, [0, 38], [8, 0], clamp)}px)`,
            transform: `translateY(${(1 - entry) * 34}px) scale(${0.96 + entry * 0.04})`,
          }}
        >
          <BrowserChrome />
          <div style={viewport}>
            <div
              style={{
                width: 1480,
                height: 1120,
                transformOrigin: "0 0",
                transform: `translate3d(${cam.x}px, ${cam.y}px, 0) scale(${cam.scale})`,
              }}
            >
              <DashboardCanvas frame={frame} scene={scene} local={local} finalHold={finalHold} />
            </div>
            <FocusOverlays frame={frame} scene={scene} local={local} />
            <Mouse frame={frame} />
          </div>
        </div>
      </div>
      <Subtitle frame={frame} />
      <NarrationTicks frame={frame} />
      <Vignette />
    </AbsoluteFill>
  );
};

const getCamera = (frame: number) => {
  const points = [
    {f: 0, x: -250, y: -110, scale: 0.72},
    {f: 180, x: -330, y: -160, scale: 0.82},
    {f: 250, x: -52, y: -36, scale: 1.2},
    {f: 390, x: -70, y: -52, scale: 1.26},
    {f: 450, x: -500, y: -358, scale: 1.22},
    {f: 610, x: -515, y: -412, scale: 1.36},
    {f: 710, x: -512, y: -410, scale: 1.54},
    {f: 815, x: -516, y: -392, scale: 1.68},
    {f: 900, x: -628, y: -232, scale: 1.32},
    {f: 1070, x: -628, y: -232, scale: 1.38},
    {f: 1120, x: -500, y: -432, scale: 1.32},
    {f: 1235, x: -500, y: -512, scale: 1.32},
    {f: 1300, x: -738, y: -462, scale: 1.12},
    {f: 1460, x: -738, y: -462, scale: 1.16},
    {f: 1510, x: -790, y: -420, scale: 1.22},
    {f: 1645, x: -804, y: -426, scale: 1.28},
    {f: 1700, x: -330, y: -160, scale: 0.84},
  ];
  const i = points.findIndex((p, index) => index < points.length - 1 && frame >= p.f && frame <= points[index + 1].f);
  const a = i === -1 ? points[points.length - 2] : points[i];
  const b = i === -1 ? points[points.length - 1] : points[i + 1];
  return {
    x: interpolate(frame, [a.f, b.f], [a.x, b.x], {...clamp, easing: easeInOut}),
    y: interpolate(frame, [a.f, b.f], [a.y, b.y], {...clamp, easing: easeInOut}),
    scale: interpolate(frame, [a.f, b.f], [a.scale, b.scale], {...clamp, easing: easeInOut}),
  };
};

const DashboardCanvas = ({frame, scene, local, finalHold}: {frame: number; scene: number; local: number; finalHold: number}) => {
  const tableShift = scene === 5 ? interpolate(local, [10, 130], [0, -174], {...clamp, easing: Easing.linear}) : 0;
  const answerProgress = interpolate(frame, [1532, 1640], [0, 1], {...clamp, easing: ease});

  return (
    <div style={dash}>
      <div style={leftNav}>
        <Logo />
        {["经营总览", "全平台数据", "商品效能", "利润核算", "AI财务看板", "AI问述"].map((item, index) => (
          <div key={item} style={{...navItem, background: index === 0 ? "#e8f2ff" : "transparent", color: index === 0 ? "#2563eb" : "#54657c"}}>
            <span style={navDot(index)} />
            {item}
          </div>
        ))}
      </div>
      <main style={main}>
        <header style={dashHeader}>
          <div>
            <div style={eyebrow}>业财融合 AI 电商智能体</div>
            <h1 style={title}>经营利润驾驶舱</h1>
          </div>
          <div style={headerTools}>
            <div style={searchBox}><Search size={18} /> 搜索 SKU / 平台 / 异常</div>
            <div style={syncPill}>实时同步中</div>
          </div>
        </header>
        <section style={kpiGrid}>
          <Kpi title="全平台GMV" value="7740万" delta="+14.8%" />
          <Kpi title="预估净利润" value="513.8万" delta="+27.5%" good />
          <Kpi title="订单" value="128,500" delta="+8.1%" />
          <Kpi title="退款金额" value="464.4万" delta="风险上升" danger />
        </section>
        <section style={twoCol}>
          <PlatformPanel frame={frame} />
          <ProfitBreakdown frame={frame} />
        </section>
        <section style={lowerGrid}>
          <SkuPanel frame={frame} tableShift={tableShift} />
          <FinanceBoard frame={frame} />
          <div
            style={{
              gridColumn: 3,
              gridRow: 1,
              opacity: interpolate(frame, [1480, 1518], [0, 1], clamp),
              pointerEvents: "none",
            }}
          >
            <AiAskPanel frame={frame} answerProgress={answerProgress} finalHold={finalHold} />
          </div>
        </section>
      </main>
    </div>
  );
};

const PlatformPanel = ({frame}: {frame: number}) => {
  const flow = interpolate(frame, [238, 330], [0, 1], clamp);
  return (
    <Panel style={{height: 268}} title="全平台数据拉通" icon={<Database size={22} />}>
      <div style={{display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12}}>
        {platforms.map((item, index) => (
          <div key={item.name} style={{...platformCard, boxShadow: frame > 245 + index * 12 && frame < 395 ? `0 0 0 2px ${item.color}44, 0 18px 42px ${item.color}18` : platformCard.boxShadow}}>
            <div style={{...platformIcon, background: item.color}}>{item.name[0]}</div>
            <strong>{item.name}</strong>
            <span>{item.value}</span>
          </div>
        ))}
      </div>
      <svg viewBox="0 0 840 82" style={{position: "absolute", left: 26, right: 26, bottom: 18, height: 82}}>
        {platforms.map((_, index) => {
          const start = 58 + index * 170;
          return (
            <path
              key={index}
              d={`M ${start} 12 C ${start + 70} 54, 370 62, 420 36 C 488 0, 580 22, 690 34`}
              stroke="#38bdf8"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
              opacity={flow}
              strokeDasharray="520"
              strokeDashoffset={520 * (1 - flow)}
              filter="drop-shadow(0 0 8px rgba(56,189,248,.65))"
            />
          );
        })}
        <circle cx="706" cy="34" r={9 + Math.sin(frame / 10) * 1.8} fill="#2563eb" opacity={flow} />
        <text x="720" y="40" fill="#2563eb" fontSize="21" fontWeight="900">同一界面</text>
      </svg>
    </Panel>
  );
};

const ProfitBreakdown = ({frame}: {frame: number}) => {
  const p = interpolate(frame, [900, 1040], [0, 1], clamp);
  const deductions = [
    ["退款", 0.18, "#ef4444"],
    ["佣金", 0.12, "#f97316"],
    ["投流费", 0.18, "#f59e0b"],
    ["物流费", 0.1, "#64748b"],
  ] as const;
  return (
    <Panel style={{height: 268}} title="预估净利润" icon={<Calculator size={22} />}>
      <div style={{display: "grid", gap: 12}}>
        <div style={formulaLine}><b>GMV</b><span>7740万</span></div>
        <div style={waterfall}>
          <div style={{...profitBar, width: `${92 - p * 42}%`}} />
          {deductions.map(([label, pct, color], index) => {
            const on = interpolate(frame, [918 + index * 28, 946 + index * 28], [0, 1], clamp);
            return (
              <div key={label} style={{...deductTag, left: `${20 + index * 17}%`, opacity: on, borderColor: `${color}66`, color}}>
                - {label}
              </div>
            );
          })}
        </div>
        <div style={{...formulaLine, background: "#ecfdf5", borderColor: "#86efac"}}>
          <b style={{color: "#047857"}}>= 真实到手利润</b><span style={{color: "#047857"}}>513.8万</span>
        </div>
      </div>
    </Panel>
  );
};

const SkuPanel = ({frame, tableShift}: {frame: number; tableShift: number}) => (
  <Panel style={{height: 470, gridColumn: "span 2", overflow: "hidden"}} title="商品效能模块" icon={<Store size={22} />}>
    <div style={tableHeader}>
      <span>SKU</span><span>GMV排名</span><span>30天真实退款率</span><span>预估净利润</span><span>状态</span>
    </div>
    <div style={{transform: `translateY(${tableShift}px)`}}>
      {skuRows.map((row, index) => {
        const riskPulse = row.risk && frame > 748 && frame < 815;
        const rowIn = spring({frame: frame - 520 - index * 10, fps, config: {damping: 20, stiffness: 110}});
        return (
          <div key={row.sku} style={{
            ...tableRow,
            opacity: Math.max(0.35, rowIn),
            background: riskPulse || (row.risk && frame > 760) ? "rgba(254,226,226,0.78)" : "rgba(255,255,255,0.82)",
            borderColor: riskPulse ? "#f87171" : "rgba(147,197,253,.22)",
            boxShadow: riskPulse ? "0 0 0 2px rgba(239,68,68,.22), 0 20px 42px rgba(239,68,68,.12)" : "none",
          }}>
            <strong>{row.sku}</strong>
            <span style={rankPill}>{row.gmv}</span>
            <span style={{...refundCell, color: row.risk ? "#dc2626" : "#2563eb"}}>{row.refund}</span>
            <span style={{...profitCell, color: row.profit.startsWith("-") ? "#dc2626" : "#059669"}}>{row.profit}</span>
            <span style={{...statusPill(row.risk)}}>{row.net}</span>
          </div>
        );
      })}
    </div>
    {frame > 606 && frame < 705 && <StrikeAverage />}
  </Panel>
);

const FinanceBoard = ({frame}: {frame: number}) => {
  const reorder = interpolate(frame, [1370, 1450], [0, 1], {...clamp, easing: ease});
  return (
    <Panel style={{height: 470}} title="AI财务综合看板" icon={<TrendingUp size={22} />}>
      <div style={financeMetrics}>
        <MiniMetric title="真实收入" value="7275.6万" />
        <MiniMetric title="真实成本" value="6761.8万" />
        <MiniMetric title="真实利润" value="513.8万" good />
      </div>
      <div style={rankWrap}>
        <Ranking title="GMV排名" items={gmvRanking} />
        <div style={rankDivider}>重排</div>
        <Ranking title="净利润排名" items={profitRanking} reorder={reorder} />
      </div>
      <div style={{...decisionCard, opacity: interpolate(frame, [1425, 1472], [0, 1], clamp)}}>
        投流决策看净利润排名
      </div>
    </Panel>
  );
};

const AiAskPanel = ({frame, answerProgress, finalHold}: {frame: number; answerProgress: number; finalHold: number}) => {
  const qIndex = Math.min(2, Math.floor(interpolate(frame, [1524, 1645], [0, 3], clamp)));
  const local = frame - (1524 + qIndex * 40);
  const question = aiQuestions[qIndex] ?? aiQuestions[2];
  const typed = Math.floor(interpolate(local, [0, 22], [0, question.length], clamp));
  return (
    <Panel style={{height: 470}} title="AI问述" icon={<MessageCircle size={22} />}>
      <div style={chatArea}>
        <div style={botLine}><Bot size={18} /> 可以直接问经营问题</div>
        <div style={questionBubble}>{question.slice(0, typed)}{typed < question.length && frame > 1518 ? "|" : ""}</div>
        <div style={{...answerCard, opacity: answerProgress + finalHold * 0.3, transform: `translateY(${(1 - answerProgress) * 18}px)`}}>
          <div style={{fontSize: 19, fontWeight: 900, color: "#0f172a"}}>秒回精确数据</div>
          <div style={answerGrid}>
            <MiniMetric title="利润最高SKU" value="耳机 Pro" good />
            <MiniMetric title="退款最多" value="充电器 40%" danger />
            <MiniMetric title="GMV前五利润" value="318.7万" />
          </div>
          <div style={tinyChart}>
            {[58, 82, 38, 64, 28].map((v, i) => (
              <span
                key={i}
                style={{
                  width: 24,
                  height: `${v}%`,
                  borderRadius: 999,
                  background: i === 2 ? "#ef4444" : "linear-gradient(180deg,#38bdf8,#2563eb)",
                }}
              />
            ))}
          </div>
        </div>
      </div>
      <div style={inputMock}><span>向 AI 提问经营数据...</span><Send size={18} /></div>
    </Panel>
  );
};

const FocusOverlays = ({frame, scene, local}: {frame: number; scene: number; local: number}) => {
  const focus = focusBoxForFrame(frame);
  if (!focus) return null;
  const opacity = interpolate(local, [8, 28, sceneLength - 24, sceneLength], [0, 1, 1, 0], clamp);
  return (
    <>
      <div style={{...dimMask, opacity: opacity * 0.2}} />
      <div style={{...focusRing, left: focus.x, top: focus.y, width: focus.w, height: focus.h, opacity}}>
        <span>{focus.label}</span>
      </div>
      {focus.red && <div style={{...redConclusion, opacity: interpolate(frame, [780, 830], [0, 1], clamp)}}>不是爆品，是亏品</div>}
      {scene === 2 && <RefundColumnMarker opacity={opacity} />}
      {scene === 6 && <NetProfitLabel opacity={opacity} />}
    </>
  );
};

const focusBoxForFrame = (frame: number) => {
  if (frame < 184) return {x: 124, y: 84, w: 780, h: 540, label: "经营驾驶舱"};
  if (frame < 420) return {x: 54, y: 70, w: 592, h: 252, label: "全平台数据拉通"};
  if (frame < 630) return {x: 110, y: 512, w: 680, h: 318, label: "30天真实退款率"};
  if (frame < 840) return {x: 118, y: 560, w: 674, h: 62, label: "高退款风险", red: true};
  if (frame < 1050) return {x: 668, y: 72, w: 330, h: 252, label: "利润扣减口径"};
  if (frame < 1260) return {x: 112, y: 520, w: 678, h: 340, label: "SKU红绿标注"};
  if (frame < 1470) return {x: 814, y: 512, w: 314, h: 348, label: "净利润排名"};
  return {x: 1002, y: 122, w: 314, h: 348, label: "AI问述输入"};
};

const Mouse = ({frame}: {frame: number}) => {
  const path = [
    {f: 0, x: 168, y: 104},
    {f: 150, x: 420, y: 280},
    {f: 250, x: 312, y: 206},
    {f: 520, x: 430, y: 670},
    {f: 750, x: 594, y: 592},
    {f: 940, x: 856, y: 196},
    {f: 1190, x: 584, y: 748},
    {f: 1395, x: 984, y: 716},
    {f: 1530, x: 1190, y: 828},
    {f: 1700, x: 906, y: 618},
  ];
  const i = path.findIndex((p, index) => index < path.length - 1 && frame >= p.f && frame <= path[index + 1].f);
  const a = i === -1 ? path[path.length - 2] : path[i];
  const b = i === -1 ? path[path.length - 1] : path[i + 1];
  const x = interpolate(frame, [a.f, b.f], [a.x, b.x], {...clamp, easing: easeInOut});
  const y = interpolate(frame, [a.f, b.f], [a.y, b.y], {...clamp, easing: easeInOut});
  const click = [520, 750, 1530].some((f) => Math.abs(frame - f) < 14);
  return (
    <div style={{position: "absolute", left: x, top: y, zIndex: 20, filter: "drop-shadow(0 8px 10px rgba(15,23,42,.25))"}}>
      {click && <span style={clickPulse} />}
      <MousePointer2 size={30} fill="white" color="#2563eb" strokeWidth={2.2} />
    </div>
  );
};

const Subtitle = ({frame}: {frame: number}) => {
  const ms = (frame / fps) * 1000;
  const caption = correctedSegments.find((item) => ms >= item.startMs && ms < item.endMs) ?? correctedSegments[correctedSegments.length - 1];
  return (
    <div style={subtitleBand}>
      <div style={subtitleText}>{caption.text}</div>
    </div>
  );
};

const BrowserChrome = () => (
  <div style={chrome}>
    <div style={{display: "flex", gap: 8}}>
      <span style={{...dot, background: "#ef4444"}} />
      <span style={{...dot, background: "#f59e0b"}} />
      <span style={{...dot, background: "#22c55e"}} />
    </div>
    <div style={address}>localhost:3000 / ai-profit-dashboard</div>
    <div style={chromeBadge}>1080×1920 DEMO</div>
  </div>
);

const Panel = ({title, icon, children, style}: {title: string; icon: React.ReactNode; children: React.ReactNode; style?: CSSProperties}) => (
  <section style={{...panel, ...style}}>
    <div style={panelTitle}><span>{icon}</span><strong>{title}</strong><em>AI</em></div>
    {children}
  </section>
);

const Kpi = ({title, value, delta, good, danger}: {title: string; value: string; delta: string; good?: boolean; danger?: boolean}) => (
  <div style={kpiCard}>
    <div style={{color: "#64748b", fontSize: 18, fontWeight: 760}}>{title}</div>
    <div style={{marginTop: 10, color: danger ? "#dc2626" : good ? "#059669" : "#0f172a", fontSize: 36, fontWeight: 940}}>{value}</div>
    <div style={{marginTop: 8, display: "flex", alignItems: "center", gap: 6, color: danger ? "#dc2626" : "#059669", fontSize: 15, fontWeight: 850}}>
      {danger ? <TrendingDown size={16} /> : <TrendingUp size={16} />}
      {delta}
    </div>
  </div>
);

const MiniMetric = ({title, value, good, danger}: {title: string; value: string; good?: boolean; danger?: boolean}) => (
  <div style={miniMetric}>
    <span>{title}</span>
    <strong style={{color: danger ? "#dc2626" : good ? "#059669" : "#2563eb"}}>{value}</strong>
  </div>
);

const Ranking = ({title, items, reorder = 0}: {title: string; items: string[]; reorder?: number}) => (
  <div style={ranking}>
    <div style={{fontSize: 17, fontWeight: 900, color: "#334155", marginBottom: 10}}>{title}</div>
    {items.map((item, index) => (
      <div key={item} style={{
        ...rankRow,
        transform: `translateY(${reorder && item.includes("充电器") ? 74 * reorder : 0}px)`,
        background: index === 0 && !item.includes("充电器") ? "#ecfdf5" : item.includes("充电器") && reorder > 0.3 ? "#fef2f2" : "#fff",
      }}>
        <b>{index + 1}</b><span>{item}</span>
      </div>
    ))}
  </div>
);

const StrikeAverage = () => (
  <div style={averageStrike}>
    <span>全店平均退款率 6.0%</span>
    <i />
  </div>
);

const RefundColumnMarker = ({opacity}: {opacity: number}) => (
  <div style={{position: "absolute", left: 416, top: 100, width: 180, height: 778, borderRadius: 16, border: "3px solid rgba(37,99,235,.82)", boxShadow: "0 0 28px rgba(56,189,248,.58)", opacity, pointerEvents: "none"}} />
);

const NetProfitLabel = ({opacity}: {opacity: number}) => (
  <div style={{position: "absolute", left: 898, top: 835, padding: "12px 18px", borderRadius: 16, background: "#2563eb", color: "white", fontSize: 22, fontWeight: 920, opacity}}>真正该看净利润</div>
);

const Backplate = ({frame}: {frame: number}) => (
  <div style={{position: "absolute", inset: 0}}>
    <div style={{position: "absolute", inset: 0, background: "linear-gradient(180deg,#f8fbff 0%,#eef7ff 48%,#f8fbff 100%)"}} />
    <div style={{position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(37,99,235,.065) 1px,transparent 1px),linear-gradient(90deg,rgba(37,99,235,.055) 1px,transparent 1px)", backgroundSize: "54px 54px", transform: `translateY(${-frame * 0.06}px)`, opacity: 0.7}} />
    <div style={{position: "absolute", left: 80, right: 80, top: 215, height: 1090, borderRadius: 70, background: "radial-gradient(circle at 50% 12%, rgba(56,189,248,.25), transparent 42%), radial-gradient(circle at 50% 82%, rgba(37,99,235,.12), transparent 48%)", filter: "blur(20px)"}} />
  </div>
);

const SafeGuides = () => (
  <>
    <div style={{position: "absolute", left: 0, right: 0, top: 0, height: 211, background: "linear-gradient(180deg,rgba(248,251,255,.92),rgba(248,251,255,.2))"}} />
    <div style={{position: "absolute", left: 0, right: 0, bottom: 0, height: 326, background: "linear-gradient(0deg,rgba(248,251,255,.94),rgba(248,251,255,.16))"}} />
  </>
);

const NarrationTicks = ({frame}: {frame: number}) => (
  <div style={{position: "absolute", left: 64, right: 64, top: 222, display: "flex", justifyContent: "space-between", opacity: 0.72}}>
    {Array.from({length: 8}).map((_, index) => <span key={index} style={{width: index * sceneLength < frame ? 88 : 34, height: 5, borderRadius: 99, background: index * sceneLength < frame ? "#2563eb" : "rgba(37,99,235,.18)"}} />)}
  </div>
);

const Logo = () => (
  <div style={{display: "flex", alignItems: "center", gap: 12, marginBottom: 24}}>
    <div style={{width: 42, height: 42, borderRadius: 14, background: "linear-gradient(135deg,#2563eb,#38bdf8)", display: "grid", placeItems: "center", color: "white"}}><Sparkles size={22} /></div>
    <div><strong style={{fontSize: 20}}>八爪鱼 Agent</strong><div style={{fontSize: 12, color: "#64748b", marginTop: 3}}>电商利润智能体</div></div>
  </div>
);

const navDot = (index: number): CSSProperties => ({
  width: 8,
  height: 8,
  borderRadius: 99,
  background: index === 0 ? "#2563eb" : "#bfdbfe",
});

const statusPill = (risk?: boolean): CSSProperties => ({
  justifySelf: "start",
  padding: "6px 10px",
  borderRadius: 999,
  fontSize: 14,
  fontWeight: 850,
  color: risk ? "#dc2626" : "#059669",
  background: risk ? "#fee2e2" : "#dcfce7",
});

const Vignette = () => <div style={{position: "absolute", inset: 0, pointerEvents: "none", background: "radial-gradient(circle at 50% 44%, transparent 0%, transparent 60%, rgba(37,99,235,.08) 100%)"}} />;

const stage: CSSProperties = {
  background: "#f8fbff",
  overflow: "hidden",
  fontFamily: '"OPPO Sans", "Microsoft YaHei UI", "Microsoft YaHei", system-ui, sans-serif',
  color: "#0f172a",
  fontVariantNumeric: "tabular-nums",
};

const browserSlot: CSSProperties = {position: "absolute", left: 40, right: 40, top: 250, height: 1056};
const browserWrap: CSSProperties = {height: "100%", borderRadius: 34, overflow: "hidden", background: "#f7fbff", border: "1px solid rgba(147,197,253,.52)", boxShadow: "0 44px 130px -78px rgba(37,99,235,.8)"};
const chrome: CSSProperties = {height: 58, display: "grid", gridTemplateColumns: "88px 1fr 170px", alignItems: "center", padding: "0 18px", background: "rgba(255,255,255,.9)", borderBottom: "1px solid rgba(147,197,253,.32)"};
const dot: CSSProperties = {width: 12, height: 12, borderRadius: 99};
const address: CSSProperties = {height: 32, borderRadius: 999, background: "#eef6ff", color: "#64748b", display: "flex", alignItems: "center", paddingLeft: 22, fontSize: 15, fontWeight: 760};
const chromeBadge: CSSProperties = {justifySelf: "end", color: "#2563eb", fontSize: 13, fontWeight: 900};
const viewport: CSSProperties = {position: "relative", height: "calc(100% - 58px)", overflow: "hidden", background: "#eef6ff"};
const dash: CSSProperties = {position: "relative", width: 1480, height: 1120, display: "grid", gridTemplateColumns: "210px 1fr", background: "linear-gradient(135deg,#eff7ff,#f8fbff)"};
const leftNav: CSSProperties = {padding: "28px 18px", background: "rgba(255,255,255,.74)", borderRight: "1px solid rgba(147,197,253,.3)"};
const navItem: CSSProperties = {height: 42, borderRadius: 13, display: "flex", alignItems: "center", gap: 11, padding: "0 12px", fontSize: 16, fontWeight: 850, marginBottom: 6};
const main: CSSProperties = {padding: 28};
const dashHeader: CSSProperties = {height: 82, display: "flex", justifyContent: "space-between", alignItems: "flex-start"};
const eyebrow: CSSProperties = {fontSize: 15, color: "#2563eb", fontWeight: 900};
const title: CSSProperties = {margin: "6px 0 0", fontSize: 34, lineHeight: 1, fontWeight: 960, color: "#0f172a"};
const headerTools: CSSProperties = {display: "flex", gap: 12, alignItems: "center"};
const searchBox: CSSProperties = {width: 300, height: 42, borderRadius: 16, background: "rgba(255,255,255,.9)", border: "1px solid rgba(147,197,253,.28)", display: "flex", alignItems: "center", gap: 10, padding: "0 14px", color: "#64748b", fontSize: 15};
const syncPill: CSSProperties = {height: 42, padding: "0 16px", borderRadius: 16, background: "#dcfce7", color: "#059669", display: "flex", alignItems: "center", fontWeight: 900};
const kpiGrid: CSSProperties = {display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14};
const kpiCard: CSSProperties = {height: 122, borderRadius: 20, padding: 18, background: "rgba(255,255,255,.9)", border: "1px solid rgba(147,197,253,.25)", boxShadow: "0 18px 46px -38px rgba(37,99,235,.55)"};
const twoCol: CSSProperties = {marginTop: 18, display: "grid", gridTemplateColumns: "1.45fr .85fr", gap: 18};
const lowerGrid: CSSProperties = {marginTop: 18, display: "grid", gridTemplateColumns: "1.05fr .72fr .72fr", gap: 18};
const panel: CSSProperties = {position: "relative", padding: 22, borderRadius: 24, background: "rgba(255,255,255,.9)", border: "1px solid rgba(147,197,253,.25)", boxShadow: "0 22px 64px -50px rgba(37,99,235,.56)"};
const panelTitle: CSSProperties = {display: "flex", alignItems: "center", gap: 10, marginBottom: 17, color: "#2563eb"};
const platformCard: CSSProperties = {height: 112, borderRadius: 18, padding: 15, background: "#f8fbff", border: "1px solid rgba(147,197,253,.25)", boxShadow: "0 10px 28px -24px rgba(37,99,235,.45)"};
const platformIcon: CSSProperties = {width: 34, height: 34, borderRadius: 12, display: "grid", placeItems: "center", color: "white", fontWeight: 950, marginBottom: 8};
const formulaLine: CSSProperties = {height: 48, borderRadius: 14, padding: "0 14px", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#f8fbff", border: "1px solid rgba(147,197,253,.25)", fontSize: 18};
const waterfall: CSSProperties = {position: "relative", height: 84, borderRadius: 18, background: "#eef6ff", border: "1px solid rgba(147,197,253,.25)", overflow: "hidden", padding: 18};
const profitBar: CSSProperties = {height: 26, borderRadius: 999, background: "linear-gradient(90deg,#2563eb,#38bdf8)", boxShadow: "0 0 24px rgba(56,189,248,.42)", transition: "width .3s"};
const deductTag: CSSProperties = {position: "absolute", bottom: 12, padding: "5px 8px", borderRadius: 999, border: "1px solid", background: "white", fontSize: 13, fontWeight: 900};
const tableHeader: CSSProperties = {display: "grid", gridTemplateColumns: "1.5fr .7fr .9fr .8fr .55fr", gap: 10, padding: "10px 14px", color: "#64748b", fontSize: 15, fontWeight: 900};
const tableRow: CSSProperties = {height: 58, display: "grid", gridTemplateColumns: "1.5fr .7fr .9fr .8fr .55fr", gap: 10, alignItems: "center", marginBottom: 8, padding: "0 14px", borderRadius: 16, border: "1px solid rgba(147,197,253,.22)", fontSize: 16};
const rankPill: CSSProperties = {justifySelf: "start", padding: "6px 9px", borderRadius: 999, background: "#dbeafe", color: "#2563eb", fontWeight: 900, fontSize: 14};
const refundCell: CSSProperties = {fontSize: 20, fontWeight: 950};
const profitCell: CSSProperties = {fontSize: 19, fontWeight: 950};
const financeMetrics: CSSProperties = {display: "grid", gridTemplateColumns: "1fr", gap: 9};
const miniMetric: CSSProperties = {height: 54, borderRadius: 16, padding: "8px 12px", background: "#f8fbff", border: "1px solid rgba(147,197,253,.22)", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 14, fontWeight: 850};
const rankWrap: CSSProperties = {marginTop: 14, display: "grid", gridTemplateColumns: "1fr 42px 1fr", gap: 10};
const ranking: CSSProperties = {minHeight: 186};
const rankRow: CSSProperties = {height: 38, borderRadius: 12, border: "1px solid rgba(147,197,253,.18)", display: "grid", gridTemplateColumns: "28px 1fr", alignItems: "center", gap: 6, padding: "0 8px", marginBottom: 7, fontSize: 12.5, fontWeight: 820, transition: "transform .3s"};
const rankDivider: CSSProperties = {alignSelf: "center", justifySelf: "center", writingMode: "vertical-rl", color: "#2563eb", fontWeight: 950};
const decisionCard: CSSProperties = {position: "absolute", left: 24, right: 24, bottom: 22, height: 42, borderRadius: 14, background: "#2563eb", color: "white", display: "grid", placeItems: "center", fontSize: 17, fontWeight: 950};
const chatArea: CSSProperties = {height: 330, borderRadius: 18, background: "#f8fbff", border: "1px solid rgba(147,197,253,.22)", padding: 14, overflow: "hidden"};
const botLine: CSSProperties = {display: "flex", alignItems: "center", gap: 8, color: "#2563eb", fontSize: 14, fontWeight: 900};
const questionBubble: CSSProperties = {marginTop: 14, marginLeft: "auto", width: 220, minHeight: 48, borderRadius: "16px 16px 4px 16px", background: "linear-gradient(135deg,#2563eb,#38bdf8)", color: "white", padding: 12, fontSize: 15, fontWeight: 850};
const answerCard: CSSProperties = {marginTop: 14, borderRadius: 18, background: "white", border: "1px solid rgba(147,197,253,.25)", padding: 14, boxShadow: "0 18px 44px -36px rgba(37,99,235,.6)"};
const answerGrid: CSSProperties = {display: "grid", gap: 7, marginTop: 10};
const tinyChart: CSSProperties = {height: 46, display: "flex", alignItems: "end", gap: 8, marginTop: 12};
const inputMock: CSSProperties = {position: "absolute", left: 22, right: 22, bottom: 18, height: 48, borderRadius: 17, background: "white", border: "1px solid rgba(37,99,235,.28)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 12px 0 16px", color: "#64748b", fontSize: 14, fontWeight: 800};
const dimMask: CSSProperties = {position: "absolute", inset: 0, background: "rgba(15,23,42,.5)", pointerEvents: "none", zIndex: 8};
const focusRing: CSSProperties = {position: "absolute", zIndex: 12, border: "3px solid rgba(37,99,235,.95)", borderRadius: 20, boxShadow: "0 0 0 9999px rgba(248,251,255,.05), 0 0 34px rgba(56,189,248,.85), inset 0 0 24px rgba(56,189,248,.18)", pointerEvents: "none"};
const redConclusion: CSSProperties = {position: "absolute", zIndex: 15, left: 620, top: 630, padding: "16px 22px", borderRadius: 18, background: "#dc2626", color: "white", fontSize: 25, fontWeight: 960, boxShadow: "0 22px 54px rgba(220,38,38,.28)"};
const clickPulse: CSSProperties = {position: "absolute", left: -18, top: -18, width: 58, height: 58, borderRadius: 99, border: "3px solid rgba(37,99,235,.55)", animation: "none", background: "rgba(37,99,235,.12)"};
const subtitleBand: CSSProperties = {position: "absolute", left: 86, right: 86, top: 1368, height: 104, borderRadius: 34, background: "rgba(255,255,255,.72)", border: "1px solid rgba(255,255,255,.86)", boxShadow: "0 24px 78px -52px rgba(37,99,235,.72)", backdropFilter: "blur(18px)", display: "grid", placeItems: "center"};
const subtitleText: CSSProperties = {fontSize: 50, lineHeight: 1, color: "#0f172a", fontWeight: 950, letterSpacing: 0, whiteSpace: "nowrap"};
const averageStrike: CSSProperties = {position: "absolute", zIndex: 14, left: 270, top: 105, padding: "12px 18px", borderRadius: 16, background: "rgba(255,255,255,.92)", color: "#94a3b8", fontSize: 22, fontWeight: 900, border: "1px solid rgba(148,163,184,.35)"};

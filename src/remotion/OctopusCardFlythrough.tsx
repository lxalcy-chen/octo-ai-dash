import {
  Activity,
  BarChart3,
  Bot,
  BrainCircuit,
  CheckCircle2,
  DollarSign,
  LineChart,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import { CSSProperties } from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

type FloatingCard = {
  title: string;
  metric: string;
  detail: string;
  accent: string;
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  size: "large" | "medium" | "small";
  icon: typeof DollarSign;
};

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const easeInOut = Easing.bezier(0.45, 0, 0.55, 1);
const flyEase = Easing.bezier(0.1, 0.78, 0.08, 1);

const cards: FloatingCard[] = [
  {
    title: "GMV",
    metric: "7,740.00",
    detail: "+14.8% growth",
    accent: "#3b82f6",
    x: -520,
    y: -250,
    z: 0,
    rx: -8,
    ry: 16,
    size: "large",
    icon: DollarSign,
  },
  {
    title: "Net Sales",
    metric: "7,275.60",
    detail: "AI revenue signal",
    accent: "#06b6d4",
    x: -115,
    y: -260,
    z: -90,
    rx: 8,
    ry: -12,
    size: "large",
    icon: LineChart,
  },
  {
    title: "Orders",
    metric: "128,500",
    detail: "real-time demand",
    accent: "#6366f1",
    x: 315,
    y: -245,
    z: -30,
    rx: -5,
    ry: 10,
    size: "large",
    icon: PackageCheck,
  },
  {
    title: "Customer Value",
    metric: "60.23",
    detail: "steady basket size",
    accent: "#14b8a6",
    x: 670,
    y: -138,
    z: -180,
    rx: 10,
    ry: -20,
    size: "medium",
    icon: Users,
  },
  {
    title: "Cost Structure",
    metric: "31.0%",
    detail: "five channel split",
    accent: "#2563eb",
    x: -640,
    y: 78,
    z: -260,
    rx: 11,
    ry: 22,
    size: "medium",
    icon: BarChart3,
  },
  {
    title: "Refund Risk",
    metric: "6.0%",
    detail: "guardrail stable",
    accent: "#0ea5e9",
    x: -250,
    y: 110,
    z: -420,
    rx: -7,
    ry: -22,
    size: "small",
    icon: ShieldCheck,
  },
  {
    title: "Gross Profit",
    metric: "2,910.24",
    detail: "margin engine",
    accent: "#22c55e",
    x: 175,
    y: 116,
    z: -360,
    rx: 12,
    ry: 18,
    size: "medium",
    icon: TrendingUp,
  },
  {
    title: "AI Goals",
    metric: "72%",
    detail: "monthly target",
    accent: "#f59e0b",
    x: 560,
    y: 115,
    z: -610,
    rx: -13,
    ry: -18,
    size: "small",
    icon: CheckCircle2,
  },
  {
    title: "Autonomous Ops",
    metric: "24/7",
    detail: "workflow online",
    accent: "#8b5cf6",
    x: -460,
    y: 360,
    z: -730,
    rx: 14,
    ry: 26,
    size: "small",
    icon: Bot,
  },
  {
    title: "Decision Brain",
    metric: "AI",
    detail: "strategy insight",
    accent: "#3b82f6",
    x: -40,
    y: 380,
    z: -890,
    rx: -12,
    ry: -10,
    size: "medium",
    icon: BrainCircuit,
  },
  {
    title: "Live Monitor",
    metric: "5s",
    detail: "refresh rhythm",
    accent: "#38bdf8",
    x: 385,
    y: 350,
    z: -760,
    rx: 9,
    ry: 20,
    size: "small",
    icon: Activity,
  },
  {
    title: "Prediction",
    metric: "+268%",
    detail: "momentum surge",
    accent: "#0f766e",
    x: 755,
    y: 315,
    z: -980,
    rx: -9,
    ry: -28,
    size: "small",
    icon: Zap,
  },
];

const timed = (frame: number, start: number, end: number, easing = easeOut) =>
  interpolate(frame, [start, end], [0, 1], { ...clamp, easing });

const cardDimensions = {
  large: { width: 345, height: 178 },
  medium: { width: 318, height: 158 },
  small: { width: 282, height: 140 },
};

export type OctopusCardFlythroughProps = {
  title: string;
};

export const OctopusCardFlythrough = ({ title }: OctopusCardFlythroughProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const detach = timed(frame, 18, 92, flyEase);
  const flight = timed(frame, 102, 218, Easing.bezier(0.12, 0.86, 0.12, 1));
  const logoReveal = timed(frame, 198, 268, easeOut);
  const finalSettle = timed(frame, 240, 300, easeInOut);
  const sceneZ = interpolate(flight, [0, 1], [0, 1120]);
  const sceneY = interpolate(flight, [0, 1], [0, -80]);
  const sceneRotateY = interpolate(flight, [0, 1], [0, -10]);
  const backplateScale = 1.08 + flight * 0.16 + logoReveal * 0.08;
  const vignetteOpacity = interpolate(frame, [0, 120, 210, 300], [0.12, 0.16, 0.28, 0.2], clamp);
  const logoScale = interpolate(logoReveal, [0, 1], [0.52, 1], clamp) + finalSettle * 0.05;
  const logoGlow = interpolate(logoReveal, [0, 1], [0, 1], clamp);

  return (
    <AbsoluteFill className="overflow-hidden bg-background cinematic-remotion">
      <div style={{ ...styles.backplate, transform: `scale(${backplateScale}) translate3d(${Math.sin(frame / 46) * 20}px, ${Math.cos(frame / 52) * 16}px, 0)` }} />
      <GridField frame={frame} opacity={0.35 + flight * 0.3} />
      <DataRain frame={frame} />

      <div
        style={{
          ...styles.dashboardShell,
          opacity: interpolate(frame, [0, 18, 118, 176], [0, 1, 0.8, 0], clamp),
          transform: `translate3d(0, ${interpolate(detach, [0, 1], [26, 0])}px, 0) scale(${0.91 + detach * 0.04})`,
          filter: `blur(${flight * 6}px) saturate(${1 + flight * 0.25})`,
        }}
      >
        <TopChrome />
        <div style={styles.appBody}>
          <SideChrome />
          <div style={styles.dashboardSurface}>
            <div style={styles.toolbar}>
              <span style={styles.toolbarPill}>AI Global Dashboard</span>
              <span style={styles.toolbarGhost}>2026/05/01 - 2026/05/09</span>
            </div>
          </div>
        </div>
      </div>

      <div style={styles.perspectiveStage}>
        <div
          style={{
            ...styles.scene,
            transform: `translate3d(0, ${sceneY}px, ${sceneZ}px) rotateX(${flight * 3}deg) rotateY(${sceneRotateY}deg)`,
          }}
        >
          {cards.map((card, index) => (
            <MetricCard key={card.title} card={card} index={index} frame={frame} fps={fps} detach={detach} flight={flight} />
          ))}
        </div>
      </div>

      <LogoFinale title={title} frame={frame} opacity={logoReveal} scale={logoScale} glow={logoGlow} />
      <LightTunnel frame={frame} progress={flight} />

      <div style={{ ...styles.titleChip, opacity: interpolate(frame, [0, 24, 186, 232], [0, 1, 1, 0], clamp) }}>
        {title}
      </div>
      <div style={{ ...styles.vignette, opacity: vignetteOpacity }} />
    </AbsoluteFill>
  );
};

const TopChrome = () => (
  <div style={styles.topChrome}>
    <div style={styles.logoMark}>
      <Img src={staticFile("octopus-agent-logo.jpg")} style={styles.logoMini} />
    </div>
    <div style={styles.navCluster}>
      <span>AI Digital Employee</span>
      <strong>AI Business Brain</strong>
      <span>Model Market</span>
    </div>
    <div style={styles.userPill}>Ops Director</div>
  </div>
);

const SideChrome = () => {
  const nav = ["AI Dashboard", "Finance Center", "Store Ops", "Traffic", "Orders", "Inventory", "Market Insight"];
  return (
    <div style={styles.sideChrome}>
      {nav.map((item, index) => (
        <div key={item} style={{ ...styles.sideItem, ...(index === 0 ? styles.sideItemActive : null) }}>
          <span style={styles.sideDot} />
          {item}
        </div>
      ))}
    </div>
  );
};

const MetricCard = ({
  card,
  index,
  frame,
  fps,
  detach,
  flight,
}: {
  card: FloatingCard;
  index: number;
  frame: number;
  fps: number;
  detach: number;
  flight: number;
}) => {
  const Icon = card.icon;
  const dim = cardDimensions[card.size];
  const row = Math.floor(index / 4);
  const col = index % 4;
  const gridX = -585 + col * 390;
  const gridY = -230 + row * 230;
  const float = Math.sin(frame / (18 + (index % 4) * 3) + index * 0.9) * (12 + (index % 3) * 4);
  const sideDrift = Math.cos(frame / (24 + (index % 5) * 2) + index) * 8;
  const zBoost = Math.sin(frame / 31 + index * 1.4) * 22;
  const reveal = timed(frame, 8 + index * 4, 58 + index * 4, flyEase);
  const passFade = interpolate(card.z + flight * 1120, [-980, 180, 460, 960], [0.74, 0.86, 1, 0.24], clamp);
  const lateExit = interpolate(frame, [210, 275], [1, 0.16], clamp);
  const opacity = reveal * passFade * lateExit;
  const scale = 0.88 + reveal * 0.12 + detach * 0.06 + Math.sin(frame / 42 + index) * 0.015;
  const x = interpolate(detach, [0, 1], [gridX, card.x]) + sideDrift;
  const y = interpolate(detach, [0, 1], [gridY, card.y]) + float;
  const z = interpolate(detach, [0, 1], [-index * 18, card.z]) + zBoost;
  const rx = interpolate(detach, [0, 1], [0, card.rx]) + Math.sin(frame / 42 + index) * 2.8;
  const ry = interpolate(detach, [0, 1], [0, card.ry]) + Math.cos(frame / 38 + index) * 3.2;
  const shadowLift = 0.2 + detach * 0.5 + Math.max(0, passFade - 0.35) * 0.5;

  return (
    <div
      style={{
        ...styles.card,
        width: dim.width,
        height: dim.height,
        opacity,
        transform: `translate3d(${x}px, ${y}px, ${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${Math.sin(frame / 60 + index) * 1.5}deg) scale(${scale})`,
        boxShadow: `0 ${30 + shadowLift * 28}px ${88 + shadowLift * 82}px -54px rgba(37, 99, 235, ${0.42 + shadowLift * 0.28}), 0 0 ${34 + shadowLift * 52}px ${hexToRgba(card.accent, 0.22 + shadowLift * 0.14)}, inset 0 1px 0 rgba(255,255,255,0.92)`,
      }}
    >
      <div style={{ ...styles.cardAura, background: `radial-gradient(circle, ${hexToRgba(card.accent, 0.34)}, transparent 62%)` }} />
      <div style={styles.cardTop}>
        <div style={{ ...styles.iconBox, background: `linear-gradient(135deg, ${card.accent}, #67e8f9)` }}>
          <Icon size={22} color="white" strokeWidth={2.4} />
        </div>
        <span style={{ ...styles.aiBadge, color: card.accent, borderColor: hexToRgba(card.accent, 0.28), background: hexToRgba(card.accent, 0.08) }}>
          <Sparkles size={13} />
          AI
        </span>
      </div>
      <div style={styles.cardTitle}>{card.title}</div>
      <div style={{ ...styles.cardMetric, color: card.accent }}>{card.metric}</div>
      <div style={styles.cardDetail}>
        <TrendingUp size={14} color="#16a34a" />
        {card.detail}
      </div>
      <div style={styles.cardBars}>
        {[0, 1, 2, 3, 4].map((bar) => (
          <span
            key={bar}
            style={{
              height: 18 + ((bar + index) % 4) * 11,
              background: `linear-gradient(180deg, ${hexToRgba(card.accent, 0.85)}, ${hexToRgba(card.accent, 0.22)})`,
              transform: `scaleY(${interpolate(frame, [20 + bar * 5, 86 + bar * 6], [0.25, 1], clamp)})`,
            }}
          />
        ))}
      </div>
      <div
        style={{
          ...styles.cardSweep,
          transform: `translateX(${((frame * (3 + index * 0.12)) % 520) - 220}px) rotate(18deg)`,
          opacity: 0.22 + detach * 0.25,
        }}
      />
      <div
        style={{
          ...styles.depthEdge,
          background: `linear-gradient(90deg, transparent, ${hexToRgba(card.accent, 0.22)})`,
        }}
      />
    </div>
  );
};

const LogoFinale = ({
  title,
  frame,
  opacity,
  scale,
  glow,
}: {
  title: string;
  frame: number;
  opacity: number;
  scale: number;
  glow: number;
}) => {
  const ring = interpolate(frame, [200, 292], [0, 1], clamp);
  const textRise = interpolate(frame, [226, 268], [24, 0], { ...clamp, easing: easeOut });

  return (
    <div style={{ ...styles.logoFinale, opacity }}>
      <div
        style={{
          ...styles.logoRings,
          transform: `translate(-50%, -50%) rotate(${frame * 0.18}deg) scale(${0.82 + ring * 0.18})`,
          opacity: ring,
        }}
      />
      <div
        style={{
          ...styles.logoHalo,
          opacity: glow,
          transform: `translate(-50%, -50%) scale(${0.8 + glow * 0.55 + Math.sin(frame / 28) * 0.025})`,
        }}
      />
      <div
        style={{
          ...styles.logoCore,
          transform: `translate(-50%, -50%) scale(${scale}) rotateX(${(1 - opacity) * 24}deg)`,
          boxShadow: `0 0 ${36 + glow * 90}px rgba(56, 189, 248, ${0.22 + glow * 0.34}), 0 ${30 + glow * 40}px ${90 + glow * 110}px -52px rgba(37, 99, 235, 0.86)`,
        }}
      >
        <Img src={staticFile("octopus-agent-logo.jpg")} style={styles.logoImage} />
      </div>
      <div style={{ ...styles.logoTitle, opacity: interpolate(frame, [230, 270], [0, 1], clamp), transform: `translate(-50%, ${textRise}px)` }}>
        <strong style={styles.logoTitleSub}>电商AI合伙人</strong>
      </div>
    </div>
  );
};

const GridField = ({ frame, opacity }: { frame: number; opacity: number }) => (
  <div
    style={{
      ...styles.gridField,
      opacity,
      transform: `translate3d(${-(frame % 72)}px, ${-(frame % 72)}px, 0)`,
    }}
  />
);

const DataRain = ({ frame }: { frame: number }) => (
  <div style={styles.dataRain}>
    {Array.from({ length: 34 }).map((_, index) => {
      const x = 60 + (index % 9) * 220 + Math.sin(index * 3.7) * 26;
      const y = ((frame * (1.5 + (index % 4) * 0.28) + index * 83) % 1230) - 120;
      return (
        <span
          key={index}
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: 3,
            height: 42,
            borderRadius: 999,
            background: "linear-gradient(180deg, transparent, rgba(125,211,252,0.86), transparent)",
            boxShadow: "0 0 18px rgba(56,189,248,0.42)",
            opacity: 0.09 + (index % 5) * 0.035,
            transform: `scale(${0.72 + (index % 4) * 0.12})`,
          }}
        />
      );
    })}
  </div>
);

const LightTunnel = ({ frame, progress }: { frame: number; progress: number }) => {
  const opacity = interpolate(progress, [0, 0.2, 0.85, 1], [0, 0.55, 0.72, 0.16], clamp);
  const draw = interpolate(progress, [0, 1], [0, 1], clamp);

  return (
    <svg style={{ ...styles.lightTunnel, opacity }} viewBox="0 0 1920 1080" preserveAspectRatio="none">
      <defs>
        <linearGradient id="tunnelLine" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="rgba(59,130,246,0)" />
          <stop offset="52%" stopColor="rgba(125,211,252,0.86)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </linearGradient>
        <filter id="tunnelGlow">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {[0, 1, 2, 3, 4].map((line) => {
        const y = 200 + line * 146 + Math.sin(frame / 22 + line) * 26;
        return (
          <path
            key={line}
            d={`M -120 ${y + 180} C 340 ${y - 120}, 640 ${y + 160}, 970 ${540 + Math.sin(line) * 55} S 1450 ${y - 190}, 2050 ${y - 40}`}
            fill="none"
            stroke="url(#tunnelLine)"
            strokeWidth={2.5 + line * 0.8 + progress * 5}
            strokeLinecap="round"
            strokeDasharray="2100"
            strokeDashoffset={2100 - draw * 2100 + line * 190}
            filter="url(#tunnelGlow)"
          />
        );
      })}
    </svg>
  );
};

const hexToRgba = (hex: string, alpha: number) => {
  const clean = hex.replace("#", "");
  const value = Number.parseInt(clean, 16);
  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const styles: Record<string, CSSProperties> = {
  backplate: {
    position: "absolute",
    inset: "-12%",
    background:
      "radial-gradient(circle at 32% 18%, rgba(59,130,246,0.28), transparent 30%), radial-gradient(circle at 74% 68%, rgba(34,211,238,0.22), transparent 35%), linear-gradient(135deg, hsl(212 100% 99%), hsl(207 100% 96%) 50%, hsl(216 100% 98%))",
    willChange: "transform",
  },
  gridField: {
    position: "absolute",
    inset: "-10%",
    backgroundImage:
      "linear-gradient(rgba(59,130,246,0.085) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.07) 1px, transparent 1px)",
    backgroundSize: "72px 72px",
    maskImage: "radial-gradient(circle at 50% 48%, black 0%, transparent 72%)",
    pointerEvents: "none",
  },
  dataRain: {
    position: "absolute",
    inset: 0,
    overflow: "hidden",
    pointerEvents: "none",
    mixBlendMode: "screen",
  },
  dashboardShell: {
    position: "absolute",
    inset: 0,
    display: "flex",
    flexDirection: "column",
    transformOrigin: "50% 24%",
    willChange: "transform, opacity, filter",
  },
  topChrome: {
    height: 72,
    margin: "26px 38px 0",
    borderRadius: 24,
    border: "1px solid rgba(148,163,184,0.32)",
    background: "rgba(255,255,255,0.78)",
    backdropFilter: "blur(20px)",
    boxShadow: "0 18px 70px -56px rgba(37,99,235,0.58)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 22px",
  },
  logoMark: {
    width: 50,
    height: 50,
    borderRadius: 16,
    overflow: "hidden",
    boxShadow: "0 18px 46px -28px rgba(37,99,235,0.75)",
  },
  logoMini: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  navCluster: {
    display: "flex",
    alignItems: "center",
    gap: 38,
    fontSize: 15,
    fontWeight: 760,
    color: "rgba(71,85,105,0.78)",
  },
  userPill: {
    borderRadius: 999,
    padding: "10px 15px",
    border: "1px solid rgba(59,130,246,0.18)",
    background: "rgba(59,130,246,0.08)",
    color: "#2563eb",
    fontSize: 13,
    fontWeight: 820,
  },
  appBody: {
    display: "flex",
    flex: 1,
    padding: "22px 38px 34px",
    gap: 24,
  },
  sideChrome: {
    width: 238,
    borderRadius: 28,
    border: "1px solid rgba(148,163,184,0.28)",
    background: "rgba(255,255,255,0.72)",
    backdropFilter: "blur(20px)",
    padding: 14,
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  sideItem: {
    height: 42,
    borderRadius: 14,
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "0 13px",
    color: "rgba(51,65,85,0.74)",
    fontSize: 13,
    fontWeight: 720,
  },
  sideItemActive: {
    background: "linear-gradient(135deg, #3b82f6, #38bdf8)",
    color: "white",
    boxShadow: "0 16px 44px -24px rgba(37,99,235,0.85)",
  },
  sideDot: {
    width: 7,
    height: 7,
    borderRadius: 999,
    background: "currentColor",
    opacity: 0.72,
  },
  dashboardSurface: {
    flex: 1,
    borderRadius: 32,
    border: "1px solid rgba(148,163,184,0.26)",
    background: "rgba(255,255,255,0.48)",
    backdropFilter: "blur(18px)",
    boxShadow: "0 30px 110px -78px rgba(37,99,235,0.62)",
    padding: 24,
  },
  toolbar: {
    display: "flex",
    alignItems: "center",
    gap: 14,
  },
  toolbarPill: {
    padding: "10px 14px",
    borderRadius: 14,
    color: "#2563eb",
    background: "rgba(59,130,246,0.1)",
    border: "1px solid rgba(59,130,246,0.2)",
    fontSize: 13,
    fontWeight: 860,
  },
  toolbarGhost: {
    padding: "10px 14px",
    borderRadius: 14,
    background: "rgba(241,245,249,0.75)",
    color: "rgba(71,85,105,0.76)",
    fontSize: 13,
    fontWeight: 720,
  },
  perspectiveStage: {
    position: "absolute",
    inset: 0,
    perspective: "1050px",
    perspectiveOrigin: "50% 50%",
    pointerEvents: "none",
  },
  scene: {
    position: "absolute",
    left: "50%",
    top: "50%",
    width: 1,
    height: 1,
    transformStyle: "preserve-3d",
    willChange: "transform",
  },
  card: {
    position: "absolute",
    left: 0,
    top: 0,
    transformStyle: "preserve-3d",
    transformOrigin: "50% 50%",
    borderRadius: 28,
    border: "1px solid rgba(59,130,246,0.22)",
    background:
      "linear-gradient(135deg, rgba(255,255,255,0.9), rgba(239,248,255,0.72)), radial-gradient(circle at 82% 10%, rgba(56,189,248,0.24), transparent 34%)",
    backdropFilter: "blur(24px)",
    padding: 22,
    overflow: "hidden",
    willChange: "transform, opacity",
  },
  cardAura: {
    position: "absolute",
    right: -50,
    top: -56,
    width: 168,
    height: 168,
    borderRadius: 999,
    filter: "blur(18px)",
    opacity: 0.75,
  },
  cardTop: {
    position: "relative",
    zIndex: 2,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 16,
    display: "grid",
    placeItems: "center",
    boxShadow: "0 18px 48px -24px rgba(37,99,235,0.92)",
  },
  aiBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: 5,
    padding: "7px 10px",
    borderRadius: 999,
    border: "1px solid",
    fontSize: 11,
    fontWeight: 900,
  },
  cardTitle: {
    position: "relative",
    zIndex: 2,
    marginTop: 18,
    color: "rgba(51,65,85,0.72)",
    fontSize: 15,
    fontWeight: 820,
  },
  cardMetric: {
    position: "relative",
    zIndex: 2,
    marginTop: 7,
    fontSize: 42,
    lineHeight: 1,
    fontWeight: 950,
    letterSpacing: 0,
    textShadow: "0 14px 32px rgba(59,130,246,0.14)",
  },
  cardDetail: {
    position: "relative",
    zIndex: 2,
    marginTop: 11,
    display: "flex",
    alignItems: "center",
    gap: 7,
    color: "rgba(71,85,105,0.78)",
    fontSize: 13,
    fontWeight: 760,
  },
  cardBars: {
    position: "absolute",
    right: 20,
    bottom: 18,
    display: "flex",
    alignItems: "end",
    gap: 6,
    height: 62,
    opacity: 0.62,
  },
  cardSweep: {
    position: "absolute",
    top: -80,
    width: 90,
    height: 340,
    background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.62), transparent)",
    mixBlendMode: "screen",
  },
  depthEdge: {
    position: "absolute",
    right: -16,
    top: 18,
    bottom: 18,
    width: 18,
    transform: "translateZ(-22px) rotateY(80deg)",
    transformOrigin: "left center",
    borderRadius: "0 18px 18px 0",
  },
  lightTunnel: {
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
    mixBlendMode: "screen",
  },
  logoFinale: {
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
    perspective: "1000px",
  },
  logoHalo: {
    position: "absolute",
    left: "50%",
    top: "42%",
    width: 1280,
    height: 940,
    borderRadius: 999,
    background:
      "radial-gradient(circle, rgba(255,255,255,0.72) 0%, rgba(125,211,252,0.36) 18%, rgba(59,130,246,0.28) 42%, transparent 68%)",
    filter: "blur(28px)",
    mixBlendMode: "screen",
  },
  logoRings: {
    position: "absolute",
    left: "50%",
    top: "42%",
    width: 1200,
    height: 900,
    borderRadius: 999,
    border: "1px solid rgba(125,211,252,0.34)",
    boxShadow: "0 0 92px rgba(56,189,248,0.18), inset 0 0 82px rgba(59,130,246,0.12)",
  },
  logoCore: {
    position: "absolute",
    left: "50%",
    top: "42%",
    width: 1120,
    height: 760,
    borderRadius: 92,
    overflow: "hidden",
    border: "1px solid rgba(59,130,246,0.28)",
    background: "rgba(255,255,255,0.82)",
    transformStyle: "preserve-3d",
    willChange: "transform",
  },
  logoImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    objectPosition: "50% 54%",
    transform: "scale(1.06)",
  },
  logoTitle: {
    position: "absolute",
    left: "50%",
    top: 900,
    textAlign: "center",
    color: "#1d4ed8",
  },
  logoTitleSub: {
    display: "block",
    color: "rgba(37,99,235,0.72)",
    fontSize: 46,
    fontWeight: 900,
    letterSpacing: 0,
    textShadow: "0 18px 50px rgba(37,99,235,0.22), 0 0 22px rgba(56,189,248,0.28)",
  },
  titleChip: {
    position: "absolute",
    left: 46,
    bottom: 42,
    padding: "12px 16px",
    borderRadius: 999,
    border: "1px solid rgba(59,130,246,0.2)",
    background: "rgba(255,255,255,0.72)",
    backdropFilter: "blur(16px)",
    boxShadow: "0 20px 64px -46px rgba(37,99,235,0.7)",
    color: "#2563eb",
    fontSize: 13,
    fontWeight: 900,
    letterSpacing: 0,
  },
  vignette: {
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
    background:
      "radial-gradient(circle at 50% 47%, transparent 0%, transparent 45%, rgba(30,64,175,0.22) 100%), linear-gradient(180deg, rgba(30,64,175,0.04), transparent 36%, rgba(30,64,175,0.1))",
    mixBlendMode: "multiply",
  },
};

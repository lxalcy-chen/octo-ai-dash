import { motion } from "framer-motion";
import { Activity, BrainCircuit, DollarSign, Eye, LineChart, Sparkles, Target, TrendingUp, Zap } from "lucide-react";
import { MemoryRouter } from "react-router-dom";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Dashboard } from "@/components/octopus/Dashboard";
import { SideNav } from "@/components/octopus/SideNav";
import { TopBar } from "@/components/octopus/TopBar";

export type CinematicAiInsightProps = {
  title: string;
};

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const easeInOut = Easing.bezier(0.45, 0, 0.55, 1);
const insightEase = Easing.bezier(0.18, 0.94, 0.18, 1);

const p = (frame: number, start: number, end: number, easing = easeOut) =>
  interpolate(frame, [start, end], [0, 1], { ...clamp, easing });

const metricNodes = [
  { key: "CTR", label: "CTR", value: "+18.4%", icon: Target, x: 370, y: 300, scan: 76 },
  { key: "CVR", label: "转化率", value: "+9.7%", icon: Activity, x: 650, y: 520, scan: 88 },
  { key: "ROI", label: "ROI", value: "3.82", icon: LineChart, x: 930, y: 360, scan: 100 },
  { key: "GMV", label: "GMV", value: "+12.6%", icon: DollarSign, x: 1210, y: 555, scan: 112 },
  { key: "CREATIVE", label: "高CTR素材", value: "A-17", icon: Sparkles, x: 820, y: 185, scan: 94 },
  { key: "ANOMALY", label: "异常波动", value: "已校正", icon: Zap, x: 1320, y: 250, scan: 118 },
];

const insightLines = ["ROI提升的核心来源：", "高CTR素材表现增强，", "以及晚间转化率持续增长。"];

export const CinematicAiInsight = ({ title }: CinematicAiInsightProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const intro = p(frame, 0, 54, easeInOut);
  const stabilize = p(frame, 0, 60, easeInOut);
  const scan = p(frame, 58, 120, insightEase);
  const network = p(frame, 118, 182, insightEase);
  const converge = p(frame, 178, 240, insightEase);
  const reveal = p(frame, 232, 292, insightEase);
  const backplateX = Math.sin(frame / 62) * 16;
  const backplateY = Math.cos(frame / 72) * 12;

  const dashboardScale = 1.06 - stabilize * 0.11 + converge * 0.03;
  const dashboardX = -62 + stabilize * 34 - converge * 18;
  const dashboardY = -24 + stabilize * 30 + Math.sin(frame / 38) * 4;
  const dashboardBlur = 5.2 - intro * 2.4 + scan * 0.9 + reveal * 0.8;
  const dashboardDim = 0.7 + intro * 0.22 - reveal * 0.08;

  return (
    <AbsoluteFill className="bg-background overflow-hidden cinematic-remotion ai-insight-remotion">
      <div
        className="cinematic-backplate ai-insight-backplate"
        style={{
          transform: `translate3d(${backplateX}px, ${backplateY}px, 0) scale(${1.12 + reveal * 0.04})`,
        }}
      />

      <InsightDataSpace frame={frame} />

      <motion.div
        className="ai-insight-dashboard-source"
        style={{
          opacity: intro * (1 - converge * 0.38),
          transform: `translate3d(${dashboardX}px, ${dashboardY}px, 0) scale(${dashboardScale}) perspective(1600px) rotateX(${6 - converge * 2}deg)`,
          filter: `blur(${dashboardBlur}px) brightness(${dashboardDim}) saturate(${1 + network * 0.12})`,
        }}
      >
        <MemoryRouter initialEntries={["/ai-brain"]}>
          <div className="h-screen w-screen flex flex-col overflow-hidden remotion-final-logo-glow">
            <TopBar />
            <div className="flex flex-1 overflow-hidden">
              <SideNav />
              <main className="flex-1 overflow-y-auto scrollbar-thin">
                <Dashboard remotionFrame={frame} remotionFps={fps} motionEnabled={false} />
              </main>
            </div>
          </div>
        </MemoryRouter>
      </motion.div>

      <InsightMetricLayer frame={frame} />
      <AiScanLayer frame={frame} />
      <CausalNetwork frame={frame} />
      <InsightConvergence frame={frame} />
      <StrategicInsightPanel frame={frame} fps={fps} />

      <div
        className="cinematic-title-chip"
        style={{
          opacity: interpolate(frame, [0, 24, 238, 292], [0, 1, 1, 0], clamp),
          transform: `translateY(${interpolate(frame, [0, 24], [12, 0], clamp)}px)`,
        }}
      >
        {title}
      </div>
      <div
        className="cinematic-vignette"
        style={{
          opacity: interpolate(frame, [0, 76, 156, 246, 300], [0.16, 0.24, 0.32, 0.26, 0.16], clamp),
        }}
      />
    </AbsoluteFill>
  );
};

const InsightMetricLayer = ({ frame }: { frame: number }) => {
  const intro = p(frame, 16, 64, insightEase);
  const network = p(frame, 118, 182, insightEase);
  const converge = p(frame, 178, 240, insightEase);

  return (
    <div className="insight-metric-layer">
      {metricNodes.map((node, index) => {
        const lock = p(frame, node.scan - 10, node.scan + 14, insightEase);
        const pulse = Math.max(0, Math.sin((frame - node.scan) / 7)) * lock * (1 - converge);
        const targetX = 955 + Math.cos(index * 1.05) * 130;
        const targetY = 505 + Math.sin(index * 1.05) * 88;
        const x = node.x * (1 - converge) + targetX * converge;
        const y = node.y * (1 - converge) + targetY * converge;
        const scale = 0.82 + intro * 0.2 + lock * 0.08 + network * 0.08 - converge * 0.25;
        const Icon = node.icon;

        return (
          <div
            key={node.key}
            className="insight-metric-node"
            style={{
              opacity: intro * (1 - converge * 0.72),
              transform: `translate3d(${x}px, ${y}px, 0) scale(${scale})`,
              ["--node-glow" as string]: `${18 + lock * 38 + pulse * 20}px`,
              ["--node-alpha" as string]: 0.16 + lock * 0.42 + pulse * 0.18,
            }}
          >
            <div className="insight-node-icon">
              <Icon className="w-4 h-4" />
            </div>
            <div>
              <div className="insight-node-label">{node.label}</div>
              <div className="insight-node-value">{node.value}</div>
            </div>
            <span className="insight-node-lock">TRACKED</span>
          </div>
        );
      })}
    </div>
  );
};

const AiScanLayer = ({ frame }: { frame: number }) => {
  const scan = p(frame, 60, 120, insightEase);
  const fade = p(frame, 124, 150, easeInOut);
  const y = interpolate(scan, [0, 1], [185, 700]);

  return (
    <div className="ai-scan-layer" style={{ opacity: scan * (1 - fade) }}>
      <div className="ai-scan-line" style={{ transform: `translate3d(0, ${y}px, 0)` }} />
      <div className="ai-scan-band" style={{ transform: `translate3d(0, ${y - 82}px, 0)` }} />
      <div className="ai-scan-label" style={{ transform: `translate3d(1280px, ${y - 44}px, 0)` }}>
        <Eye className="w-4 h-4" />
        AI visual scan
      </div>
    </div>
  );
};

const CausalNetwork = ({ frame }: { frame: number }) => {
  const network = p(frame, 118, 182, insightEase);
  const converge = p(frame, 180, 240, insightEase);
  const dash = 1000 - network * 1000;

  const points = {
    ctr: [520, 356],
    cvr: [782, 570],
    roi: [1048, 415],
    gmv: [1326, 610],
    creative: [945, 242],
  };

  return (
    <svg className="causal-network" viewBox="0 0 1920 1080" preserveAspectRatio="none" style={{ opacity: network * (1 - converge * 0.55) }}>
      <defs>
        <linearGradient id="causalLine" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="rgba(59,130,246,0)" />
          <stop offset="48%" stopColor="rgba(96,165,250,0.62)" />
          <stop offset="100%" stopColor="rgba(34,211,238,0.96)" />
        </linearGradient>
        <filter id="causalGlow">
          <feGaussianBlur stdDeviation={4 + network * 5} result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path d={`M ${points.ctr[0]} ${points.ctr[1]} C 640 410, 680 520, ${points.cvr[0]} ${points.cvr[1]}`} className="causal-path" strokeDashoffset={dash} />
      <path d={`M ${points.cvr[0]} ${points.cvr[1]} C 890 560, 940 470, ${points.roi[0]} ${points.roi[1]}`} className="causal-path" strokeDashoffset={dash + 80} />
      <path d={`M ${points.roi[0]} ${points.roi[1]} C 1160 430, 1240 540, ${points.gmv[0]} ${points.gmv[1]}`} className="causal-path" strokeDashoffset={dash + 150} />
      <path d={`M ${points.creative[0]} ${points.creative[1]} C 930 310, 900 360, ${points.roi[0]} ${points.roi[1]}`} className="causal-path" strokeDashoffset={dash + 220} />
      {[points.ctr, points.cvr, points.roi, points.gmv, points.creative].map(([cx, cy], index) => (
        <circle key={index} cx={cx} cy={cy} r={5 + network * 4} fill="rgba(34,211,238,0.82)" filter="url(#causalGlow)" />
      ))}
      {[0, 1, 2, 3].map((index) => {
        const flow = (frame * 0.012 + index * 0.26) % 1;
        const route = [
          points.ctr,
          points.cvr,
          points.roi,
          points.gmv,
        ];
        const segment = Math.min(route.length - 2, Math.floor(flow * (route.length - 1)));
        const local = flow * (route.length - 1) - segment;
        const [x1, y1] = route[segment];
        const [x2, y2] = route[segment + 1];
        const eased = 1 - Math.pow(1 - local, 2);
        const cx = x1 + (x2 - x1) * eased + Math.sin(frame / 8 + index) * 8;
        const cy = y1 + (y2 - y1) * eased + Math.cos(frame / 9 + index) * 7;

        return <circle key={index} cx={cx} cy={cy} r={4.5 + network * 2.5} fill="rgba(255,255,255,0.92)" filter="url(#causalGlow)" opacity={network} />;
      })}
    </svg>
  );
};

const InsightConvergence = ({ frame }: { frame: number }) => {
  const converge = p(frame, 178, 240, insightEase);
  const reveal = p(frame, 232, 292, insightEase);

  return (
    <div className="insight-convergence" style={{ opacity: converge * (1 - reveal * 0.45) }}>
      {Array.from({ length: 64 }).map((_, index) => {
        const source = metricNodes[index % metricNodes.length];
        const angle = index * 0.72;
        const startX = source.x + Math.cos(angle) * (80 + (index % 8) * 16);
        const startY = source.y + Math.sin(angle) * (54 + (index % 7) * 14);
        const targetX = 920 + Math.cos(index * 0.38) * (90 - converge * 55);
        const targetY = 510 + Math.sin(index * 0.52) * (64 - converge * 38);
        const x = startX * (1 - converge) + targetX * converge;
        const y = startY * (1 - converge) + targetY * converge;
        const scale = 0.64 + (index % 5) * 0.09 + converge * 0.22;
        const content = index % 4 === 0 ? source.key : index % 4 === 1 ? source.value : index % 4 === 2 ? "●" : "+";

        return (
          <span
            key={index}
            className={`insight-fragment insight-fragment-${index % 4}`}
            style={{
              transform: `translate3d(${x}px, ${y}px, 0) scale(${scale})`,
              opacity: converge,
            }}
          >
            {content}
          </span>
        );
      })}
    </div>
  );
};

const StrategicInsightPanel = ({ frame, fps }: { frame: number; fps: number }) => {
  const panel = p(frame, 226, 270, insightEase);
  const glow = spring({
    frame: Math.max(0, frame - 232),
    fps,
    config: { damping: 16, stiffness: 110, mass: 0.85 },
    durationInFrames: 54,
  });

  return (
    <motion.div
      className="strategic-insight-panel"
      style={{
        opacity: panel,
        transform: `translate3d(${690 - panel * 18}px, ${315 - panel * 12}px, 0) scale(${0.92 + panel * 0.08})`,
        ["--insight-glow" as string]: `${36 + glow * 54}px`,
        ["--insight-alpha" as string]: 0.2 + glow * 0.28,
      }}
    >
      <div className="strategic-insight-header">
        <div className="strategic-insight-icon">
          <BrainCircuit className="w-6 h-6" />
        </div>
        <div>
          <div className="strategic-eyebrow">Strategic Insight</div>
          <div className="strategic-title">AI 已完成业务因果推演</div>
        </div>
      </div>
      <div className="strategic-score">
        <span>ROI +12.6%</span>
        <div className="strategic-score-line">
          <i style={{ transform: `scaleX(${p(frame, 240, 286, insightEase)})` }} />
        </div>
      </div>
      <div className="strategic-copy">
        {insightLines.map((line, index) => {
          const reveal = p(frame, 236 + index * 12, 264 + index * 12, insightEase);
          return (
            <div
              key={line}
              style={{
                opacity: reveal,
                transform: `translateY(${(1 - reveal) * 14}px)`,
              }}
            >
              <KineticInsightText text={line} reveal={reveal} />
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};

const KineticInsightText = ({ text, reveal }: { text: string; reveal: number }) => (
  <span>
    {Array.from(text).map((char, index) => {
      const stagger = (index / Math.max(1, text.length - 1)) * 0.52;
      const local = Math.max(0, Math.min(1, (reveal - stagger) / 0.48));
      const eased = 1 - Math.pow(1 - local, 3);

      return (
        <span
          key={`${char}-${index}`}
          className="smooth-reveal-char"
          style={{
            opacity: eased,
            transform: `translateY(${(1 - eased) * 8}px)`,
            textShadow: `0 0 ${eased * 12}px hsl(var(--primary-glow) / ${eased * 0.24})`,
          }}
        >
          {char}
        </span>
      );
    })}
  </span>
);

const InsightDataSpace = ({ frame }: { frame: number }) => {
  const opacity = interpolate(frame, [0, 42, 252, 300], [0, 0.86, 0.92, 0.5], clamp);
  const settle = p(frame, 0, 62, easeInOut);

  return (
    <div className="insight-data-space" style={{ opacity }}>
      {Array.from({ length: 52 }).map((_, index) => {
        const col = index % 10;
        const row = Math.floor(index / 10);
        const drift = (frame * (0.24 + col * 0.018) + index * 19) % 170;
        const x = 70 + col * 190 + Math.sin((frame + index * 11) / 44) * (32 - settle * 16);
        const y = 1000 - row * 168 - drift * (1 - settle * 0.38);
        const label = index % 5 === 0 ? "ROI" : index % 5 === 1 ? "CTR" : index % 5 === 2 ? "GMV" : index % 5 === 3 ? "CVR" : "AOV";

        return (
          <span
            key={index}
            style={{
              left: x,
              top: y,
              opacity: 0.12 + (index % 6) * 0.035,
              transform: `scale(${0.74 + (index % 4) * 0.12})`,
            }}
          >
            {label}
          </span>
        );
      })}
    </div>
  );
};

import { motion } from "framer-motion";
import {
  CircleDollarSign,
  LineChart,
  Megaphone,
  MousePointerClick,
  PackageSearch,
  ShoppingBag,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { MemoryRouter } from "react-router-dom";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Dashboard } from "@/components/octopus/Dashboard";
import { SideNav } from "@/components/octopus/SideNav";
import { TopBar } from "@/components/octopus/TopBar";

export type CinematicAutonomousWorkflowProps = {
  title: string;
};

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const easeInOut = Easing.bezier(0.45, 0, 0.55, 1);
const glide = Easing.bezier(0.18, 0.94, 0.18, 1);

const t = (frame: number, start: number, end: number, easing = easeOut) =>
  interpolate(frame, [start, end], [0, 1], { ...clamp, easing });

const pulse = (frame: number, start: number, peak: number, end: number) =>
  interpolate(frame, [start, peak, end], [0, 1, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) });

const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;

type Point = { x: number; y: number };

const employeeKeyframes = [
  { frame: 0, x: 1530, y: 705 },
  { frame: 60, x: 1530, y: 705 },
  { frame: 120, x: 1110, y: 350 },
  { frame: 180, x: 1110, y: 350 },
  { frame: 270, x: 530, y: 245 },
  { frame: 360, x: 905, y: 420 },
  { frame: 450, x: 560, y: 610 },
  { frame: 510, x: 1280, y: 690 },
  { frame: 540, x: 1010, y: 520 },
  { frame: 600, x: 960, y: 520 },
];

const employeePoint = (frame: number): Point => {
  const current = employeeKeyframes.findLast((key) => frame >= key.frame) ?? employeeKeyframes[0];
  const next = employeeKeyframes.find((key) => key.frame > frame) ?? current;
  if (current === next) return current;
  const amount = t(frame, current.frame, next.frame, glide);
  return {
    x: lerp(current.x, next.x, amount),
    y: lerp(current.y, next.y, amount),
  };
};

const activeFocus = (frame: number) => {
  if (frame < 120) return "roi";
  if (frame < 180) return "roi-active";
  if (frame < 270) return "ads";
  if (frame < 360) return "insight";
  if (frame < 398) return "finance";
  if (frame < 438) return "inventory";
  if (frame < 480) return "orders";
  if (frame < 540) return "system";
  return "final";
};

const zones = {
  roi: { x: 1008, y: 170, w: 360, h: 172, label: "ROI", sub: "AI calculation target" },
  ads: { x: 340, y: 562, w: 330, h: 154, label: "Ad Plan", sub: "High spend CTR signal" },
  ctr: { x: 686, y: 585, w: 252, h: 126, label: "CTR", sub: "-18%" },
  conversion: { x: 946, y: 570, w: 276, h: 126, label: "Conversion", sub: "material mix drift" },
  finance: { x: 1020, y: 410, w: 360, h: 170, label: "Finance", sub: "profit recalculation" },
  inventory: { x: 1320, y: 620, w: 330, h: 154, label: "Inventory", sub: "supply pressure scan" },
  orders: { x: 560, y: 210, w: 330, h: 146, label: "Orders", sub: "fulfillment rhythm" },
};

const insightLines = [
  "检测到ROI下降趋势。",
  "主要原因：",
  "高消耗广告计划CTR下降18%。",
  "建议：降低低ROI计划预算，",
  "增加高转化素材投放占比。",
];

const finalText = "AI员工，正在接管商业系统。";

export const CinematicAutonomousWorkflow = ({ title }: CinematicAutonomousWorkflowProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const focus = activeFocus(frame);

  const intro = t(frame, 0, 48, easeInOut);
  const aiEntry = t(frame, 60, 120, glide);
  const roiActivation = t(frame, 120, 180, glide) * (1 - t(frame, 184, 210, easeInOut));
  const analysis = t(frame, 180, 270, glide) * (1 - t(frame, 292, 322, easeInOut));
  const insight = t(frame, 270, 360, glide) * (1 - t(frame, 392, 426, easeInOut));
  const takeover = t(frame, 360, 540, glide);
  const systemAlive = t(frame, 450, 540, easeInOut) * (1 - t(frame, 548, 576, easeInOut));
  const finale = t(frame, 540, 600, glide);

  const dashboardScale = 1.01 + intro * 0.025 + aiEntry * 0.018 - finale * 0.06;
  const dashboardX = -22 - aiEntry * 22 + insight * 18 + finale * 28;
  const dashboardY = 14 - intro * 18 - roiActivation * 8 + finale * 18;
  const worldBlur = 1.2 + roiActivation * 1.8 + insight * 2.2 + finale * 2.8 - systemAlive * 0.6;
  const worldBrightness = 0.9 - roiActivation * 0.06 - analysis * 0.05 - insight * 0.08 + systemAlive * 0.08;
  const worldContrast = 0.9 - roiActivation * 0.06 - insight * 0.08 + systemAlive * 0.05;

  return (
    <AbsoluteFill className="bg-background overflow-hidden cinematic-remotion autonomous-workflow-remotion">
      <WorkflowBackplate frame={frame} />

      <motion.div
        className="employee-dashboard-world"
        style={{
          opacity: intro,
          transform: `translate3d(${dashboardX}px, ${dashboardY}px, 0) scale(${dashboardScale})`,
          filter: `brightness(${worldBrightness}) contrast(${worldContrast}) blur(${Math.max(0, worldBlur)}px) saturate(${1.03 + systemAlive * 0.08})`,
        }}
      >
        <MemoryRouter initialEntries={["/ai-brain"]}>
          <div className="h-screen w-screen flex flex-col overflow-hidden remotion-final-logo-glow">
            <TopBar />
            <div className="flex flex-1 overflow-hidden">
              <SideNav />
              <main className="flex-1 overflow-y-auto scrollbar-thin">
                <Dashboard
                  remotionFrame={frame}
                  remotionFps={fps}
                  motionEnabled={false}
                  focusId={focus === "roi" || focus === "roi-active" ? "kpi-net-profit" : null}
                />
              </main>
            </div>
          </div>
        </MemoryRouter>
      </motion.div>

      <BackgroundFocusWindows frame={frame} focus={focus} />
      <SingleTrail frame={frame} />
      <RoiActivation frame={frame} fps={fps} opacity={roiActivation} />
      <ReasoningPath frame={frame} opacity={analysis} />
      <InsightPanel frame={frame} opacity={insight} />
      <SequentialTakeover frame={frame} opacity={takeover} />
      <SystemAlive frame={frame} opacity={systemAlive} />
      <AiEmployee frame={frame} fps={fps} />
      <ForegroundDataFlow frame={frame} finale={finale} />
      <FinalBrandMoment frame={frame} opacity={finale} />

      <div
        className="cinematic-title-chip workflow-title-chip"
        style={{
          opacity: interpolate(frame, [0, 24, 510, 550], [0, 1, 1, 0], clamp),
          transform: `translateY(${interpolate(frame, [0, 24], [12, 0], clamp)}px)`,
        }}
      >
        {title}
      </div>
      <div
        className="cinematic-vignette workflow-vignette"
        style={{
          opacity: interpolate(frame, [0, 80, 250, 430, 540, 600], [0.08, 0.14, 0.22, 0.24, 0.17, 0.14], clamp),
        }}
      />
    </AbsoluteFill>
  );
};

const WorkflowBackplate = ({ frame }: { frame: number }) => (
  <div
    className="workflow-backplate"
    style={{
      transform: `translate3d(${Math.sin(frame / 90) * 12}px, ${Math.cos(frame / 110) * 10}px, 0) scale(${1.07 + Math.sin(frame / 170) * 0.01})`,
    }}
  />
);

const BackgroundFocusWindows = ({ frame, focus }: { frame: number; focus: string }) => {
  const focusMap: Record<string, string[]> = {
    roi: ["roi"],
    "roi-active": ["roi"],
    ads: ["ads"],
    finance: ["finance"],
    inventory: ["inventory"],
    orders: ["orders"],
    system: ["finance", "inventory", "orders", "ads", "roi"],
  };
  const activeZones = focusMap[focus] ?? [];

  return (
    <div className="employee-focus-layer">
      {Object.entries(zones).map(([key, zone]) => {
        const isActive = activeZones.includes(key);
        const soft = focus === "system" ? 0.42 : 1;
        return (
          <div
            key={key}
            className="employee-focus-window"
            style={{
              left: zone.x,
              top: zone.y,
              width: zone.w,
              height: zone.h,
              opacity: isActive ? soft : 0,
              transform: `scale(${isActive ? 1.01 + Math.sin(frame / 14) * 0.008 : 0.98})`,
            }}
          >
            <span>{zone.label}</span>
            <em>{zone.sub}</em>
          </div>
        );
      })}
    </div>
  );
};

const AiEmployee = ({ frame, fps }: { frame: number; fps: number }) => {
  const point = employeePoint(frame);
  const entry = t(frame, 60, 112, glide);
  const finalHold = t(frame, 540, 590, glide);
  const breathe = 0.5 + Math.sin(frame / 17) * 0.5;
  const living = spring({
    frame: Math.max(0, frame - 60),
    fps,
    config: { damping: 16, stiffness: 80, mass: 0.9 },
    durationInFrames: 62,
  });
  const scale = 0.92 + living * 0.08 + finalHold * 0.09;

  return (
    <div
      className="ai-employee-midground"
      style={{
        opacity: entry,
        transform: `translate3d(${point.x - 92}px, ${point.y - 92 + Math.sin(frame / 22) * 7}px, 0) scale(${scale})`,
        ["--employee-breathe" as string]: breathe,
      }}
    >
      <div className="employee-outer-orbit" />
      <div className="employee-core">
        <div className="employee-lens" />
        <div className="employee-prism employee-prism-a" />
        <div className="employee-prism employee-prism-b" />
        <div className="employee-prism employee-prism-c" />
      </div>
      <div className="employee-scan-dot" />
    </div>
  );
};

const SingleTrail = ({ frame }: { frame: number }) => {
  const entry = t(frame, 60, 120, glide) * (1 - t(frame, 136, 158, easeInOut));
  const toAds = t(frame, 180, 270, glide) * (1 - t(frame, 278, 306, easeInOut));
  const takeover = t(frame, 360, 480, glide) * (1 - t(frame, 498, 530, easeInOut));
  const active = Math.max(entry, toAds, takeover);

  let path = "M 1530 705 C 1435 670, 1298 530, 1110 350";
  let draw = entry;
  if (toAds > entry && toAds >= takeover) {
    path = "M 1110 350 C 910 302, 720 214, 530 245";
    draw = toAds;
  } else if (takeover > entry) {
    path = "M 905 420 C 765 470, 635 560, 560 610 S 1110 740, 1280 690 S 1110 560, 1010 520";
    draw = takeover;
  }

  return (
    <svg className="employee-single-trail" viewBox="0 0 1920 1080" preserveAspectRatio="none" style={{ opacity: active }}>
      <defs>
        <linearGradient id="employeeTrailGradient" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="rgba(59,130,246,0)" />
          <stop offset="42%" stopColor="rgba(125,211,252,0.36)" />
          <stop offset="72%" stopColor="rgba(255,255,255,0.64)" />
          <stop offset="100%" stopColor="rgba(34,211,238,0.18)" />
        </linearGradient>
        <filter id="employeeTrailGlow">
          <feGaussianBlur stdDeviation="7" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path
        d={path}
        fill="none"
        stroke="url(#employeeTrailGradient)"
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray="1250"
        strokeDashoffset={1250 - draw * 1250}
        filter="url(#employeeTrailGlow)"
      />
      {Array.from({ length: 8 }).map((_, index) => {
        const phase = (frame * 0.018 + index * 0.13) % 1;
        const point = employeePoint(Math.max(0, frame - index * 5));
        return (
          <circle
            key={index}
            cx={point.x + Math.sin(phase * Math.PI * 2) * 11}
            cy={point.y + Math.cos(phase * Math.PI * 2) * 9}
            r={2.4 + (index % 3)}
            fill="rgba(255,255,255,0.72)"
            filter="url(#employeeTrailGlow)"
            opacity={active * (1 - index / 10)}
          />
        );
      })}
    </svg>
  );
};

const RoiActivation = ({ frame, fps, opacity }: { frame: number; fps: number; opacity: number }) => {
  const calc = t(frame, 124, 178, glide);
  const pop = spring({
    frame: Math.max(0, frame - 122),
    fps,
    config: { damping: 14, stiffness: 120, mass: 0.8 },
    durationInFrames: 46,
  });
  const roiValue = 3.12 + calc * 0.7 + Math.sin(frame / 5) * 0.012 * (1 - calc);
  const chartDraw = t(frame, 132, 178, glide);

  return (
    <div className="roi-activation-layer" style={{ opacity }}>
      <div
        className="roi-active-card"
        style={{
          transform: `translate3d(${zones.roi.x}px, ${zones.roi.y}px, 0) scale(${1 + pop * 0.12})`,
        }}
      >
        <div className="roi-active-top">
          <span>ROI</span>
          <em>AI scanning</em>
        </div>
        <strong>{roiValue.toFixed(2)}</strong>
        <div className="roi-active-caption">dynamic growth recalculation</div>
        <svg viewBox="0 0 280 90" preserveAspectRatio="none">
          <path d="M 4 78 C 42 74, 64 68, 94 60 S 144 47, 176 34 S 224 20, 276 10" className="roi-chart-shadow" />
          <path
            d="M 4 78 C 42 74, 64 68, 94 60 S 144 47, 176 34 S 224 20, 276 10"
            className="roi-chart-line"
            strokeDasharray="360"
            strokeDashoffset={360 - chartDraw * 360}
          />
        </svg>
      </div>
      <svg className="roi-focus-ring" viewBox="0 0 1920 1080" preserveAspectRatio="none">
        <defs>
          <filter id="roiFocusGlow">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g transform={`translate(${zones.roi.x + zones.roi.w / 2} ${zones.roi.y + zones.roi.h / 2})`}>
          <ellipse
            rx={228 + Math.sin(frame / 8) * 8}
            ry={124 + Math.cos(frame / 9) * 5}
            fill="none"
            stroke="rgba(125,211,252,0.56)"
            strokeWidth="2.5"
            strokeDasharray="12 16"
            filter="url(#roiFocusGlow)"
          />
          <rect x="-210" y="-106" width="420" height="212" rx="34" fill="none" stroke="rgba(255,255,255,0.58)" strokeWidth="2" filter="url(#roiFocusGlow)" />
        </g>
      </svg>
    </div>
  );
};

const ReasoningPath = ({ frame, opacity }: { frame: number; opacity: number }) => {
  const draw = t(frame, 186, 264, glide);
  const path = `M ${zones.ads.x + zones.ads.w / 2} ${zones.ads.y + 40}
    C 620 520, 690 515, ${zones.ctr.x + zones.ctr.w / 2} ${zones.ctr.y + 62}
    S 920 640, ${zones.conversion.x + zones.conversion.w / 2} ${zones.conversion.y + 62}
    S 1140 520, ${zones.roi.x + zones.roi.w / 2} ${zones.roi.y + zones.roi.h / 2}`;

  return (
    <div className="reasoning-path-layer" style={{ opacity }}>
      <svg viewBox="0 0 1920 1080" preserveAspectRatio="none">
        <defs>
          <linearGradient id="reasoningGradient" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="rgba(59,130,246,0.04)" />
            <stop offset="48%" stopColor="rgba(125,211,252,0.74)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.72)" />
          </linearGradient>
          <filter id="reasoningGlow">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path
          d={path}
          fill="none"
          stroke="url(#reasoningGradient)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="1200"
          strokeDashoffset={1200 - draw * 1200}
          filter="url(#reasoningGlow)"
        />
        {[0, 1, 2, 3, 4].map((index) => {
          const flow = (frame * 0.018 + index * 0.2) % 1;
          const x = lerp(zones.ads.x + 160, zones.roi.x + 160, flow);
          const y = lerp(zones.ads.y + 40, zones.roi.y + 86, flow) + Math.sin(flow * Math.PI * 2) * 78;
          return <circle key={index} cx={x} cy={y} r={4.2} fill="rgba(255,255,255,0.86)" filter="url(#reasoningGlow)" opacity={draw} />;
        })}
      </svg>
      {(["ads", "ctr", "conversion", "roi"] as const).map((key, index) => {
        const zone = zones[key];
        const reveal = t(frame, 190 + index * 14, 222 + index * 14, glide);
        const Icon = key === "ads" ? Megaphone : key === "ctr" ? MousePointerClick : key === "conversion" ? TrendingUp : LineChart;
        return (
          <div
            key={key}
            className="reasoning-node"
            style={{
              left: zone.x,
              top: zone.y,
              opacity: reveal,
              transform: `scale(${0.94 + reveal * 0.06})`,
            }}
          >
            <Icon className="w-5 h-5" />
            <span>{zone.label}</span>
            <strong>{zone.sub}</strong>
          </div>
        );
      })}
    </div>
  );
};

const InsightPanel = ({ frame, opacity }: { frame: number; opacity: number }) => {
  const form = t(frame, 270, 326, glide);
  return (
    <div className="employee-insight-stage" style={{ opacity }}>
      <div
        className="employee-insight-panel"
        style={{
          transform: `translate3d(${1060 + (1 - form) * 58}px, ${276 - (1 - form) * 18}px, 0) scale(${0.9 + form * 0.1})`,
          filter: `blur(${(1 - form) * 10}px)`,
        }}
      >
        <div className="employee-insight-header">
          <Sparkles className="w-6 h-6" />
          <div>
            <span>AI Insight Panel</span>
            <strong>Autonomous business diagnosis</strong>
          </div>
        </div>
        <div className="employee-insight-copy">
          {insightLines.map((line, index) => {
            const reveal = t(frame, 292 + index * 12, 322 + index * 12, glide);
            return (
              <p key={line} style={{ opacity: reveal, transform: `translateY(${(1 - reveal) * 18}px)` }}>
                <KineticText text={line} reveal={reveal} />
              </p>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const SequentialTakeover = ({ frame, opacity }: { frame: number; opacity: number }) => {
  const beats = [
    { key: "finance", start: 364, icon: CircleDollarSign },
    { key: "inventory", start: 404, icon: PackageSearch },
    { key: "orders", start: 444, icon: ShoppingBag },
  ] as const;

  return (
    <div className="sequential-takeover-layer" style={{ opacity }}>
      {beats.map(({ key, start, icon: Icon }) => {
        const zone = zones[key];
        const active = pulse(frame, start, start + 18, start + 48);
        return (
          <div
            key={key}
            className="takeover-zone"
            style={{
              left: zone.x,
              top: zone.y,
              width: zone.w,
              height: zone.h,
              opacity: active,
              transform: `scale(${1 + active * 0.06})`,
            }}
          >
            <Icon className="w-5 h-5" />
            <span>{zone.label}</span>
            <strong>{zone.sub}</strong>
            <div className="takeover-meter">
              <i style={{ width: `${34 + active * 56}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const SystemAlive = ({ frame, opacity }: { frame: number; opacity: number }) => (
  <svg className="system-alive-layer" viewBox="0 0 1920 1080" preserveAspectRatio="none" style={{ opacity }}>
    <defs>
      <filter id="systemAliveGlow">
        <feGaussianBlur stdDeviation="5" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    {[
      [520, 310, 1110, 350],
      [1110, 350, 1275, 500],
      [1275, 500, 1480, 695],
      [905, 420, 560, 610],
      [560, 610, 740, 280],
      [740, 280, 1110, 350],
    ].map(([x1, y1, x2, y2], index) => (
      <path
        key={index}
        d={`M ${x1} ${y1} C ${(x1 + x2) / 2} ${y1 - 80 + (index % 2) * 160}, ${(x1 + x2) / 2} ${y2 + 90 - (index % 2) * 140}, ${x2} ${y2}`}
        fill="none"
        stroke="rgba(125,211,252,0.32)"
        strokeWidth="2"
        strokeDasharray="9 16"
        strokeDashoffset={-frame * 3 - index * 20}
        filter="url(#systemAliveGlow)"
      />
    ))}
    {Array.from({ length: 24 }).map((_, index) => {
      const angle = index * 1.62 + frame * 0.018;
      const radius = 220 + (index % 5) * 76;
      return (
        <circle
          key={index}
          cx={960 + Math.cos(angle) * radius}
          cy={530 + Math.sin(angle * 0.84) * radius * 0.48}
          r={2.4 + (index % 3)}
          fill="rgba(255,255,255,0.54)"
          filter="url(#systemAliveGlow)"
        />
      );
    })}
  </svg>
);

const ForegroundDataFlow = ({ frame, finale }: { frame: number; finale: number }) => (
  <svg className="foreground-data-flow" viewBox="0 0 1920 1080" preserveAspectRatio="none">
    <defs>
      <filter id="foregroundSoftBlur">
        <feGaussianBlur stdDeviation="3.8" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    {Array.from({ length: 34 }).map((_, index) => {
      const fromEdge = index % 4;
      const amount = finale > 0 ? finale : (frame * 0.004 + index * 0.07) % 1;
      const startX = fromEdge === 0 ? -80 : fromEdge === 1 ? 2000 : 180 + (index % 12) * 150;
      const startY = fromEdge === 2 ? -60 : fromEdge === 3 ? 1140 : 120 + (index % 8) * 116;
      const targetX = finale > 0 ? 960 : startX + Math.sin(frame / 45 + index) * 90;
      const targetY = finale > 0 ? 520 : startY - 190;
      return (
        <circle
          key={index}
          cx={lerp(startX, targetX, amount)}
          cy={lerp(startY, targetY, amount)}
          r={1.8 + (index % 4) * 0.8}
          fill="rgba(125,211,252,0.28)"
          filter="url(#foregroundSoftBlur)"
          opacity={0.2 + finale * 0.26}
        />
      );
    })}
  </svg>
);

const FinalBrandMoment = ({ frame, opacity }: { frame: number; opacity: number }) => (
  <div className="workflow-final-brand employee-final-brand" style={{ opacity }}>
    <div className="employee-final-orbit" style={{ transform: `scale(${0.86 + opacity * 0.14}) rotate(${frame * 0.05}deg)` }} />
    <div className="workflow-final-text employee-final-text">
      {Array.from(finalText).map((char, index) => {
        const reveal = t(frame, 552 + index * 2, 580 + index * 2, glide);
        const angle = index * 0.74;
        const distance = 220 + (index % 4) * 34;
        return (
          <span
            key={`${char}-${index}`}
            style={{
              opacity: reveal,
              transform: `translate3d(${Math.cos(angle) * distance * (1 - reveal)}px, ${Math.sin(angle) * distance * (1 - reveal)}px, 0) scale(${0.82 + reveal * 0.18})`,
            }}
          >
            {char}
          </span>
        );
      })}
    </div>
  </div>
);

const KineticText = ({ text, reveal }: { text: string; reveal: number }) => (
  <span>
    {Array.from(text).map((char, index) => {
      const stagger = (index / Math.max(1, text.length - 1)) * 0.48;
      const local = Math.max(0, Math.min(1, (reveal - stagger) / 0.52));
      const eased = 1 - Math.pow(1 - local, 3);
      return (
        <span
          key={`${char}-${index}`}
          className="workflow-kinetic-char"
          style={{
            opacity: eased,
            transform: `translateY(${(1 - eased) * 10}px)`,
          }}
        >
          {char}
        </span>
      );
    })}
  </span>
);

import { motion } from "framer-motion";
import {
  Activity,
  BarChart3,
  Boxes,
  DollarSign,
  LineChart,
  PieChart,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { MemoryRouter } from "react-router-dom";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Dashboard } from "@/components/octopus/Dashboard";
import { SideNav } from "@/components/octopus/SideNav";
import { TopBar } from "@/components/octopus/TopBar";

export type CinematicDataEngineProps = {
  title: string;
};

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const easeInOut = Easing.bezier(0.45, 0, 0.55, 1);
const spatialEase = Easing.bezier(0.19, 0.94, 0.18, 1);

const t = (frame: number, start: number, end: number, easing = easeOut) =>
  interpolate(frame, [start, end], [0, 1], { ...clamp, easing });

const cardSpecs = [
  { id: "GMV", label: "GMV", value: "¥ 7,740万", delta: "+14.8%", icon: DollarSign, x: 520, y: 300, color: "blue", capability: "Revenue fusion" },
  { id: "ROI", label: "ROI", value: "3.82", delta: "+12.6%", icon: Activity, x: 820, y: 230, color: "cyan", capability: "Spend intelligence" },
  { id: "ORDERS", label: "订单量", value: "128,500", delta: "+14.8%", icon: ShoppingBag, x: 1120, y: 320, color: "violet", capability: "Demand analysis" },
  { id: "AOV", label: "客单价", value: "¥ 60.23", delta: "+0.1%", icon: Users, x: 650, y: 570, color: "sky", capability: "Customer value" },
  { id: "PROFIT", label: "净利润", value: "¥ 513.84万", delta: "+27.5%", icon: TrendingUp, x: 985, y: 548, color: "emerald", capability: "Profit reasoning" },
  { id: "CVR", label: "转化率", value: "13.12%", delta: "-0.8%", icon: BarChart3, x: 1300, y: 540, color: "indigo", capability: "Conversion map" },
];

export const CinematicDataEngine = ({ title }: CinematicDataEngineProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const intro = t(frame, 0, 56, easeInOut);
  const laydown = t(frame, 60, 92, spatialEase);
  const lift = t(frame, 88, 150, spatialEase);
  const pass = t(frame, 150, 212, easeInOut);
  const fracture = t(frame, 210, 252, spatialEase);
  const tunnel = t(frame, 252, 300, Easing.bezier(0.1, 0.78, 0.1, 1));
  const backplateX = Math.sin(frame / 54) * 16;
  const backplateY = Math.cos(frame / 70) * 12;

  const cameraScale = 0.94 + intro * 0.08 - laydown * 0.05 + tunnel * 0.34;
  const cameraX = -14 + intro * 14 - laydown * 20 - pass * 30 - tunnel * 260;
  const cameraY = 26 - intro * 26 + laydown * 62 - tunnel * 48;
  const dashboardBlur = Math.max(0, pass * 2.5 + fracture * 3.4 + tunnel * 5.5 - intro * 0.4);
  const dashboardDim = 1 - pass * 0.18 - fracture * 0.22 - tunnel * 0.2;
  const perspectiveRotate = laydown * 12 - tunnel * 8;

  return (
    <AbsoluteFill className="bg-background overflow-hidden cinematic-remotion data-engine-remotion">
      <div
        className="cinematic-backplate data-engine-backplate"
        style={{
          transform: `translate3d(${backplateX}px, ${backplateY}px, 0) scale(${1.08 + tunnel * 0.16})`,
        }}
      />
      <EngineDataField frame={frame} />
      <EngineBlueprint frame={frame} />

      <motion.div
        className="data-engine-dashboard-stage"
        style={{
          opacity: intro * (1 - tunnel * 0.45),
          transform: `translate3d(${cameraX}px, ${cameraY}px, 0) scale(${cameraScale}) perspective(1800px) rotateX(${perspectiveRotate}deg)`,
          filter: `blur(${dashboardBlur}px) brightness(${dashboardDim}) saturate(${1 + lift * 0.12})`,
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

      <FloatingDataMatrix frame={frame} fps={fps} />
      <FragmentField frame={frame} />
      <DataTunnel frame={frame} />

      <div
        className="cinematic-title-chip"
        style={{
          opacity: interpolate(frame, [0, 24, 234, 292], [0, 1, 1, 0], clamp),
          transform: `translateY(${interpolate(frame, [0, 24], [12, 0], clamp)}px)`,
        }}
      >
        {title}
      </div>
      <div
        className="cinematic-vignette"
        style={{
          opacity: interpolate(frame, [0, 72, 168, 246, 300], [0.08, 0.2, 0.28, 0.36, 0.18], clamp),
        }}
      />
    </AbsoluteFill>
  );
};

const FloatingDataMatrix = ({ frame, fps }: { frame: number; fps: number }) => {
  const liftGlobal = t(frame, 88, 150, spatialEase);
  const passGlobal = t(frame, 150, 212, easeInOut);
  const fracture = t(frame, 210, 252, spatialEase);
  const tunnel = t(frame, 252, 300, Easing.bezier(0.1, 0.78, 0.1, 1));

  return (
    <div className="floating-data-matrix">
      {cardSpecs.map((card, index) => {
        const localLift = t(frame, 92 + index * 7, 124 + index * 7, spatialEase);
        const active = Math.max(0, 1 - Math.abs(passGlobal * (cardSpecs.length - 1) - index) / 0.62);
        const sweepX = interpolate(passGlobal, [0, 1], [-180, 1580], clamp);
        const baseX = card.x + Math.sin((frame + index * 24) / 36) * 10;
        const baseY = card.y + Math.cos((frame + index * 19) / 32) * 8 - localLift * (64 + index * 10);
        const passX = sweepX - index * 130;
        const passY = 358 + Math.sin((frame + index * 11) / 16) * 18;
        const x = baseX * (1 - active) + passX * active;
        const y = baseY * (1 - active) + passY * active - tunnel * 220;
        const zScale = 0.86 + localLift * 0.26 + active * 0.92 + tunnel * 1.2;
        const opacity = localLift * (1 - fracture * 0.72) * (1 - tunnel * 0.64);
        const glow = 24 + localLift * 22 + active * 54;
        const valuePulse = spring({
          frame: Math.max(0, frame - (152 + index * 9)),
          fps,
          config: { damping: 13, mass: 0.85, stiffness: 120 },
          durationInFrames: 36,
        });

        return (
          <div
            key={card.id}
            className={`data-clone-card data-clone-${card.color}`}
            style={{
              opacity,
              transform: `translate3d(${x}px, ${y}px, 0) scale(${zScale})`,
              filter: `drop-shadow(0 ${22 + active * 20}px ${glow}px hsl(var(--primary) / ${0.16 + active * 0.18}))`,
              ["--clone-glow" as string]: `${glow}px`,
              ["--clone-alpha" as string]: 0.16 + active * 0.38,
            }}
          >
            <CloneCardContent card={card} active={active} frame={frame} valuePulse={valuePulse} />
          </div>
        );
      })}
    </div>
  );
};

const CloneCardContent = ({
  card,
  active,
  frame,
  valuePulse,
}: {
  card: (typeof cardSpecs)[number];
  active: number;
  frame: number;
  valuePulse: number;
}) => {
  const Icon = card.icon;
  const draw = Math.max(active, t(frame, 110, 164, spatialEase) * 0.5);
  const fill = Math.min(1, draw * 1.2);

  return (
    <>
      <div className="clone-card-header">
        <div className="clone-card-icon">
          <Icon className="w-4 h-4" />
        </div>
        <div>
          <div className="clone-card-label">{card.label}</div>
          <div className="clone-card-capability">{card.capability}</div>
        </div>
        <span className="clone-card-delta">{card.delta}</span>
      </div>
      <div className="clone-card-value" style={{ transform: `scale(${1 + valuePulse * 0.035 + active * 0.025})` }}>
        {card.value}
      </div>
      <svg className="clone-card-chart" viewBox="0 0 260 76" preserveAspectRatio="none">
        <defs>
          <filter id={`engineMiniGlow-${card.id}`}>
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path d="M 0 58 C 42 54, 64 36, 104 42 S 162 56, 198 28 S 232 18, 260 14" fill="none" stroke="hsl(var(--primary) / 0.14)" strokeWidth="2" />
        <path
          d="M 0 58 C 42 54, 64 36, 104 42 S 162 56, 198 28 S 232 18, 260 14"
          fill="none"
          stroke="hsl(var(--primary-glow))"
          strokeWidth={3 + active * 2}
          strokeLinecap="round"
          strokeDasharray="330"
          strokeDashoffset={330 - fill * 330}
          filter={`url(#engineMiniGlow-${card.id})`}
        />
      </svg>
      <div className="clone-progress">
        <span style={{ transform: `scaleX(${fill})` }} />
      </div>
    </>
  );
};

const FragmentField = ({ frame }: { frame: number }) => {
  const fracture = t(frame, 210, 252, spatialEase);
  const tunnel = t(frame, 252, 300, Easing.bezier(0.1, 0.78, 0.1, 1));

  return (
    <div className="data-fragment-field" style={{ opacity: fracture }}>
      {Array.from({ length: 54 }).map((_, index) => {
        const source = cardSpecs[index % cardSpecs.length];
        const angle = index * 0.78;
        const radius = 44 + (index % 9) * 22 + fracture * (80 + (index % 7) * 28);
        const centerX = source.x + 120;
        const centerY = source.y + 54;
        const x = centerX + Math.cos(angle) * radius - tunnel * (380 + (index % 5) * 92);
        const y = centerY + Math.sin(angle) * radius + Math.sin(frame / 10 + index) * 10 - tunnel * (90 - (index % 6) * 30);
        const scale = 0.72 + (index % 4) * 0.1 + tunnel * (1.4 + (index % 3) * 0.3);
        const content = index % 4 === 0 ? source.value.replace("¥ ", "") : index % 4 === 1 ? source.label : index % 4 === 2 ? source.delta : "●";

        return (
          <div
            key={index}
            className={`data-fragment fragment-${index % 4}`}
            style={{
              opacity: fracture * (1 - tunnel * 0.18),
              transform: `translate3d(${x}px, ${y}px, 0) scale(${scale}) rotate(${Math.sin(index) * 8 + fracture * 12}deg)`,
            }}
          >
            {content}
          </div>
        );
      })}
    </div>
  );
};

const DataTunnel = ({ frame }: { frame: number }) => {
  const tunnel = t(frame, 252, 300, Easing.bezier(0.1, 0.78, 0.1, 1));
  const draw = t(frame, 236, 300, spatialEase);

  return (
    <div className="data-tunnel" style={{ opacity: tunnel }}>
      <svg className="engine-chart-space" viewBox="0 0 1920 1080" preserveAspectRatio="none">
        <defs>
          <linearGradient id="engineLine" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="rgba(59,130,246,0)" />
            <stop offset="58%" stopColor="rgba(96,165,250,0.7)" />
            <stop offset="100%" stopColor="rgba(34,211,238,1)" />
          </linearGradient>
          <filter id="engineMiniGlow">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {[0, 1, 2].map((index) => (
          <path
            key={index}
            d={`M ${180 + index * 120} ${760 - index * 130} C ${500 + index * 140} ${590 - index * 160}, ${880 + index * 170} ${720 - index * 130}, ${1260 + index * 150} ${360 - index * 72} S ${1640 + index * 90} ${210 + index * 40}, 2040 ${260 + index * 76}`}
            fill="none"
            stroke="url(#engineLine)"
            strokeWidth={3 + index * 1.4 + tunnel * 4}
            strokeLinecap="round"
            strokeDasharray="1900"
            strokeDashoffset={1900 - draw * 1900 + index * 120}
            opacity={0.28 + tunnel * 0.38}
            filter="url(#engineMiniGlow)"
          />
        ))}
        <DonutChart x={1320} y={210} progress={draw} />
        <BarCluster x={280} y={240} progress={draw} />
        <PieGlyph x={1050} y={690} progress={draw} />
      </svg>
      <div className="tunnel-number-field">
        {Array.from({ length: 42 }).map((_, index) => {
          const z = 0.5 + (index % 7) * 0.22 + tunnel * 2.4;
          const x = 80 + (index % 7) * 260 + Math.sin(frame / 14 + index) * 30;
          const y = 80 + Math.floor(index / 7) * 155 - tunnel * (80 + (index % 5) * 40);
          const value = ((index * 37 + Math.floor(frame * (1.4 + (index % 4) * 0.2))) % 997).toString().padStart(3, "0");

          return (
            <span
              key={index}
              style={{
                left: x,
                top: y,
                opacity: 0.16 + (index % 5) * 0.06 + tunnel * 0.18,
                transform: `scale(${z})`,
              }}
            >
              {value}.{(index * 7 + frame) % 10}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const DonutChart = ({ x, y, progress }: { x: number; y: number; progress: number }) => {
  const circumference = 2 * Math.PI * 58;
  return (
    <g transform={`translate(${x} ${y})`} opacity={0.72}>
      <circle r="58" cx="0" cy="0" fill="none" stroke="rgba(59,130,246,0.12)" strokeWidth="16" />
      <circle
        r="58"
        cx="0"
        cy="0"
        fill="none"
        stroke="rgba(34,211,238,0.9)"
        strokeWidth="16"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={circumference * (1 - progress * 0.78)}
        transform="rotate(-90)"
        filter="url(#engineMiniGlow)"
      />
    </g>
  );
};

const BarCluster = ({ x, y, progress }: { x: number; y: number; progress: number }) => (
  <g transform={`translate(${x} ${y})`} opacity={0.62}>
    {[38, 84, 55, 116, 72].map((height, index) => (
      <rect
        key={index}
        x={index * 34}
        y={130 - height * progress}
        width="20"
        height={height * progress}
        rx="8"
        fill={index % 2 ? "rgba(34,211,238,0.76)" : "rgba(59,130,246,0.72)"}
        filter="url(#engineMiniGlow)"
      />
    ))}
  </g>
);

const PieGlyph = ({ x, y, progress }: { x: number; y: number; progress: number }) => {
  const angle = Math.PI * 1.55 * progress;
  const endX = Math.cos(angle) * 76;
  const endY = Math.sin(angle) * 76;
  const large = angle > Math.PI ? 1 : 0;

  return (
    <g transform={`translate(${x} ${y})`} opacity={0.55}>
      <circle r="76" fill="rgba(59,130,246,0.12)" />
      <path d={`M 0 0 L 76 0 A 76 76 0 ${large} 1 ${endX} ${endY} Z`} fill="rgba(34,211,238,0.5)" filter="url(#engineMiniGlow)" />
    </g>
  );
};

const EngineDataField = ({ frame }: { frame: number }) => {
  const opacity = interpolate(frame, [0, 42, 238, 300], [0, 0.72, 0.9, 0.48], clamp);

  return (
    <div className="engine-data-field" style={{ opacity }}>
      {Array.from({ length: 36 }).map((_, index) => {
        const col = index % 9;
        const row = Math.floor(index / 9);
        const drift = (frame * (0.38 + col * 0.025) + index * 17) % 220;
        const x = 100 + col * 210 + Math.sin((frame + index * 13) / 42) * 22;
        const y = 1000 - row * 190 - drift;
        const glyph = index % 4 === 0 ? "GMV" : index % 4 === 1 ? "ROI" : index % 4 === 2 ? "CVR" : "AOV";

        return (
          <span
            key={index}
            style={{
              left: x,
              top: y,
              opacity: 0.1 + (index % 5) * 0.04,
              transform: `translateY(${-drift * 0.12}px)`,
            }}
          >
            {glyph}
          </span>
        );
      })}
    </div>
  );
};

const EngineBlueprint = ({ frame }: { frame: number }) => {
  const draw = t(frame, 24, 120, spatialEase);
  const fade = t(frame, 220, 286, easeInOut);

  return (
    <svg className="engine-blueprint" viewBox="0 0 1920 1080" preserveAspectRatio="none" style={{ opacity: draw * (1 - fade * 0.5) }}>
      <defs>
        <linearGradient id="blueprintLine" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="rgba(59,130,246,0)" />
          <stop offset="52%" stopColor="rgba(96,165,250,0.26)" />
          <stop offset="100%" stopColor="rgba(34,211,238,0.68)" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3].map((index) => (
        <path
          key={index}
          d={`M ${-80 + index * 180} ${760 - index * 90} C 360 ${620 - index * 52}, 650 ${720 - index * 74}, 940 ${510 - index * 52} S 1380 ${290 + index * 24}, 2020 ${320 + index * 52}`}
          fill="none"
          stroke="url(#blueprintLine)"
          strokeWidth="2"
          strokeDasharray="1700"
          strokeDashoffset={1700 - draw * 1700 + index * 90}
          opacity={0.24 + index * 0.06}
        />
      ))}
    </svg>
  );
};

import { motion } from "framer-motion";
import { DollarSign, Sparkles, TrendingUp, Zap } from "lucide-react";
import { MemoryRouter } from "react-router-dom";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Dashboard } from "@/components/octopus/Dashboard";
import { SideNav } from "@/components/octopus/SideNav";
import { TopBar } from "@/components/octopus/TopBar";

export type CinematicDashboardProps = {
  title: string;
};

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const easeInOut = Easing.bezier(0.45, 0, 0.55, 1);
const impactEase = Easing.bezier(0.2, 0.9, 0.18, 1);

const timed = (frame: number, start: number, end: number, easing = easeOut) =>
  interpolate(frame, [start, end], [0, 1], { ...clamp, easing });

const pulse = (frame: number, start: number, peak: number, end: number) =>
  interpolate(frame, [start, peak, end], [0, 1, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) });

const metricValue = (frame: number) => {
  if (frame < 98) {
    const p = timed(frame, 64, 98, impactEase);
    return 7740 + (12850 - 7740) * p;
  }

  const p = timed(frame, 108, 168, Easing.bezier(0.12, 0.96, 0.18, 1));
  return 12850 + (28560 - 12850) * p;
};

export const CinematicDashboard = ({ title }: CinematicDashboardProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const intro = timed(frame, 0, 52, easeInOut);
  const heroTakeover = timed(frame, 58, 112, impactEase);
  const impact = pulse(frame, 112, 126, 154);
  const energySurge = timed(frame, 112, 184, impactEase);
  const release = timed(frame, 206, 258, easeInOut);
  const finalLogo = timed(frame, 242, 292, easeOut);
  const dashboardReturn = timed(frame, 230, 285, easeInOut);

  const dashboardScale = 0.94 + intro * 0.06 - heroTakeover * 0.055 + release * 0.025;
  const dashboardX = -18 + intro * 18 - heroTakeover * 60 + release * 42;
  const dashboardY = 24 - intro * 24 + Math.sin(frame / 30) * 4 + heroTakeover * 18 - release * 24;
  const dashboardBlur = heroTakeover * 5.5 - release * 3.4;
  const dashboardDim = 1 - heroTakeover * 0.35 + release * 0.24;
  const backplateX = Math.sin(frame / 48) * 20;
  const backplateY = Math.cos(frame / 62) * 16;

  return (
    <AbsoluteFill className="bg-background overflow-hidden cinematic-remotion">
      <div
        className="cinematic-backplate"
        style={{
          transform: `translate3d(${backplateX}px, ${backplateY}px, 0) scale(${1.08 + energySurge * 0.04})`,
        }}
      />
      <DataAtmosphere frame={frame} />
      <EnergyRibbons frame={frame} />

      <motion.div
        className="cinematic-dashboard-camera"
        style={{
          transform: `translate3d(${dashboardX}px, ${dashboardY}px, 0) scale(${dashboardScale})`,
          filter: `blur(${dashboardBlur}px) brightness(${dashboardDim}) saturate(${1 + energySurge * 0.16})`,
          opacity: intro,
          ["--logo-glow-size" as string]: `${20 + finalLogo * 34}px`,
          ["--logo-glow-alpha" as string]: 0.28 + finalLogo * 0.42,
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

      <SystemWakeOverlay frame={frame} />
      <GmvHero frame={frame} fps={fps} />
      <CinematicVignette frame={frame} />

      <div
        className="cinematic-title-chip"
        style={{
          opacity: interpolate(frame, [0, 26, 228, 284], [0, 1, 1, 0], clamp),
          transform: `translateY(${interpolate(frame, [0, 26], [12, 0], clamp)}px)`,
        }}
      >
        {title}
      </div>
    </AbsoluteFill>
  );
};

const DataAtmosphere = ({ frame }: { frame: number }) => {
  const opacity = interpolate(frame, [0, 36, 260, 300], [0, 0.9, 0.9, 0.35], clamp);

  return (
    <div className="data-atmosphere" style={{ opacity }}>
      {Array.from({ length: 28 }).map((_, index) => {
        const column = index % 7;
        const row = Math.floor(index / 7);
        const drift = (frame * (0.32 + column * 0.04) + index * 19) % 190;
        const x = 140 + column * 255 + Math.sin((frame + index * 17) / 36) * 28;
        const y = 1020 - row * 180 - drift;
        const alpha = 0.14 + ((index % 5) / 5) * 0.2;

        return (
          <div
            key={index}
            className="data-particle"
            style={{
              left: x,
              top: y,
              opacity: alpha,
              transform: `translateY(${-drift * 0.15}px) scale(${0.7 + (index % 4) * 0.16})`,
            }}
          />
        );
      })}
    </div>
  );
};

const EnergyRibbons = ({ frame }: { frame: number }) => {
  const draw = timed(frame, 48, 156, impactEase);
  const surge = timed(frame, 112, 184, impactEase);
  const exit = timed(frame, 226, 284, easeInOut);
  const dash = 1900 - draw * 1900;

  return (
    <svg className="energy-ribbons" viewBox="0 0 1920 1080" preserveAspectRatio="none">
      <defs>
        <linearGradient id="energyLine" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="rgba(59,130,246,0)" />
          <stop offset="44%" stopColor="rgba(96,165,250,0.36)" />
          <stop offset="72%" stopColor="rgba(34,211,238,0.82)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </linearGradient>
        <filter id="energyGlow">
          <feGaussianBlur stdDeviation={5 + surge * 8} result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {[0, 1, 2].map((index) => {
        const offset = index * 82;
        const opacity = (0.32 + index * 0.16 + surge * 0.24) * (1 - exit * 0.75);

        return (
          <path
            key={index}
            d={`M -120 ${770 - offset} C 310 ${610 - offset}, 610 ${720 - offset}, 880 ${520 - offset} S 1370 ${280 - offset}, 2070 ${260 - offset}`}
            fill="none"
            stroke="url(#energyLine)"
            strokeWidth={3 + index + surge * 4}
            strokeLinecap="round"
            strokeDasharray="1900"
            strokeDashoffset={dash - index * 190}
            opacity={opacity}
            filter="url(#energyGlow)"
          />
        );
      })}
    </svg>
  );
};

const SystemWakeOverlay = ({ frame }: { frame: number }) => {
  const opacity = interpolate(frame, [0, 38, 210, 278], [0, 0.78, 0.9, 0.2], clamp);
  const sweep = (frame * 8) % 2300;

  return (
    <div className="system-wake-overlay" style={{ opacity }}>
      <div
        className="system-scanline"
        style={{
          transform: `translate3d(${sweep - 360}px, 0, 0) rotate(8deg)`,
        }}
      />
      <div className="system-grid" />
    </div>
  );
};

const GmvHero = ({ frame, fps }: { frame: number; fps: number }) => {
  const entrance = timed(frame, 54, 104, impactEase);
  const dominate = timed(frame, 108, 166, impactEase);
  const settle = timed(frame, 168, 205, easeInOut);
  const exit = timed(frame, 214, 266, easeInOut);
  const shock = pulse(frame, 116, 130, 156);
  const float = Math.sin(frame / 18) * 6;
  const burst = spring({
    frame: Math.max(0, frame - 112),
    fps,
    config: { damping: 12, mass: 0.8, stiffness: 130 },
    durationInFrames: 48,
  });

  const x = interpolate(entrance, [0, 1], [300, 760]) - exit * 270;
  const y = interpolate(entrance, [0, 1], [160, 320]) - dominate * 32 + settle * 12 + float;
  const scale = interpolate(entrance, [0, 1], [0.86, 1.48]) + dominate * 0.42 - exit * 0.7 + shock * 0.12;
  const opacity = entrance * (1 - exit * 0.92);
  const value = metricValue(frame);
  const valueText = Math.round(value).toLocaleString("en-US");
  const valueGlow = timed(frame, 82, 170, impactEase);

  return (
    <div className="gmv-hero-stage" style={{ opacity }}>
      <div
        className="gmv-aura"
        style={{
          transform: `translate3d(${x - 290}px, ${y - 260}px, 0) scale(${1 + dominate * 0.55 + shock * 0.3})`,
          opacity: entrance * (0.35 + dominate * 0.52),
        }}
      />
      <motion.div
        className="gmv-hero-card"
        style={{
          transform: `translate3d(${x}px, ${y}px, 0) scale(${scale})`,
          ["--hero-glow" as string]: `${28 + valueGlow * 58}px`,
          ["--hero-glow-alpha" as string]: 0.22 + valueGlow * 0.46,
        }}
      >
        <div className="gmv-hero-topline">
          <span className="gmv-pill">
            <Sparkles className="w-3.5 h-3.5" />
            AI Revenue Signal
          </span>
          <span className="gmv-status">LIVE</span>
        </div>

        <div className="gmv-hero-title">
          <div className="gmv-icon">
            <DollarSign className="w-6 h-6" />
          </div>
          <span>GMV</span>
        </div>

        <div className="gmv-value-row">
          <span className="gmv-currency">¥</span>
          <span className="gmv-value" style={{ transform: `scale(${1 + burst * 0.026})` }}>
            {valueText}
          </span>
          <span className="gmv-unit">万</span>
        </div>

        <div className="gmv-momentum">
          <TrendingUp className="w-4 h-4" />
          <span>Projected acceleration +268.9%</span>
        </div>

        <MiniEnergyChart frame={frame} />
      </motion.div>

      <div
        className="impact-ring"
        style={{
          transform: `translate3d(${x + 210}px, ${y + 118}px, 0) scale(${0.4 + shock * 2.8})`,
          opacity: shock * 0.9,
        }}
      />
      <div
        className="surge-label"
        style={{
          opacity: dominate * (1 - exit),
          transform: `translate3d(${x + 580}px, ${y + 46}px, 0)`,
        }}
      >
        <Zap className="w-4 h-4" />
        Autonomous growth engine online
      </div>
    </div>
  );
};

const CinematicVignette = ({ frame }: { frame: number }) => {
  const intensity = interpolate(frame, [0, 72, 140, 240, 300], [0.08, 0.18, 0.34, 0.2, 0.12], clamp);

  return (
    <div
      className="cinematic-vignette"
      style={{
        opacity: intensity,
      }}
    />
  );
};

const MiniEnergyChart = ({ frame }: { frame: number }) => {
  const draw = timed(frame, 104, 176, impactEase);
  const wave = Math.sin(frame / 8) * 8;

  return (
    <svg className="mini-energy-chart" viewBox="0 0 520 150" preserveAspectRatio="none">
      <defs>
        <linearGradient id="heroChart" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="rgba(59,130,246,0.1)" />
          <stop offset="58%" stopColor="rgba(59,130,246,0.85)" />
          <stop offset="100%" stopColor="rgba(34,211,238,1)" />
        </linearGradient>
        <filter id="heroChartGlow">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path d="M 0 122 C 70 112, 102 105, 150 94 S 242 78, 292 62 S 388 30, 520 18" fill="none" stroke="rgba(148,163,184,0.14)" strokeWidth="2" />
      <path
        d={`M 0 124 C 72 ${112 - wave * 0.2}, 106 ${104 - wave * 0.4}, 152 ${92 - wave * 0.3} S 242 ${78 - wave}, 292 ${62 - wave * 0.4} S 388 ${30 - wave * 0.7}, 520 ${18 - wave * 0.2}`}
        fill="none"
        stroke="url(#heroChart)"
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray="650"
        strokeDashoffset={650 - draw * 650}
        filter="url(#heroChartGlow)"
      />
      <path
        d="M 0 150 L 0 124 C 72 112, 106 104, 152 92 S 242 78, 292 62 S 388 30, 520 18 L 520 150 Z"
        fill="rgba(59,130,246,0.12)"
        opacity={draw}
      />
    </svg>
  );
};

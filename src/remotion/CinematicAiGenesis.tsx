import { BrainCircuit, CircleDollarSign, Database, LineChart, Package, RadioTower, ShoppingBag } from "lucide-react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export type CinematicAiGenesisProps = {
  title: string;
};

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const easeInOut = Easing.bezier(0.45, 0, 0.55, 1);
const gravityEase = Easing.bezier(0.15, 0.86, 0.12, 1);

const p = (frame: number, start: number, end: number, easing = easeOut) =>
  interpolate(frame, [start, end], [0, 1], { ...clamp, easing });

const metricLabels = ["ROI", "GMV", "CTR", "CVR", "AOV", "SKU", "LTV", "CPA", "库存", "物流", "订单", "投放"];

const platforms = [
  { label: "电商系统", metric: "GMV 7,740万", icon: ShoppingBag, x: 290, y: 330 },
  { label: "直播系统", metric: "CVR 13.12%", icon: RadioTower, x: 580, y: 610 },
  { label: "广告系统", metric: "ROI 3.82", icon: CircleDollarSign, x: 865, y: 270 },
  { label: "短视频平台", metric: "CTR +18.4%", icon: LineChart, x: 1190, y: 620 },
  { label: "供应链系统", metric: "SKU 18,240", icon: Package, x: 1430, y: 330 },
  { label: "财务系统", metric: "利润 +27.5%", icon: Database, x: 1565, y: 720 },
];

const insightNodes = [
  { label: "高CTR素材", value: "+18.4%", x: 520, y: 310 },
  { label: "晚间转化", value: "+9.7%", x: 720, y: 570 },
  { label: "ROI提升", value: "+12.6%", x: 1010, y: 420 },
  { label: "GMV增长", value: "+14.8%", x: 1290, y: 585 },
  { label: "预算重分配", value: "建议", x: 1190, y: 240 },
];

export const CinematicAiGenesis = ({ title }: CinematicAiGenesisProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const wake = p(frame, 0, 150, easeInOut);
  const river = p(frame, 120, 300, easeInOut);
  const absorb = p(frame, 250, 450, gravityEase);
  const unify = p(frame, 360, 610, easeInOut);
  const reason = p(frame, 540, 760, easeInOut);
  const collapse = p(frame, 720, 870, gravityEase);
  const coreBirth = p(frame, 830, 960, gravityEase);
  const typography = p(frame, 940, 1080, easeInOut);

  const driftX = Math.sin(frame / 96) * 34 - absorb * 26 + collapse * 80;
  const driftY = Math.cos(frame / 118) * 22 + river * 18 - collapse * 34;
  const zoom = 1 + wake * 0.05 + river * 0.12 + reason * 0.08 + collapse * 0.72;
  const coreGlow = spring({
    frame: Math.max(0, frame - 830),
    fps,
    config: { damping: 18, stiffness: 90, mass: 1 },
    durationInFrames: 110,
  });

  return (
    <AbsoluteFill className="ai-genesis-remotion">
      <div
        className="genesis-space"
        style={{
          transform: `translate3d(${driftX}px, ${driftY}px, 0) scale(${zoom})`,
          filter: `brightness(${0.72 + wake * 0.22 + coreBirth * 0.18}) saturate(${0.9 + river * 0.18})`,
        }}
      >
        <CosmicBackplate frame={frame} />
        <SleepingDataDust frame={frame} />
        <BusinessDataRivers frame={frame} />
        <PlatformConstellation frame={frame} />
        <UnifiedNetwork frame={frame} />
        <ReasoningField frame={frame} />
        <SingularityCollapse frame={frame} />
      </div>

      <AiCore frame={frame} glow={coreGlow} />
      <BrandTypography frame={frame} title={title} />

      <div
        className="genesis-vignette"
        style={{
          opacity: interpolate(frame, [0, 150, 620, 900, 1080], [0.72, 0.62, 0.5, 0.36, 0.58], clamp),
        }}
      />
    </AbsoluteFill>
  );
};

const CosmicBackplate = ({ frame }: { frame: number }) => {
  const breathe = 0.5 + Math.sin(frame / 90) * 0.5;

  return (
    <>
      <div
        className="genesis-ambient-orb genesis-ambient-orb-a"
        style={{
          transform: `translate3d(${420 + Math.sin(frame / 80) * 34}px, ${170 + Math.cos(frame / 110) * 24}px, 0) scale(${1 + breathe * 0.08})`,
        }}
      />
      <div
        className="genesis-ambient-orb genesis-ambient-orb-b"
        style={{
          transform: `translate3d(${1240 + Math.cos(frame / 92) * 38}px, ${620 + Math.sin(frame / 124) * 28}px, 0) scale(${1.08 - breathe * 0.06})`,
        }}
      />
      <div className="genesis-grid" />
    </>
  );
};

const SleepingDataDust = ({ frame }: { frame: number }) => {
  const wake = p(frame, 0, 150, easeInOut);
  const collapse = p(frame, 720, 870, gravityEase);

  return (
    <div className="genesis-dust-layer">
      {Array.from({ length: 120 }).map((_, index) => {
        const col = index % 16;
        const row = Math.floor(index / 16);
        const orbit = frame * (0.012 + (index % 7) * 0.002);
        const startX = 80 + col * 122 + Math.sin(index * 2.1) * 54;
        const startY = 70 + row * 124 + Math.cos(index * 1.7) * 46;
        const centerPull = collapse * (0.78 + (index % 5) * 0.035);
        const x = startX * (1 - centerPull) + 960 * centerPull + Math.sin(orbit + index) * (18 + wake * 42);
        const y = startY * (1 - centerPull) + 540 * centerPull + Math.cos(orbit + index) * (14 + wake * 36);
        const label = metricLabels[index % metricLabels.length];
        const opacity = (0.06 + wake * 0.28 + (index % 5) * 0.025) * (1 - collapse * 0.5);

        return (
          <span
            key={index}
            style={{
              left: x,
              top: y,
              opacity,
              transform: `scale(${0.62 + (index % 4) * 0.11 + wake * 0.18 + collapse * 1.2})`,
            }}
          >
            {index % 3 === 0 ? label : index % 3 === 1 ? `${(index * 37 + frame) % 997}.${index % 9}` : "•"}
          </span>
        );
      })}
    </div>
  );
};

const BusinessDataRivers = ({ frame }: { frame: number }) => {
  const river = p(frame, 120, 300, easeInOut);
  const absorb = p(frame, 250, 450, gravityEase);
  const collapse = p(frame, 720, 870, gravityEase);
  const dash = 2200 - river * 2200 + (frame * 3) % 260;

  return (
    <svg className="genesis-rivers" viewBox="0 0 1920 1080" preserveAspectRatio="none">
      <defs>
        <linearGradient id="genesisRiver" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="rgba(59,130,246,0)" />
          <stop offset="42%" stopColor="rgba(96,165,250,0.38)" />
          <stop offset="72%" stopColor="rgba(34,211,238,0.88)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </linearGradient>
        <filter id="genesisGlow">
          <feGaussianBlur stdDeviation={5 + absorb * 7} result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {Array.from({ length: 8 }).map((_, index) => {
        const y = 180 + index * 96;
        const bend = Math.sin(frame / 54 + index) * 34;
        const opacity = (0.18 + index * 0.035 + river * 0.34) * (1 - collapse * 0.75);
        const strokeWidth = 2.5 + (index % 3) * 1.2 + absorb * 2;

        return (
          <path
            key={index}
            d={`M -180 ${y + bend} C 260 ${y - 110 + bend}, 540 ${y + 95}, 880 ${y - 30} S 1360 ${540 - index * 40}, 2100 ${420 + index * 24}`}
            fill="none"
            stroke="url(#genesisRiver)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray="2200"
            strokeDashoffset={dash - index * 130}
            opacity={opacity}
            filter="url(#genesisGlow)"
          />
        );
      })}
    </svg>
  );
};

const PlatformConstellation = ({ frame }: { frame: number }) => {
  const appear = p(frame, 260, 390, easeInOut);
  const absorb = p(frame, 390, 540, gravityEase);
  const collapse = p(frame, 720, 870, gravityEase);

  return (
    <div className="platform-constellation">
      {platforms.map((platform, index) => {
        const local = p(frame, 270 + index * 12, 324 + index * 12, easeOut);
        const pull = Math.max(absorb * 0.76, collapse);
        const x = platform.x * (1 - pull) + 960 * pull + Math.sin(frame / 34 + index) * (12 + appear * 10);
        const y = platform.y * (1 - pull) + 540 * pull + Math.cos(frame / 40 + index) * (10 + appear * 8);
        const scale = 0.82 + local * 0.18 + absorb * 0.08 + collapse * 0.7;
        const Icon = platform.icon;

        return (
          <div
            key={platform.label}
            className="platform-node"
            style={{
              opacity: local * (1 - collapse * 0.82),
              transform: `translate3d(${x}px, ${y}px, 0) scale(${scale})`,
            }}
          >
            <div className="platform-icon">
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <div className="platform-label">{platform.label}</div>
              <div className="platform-metric">{platform.metric}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const UnifiedNetwork = ({ frame }: { frame: number }) => {
  const unify = p(frame, 360, 610, easeInOut);
  const reason = p(frame, 540, 760, easeInOut);
  const collapse = p(frame, 720, 870, gravityEase);
  const dash = 1700 - unify * 1700;

  return (
    <svg className="unified-network" viewBox="0 0 1920 1080" preserveAspectRatio="none" style={{ opacity: unify * (1 - collapse * 0.72) }}>
      <defs>
        <linearGradient id="unifiedLine" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="rgba(59,130,246,0)" />
          <stop offset="54%" stopColor="rgba(96,165,250,0.62)" />
          <stop offset="100%" stopColor="rgba(34,211,238,0.96)" />
        </linearGradient>
      </defs>
      {platforms.map((platform, index) => (
        <path
          key={platform.label}
          d={`M ${platform.x + 90} ${platform.y + 38} C ${760 + index * 18} ${360 + index * 28}, ${1120 - index * 20} ${640 - index * 18}, 960 540`}
          fill="none"
          stroke="url(#unifiedLine)"
          strokeWidth={2.5 + reason * 2.5}
          strokeLinecap="round"
          strokeDasharray="1700"
          strokeDashoffset={dash + index * 90}
          filter="url(#genesisGlow)"
        />
      ))}
      <circle cx="960" cy="540" r={54 + reason * 28} fill="none" stroke="rgba(34,211,238,0.52)" strokeWidth={2 + reason * 3} filter="url(#genesisGlow)" />
    </svg>
  );
};

const ReasoningField = ({ frame }: { frame: number }) => {
  const reason = p(frame, 540, 760, easeInOut);
  const collapse = p(frame, 720, 870, gravityEase);

  return (
    <div className="reasoning-field" style={{ opacity: reason * (1 - collapse * 0.62) }}>
      {insightNodes.map((node, index) => {
        const local = p(frame, 548 + index * 20, 608 + index * 20, easeOut);
        const x = node.x * (1 - collapse) + 960 * collapse;
        const y = node.y * (1 - collapse) + 540 * collapse;

        return (
          <div
            key={node.label}
            className="reasoning-node"
            style={{
              opacity: local,
              transform: `translate3d(${x}px, ${y}px, 0) scale(${0.86 + local * 0.16 + collapse * 0.6})`,
            }}
          >
            <span>{node.label}</span>
            <strong>{node.value}</strong>
          </div>
        );
      })}
      <PredictionGraph frame={frame} />
    </div>
  );
};

const PredictionGraph = ({ frame }: { frame: number }) => {
  const draw = p(frame, 590, 760, easeInOut);
  const collapse = p(frame, 720, 870, gravityEase);

  return (
    <svg className="prediction-graph" viewBox="0 0 720 300" style={{ opacity: draw * (1 - collapse) }}>
      <path d="M 20 240 C 120 230, 155 180, 245 192 S 370 218, 450 130 S 575 72, 700 54" fill="none" stroke="rgba(59,130,246,0.16)" strokeWidth="3" />
      <path
        d="M 20 240 C 120 230, 155 180, 245 192 S 370 218, 450 130 S 575 72, 700 54"
        fill="none"
        stroke="rgba(34,211,238,0.95)"
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray="860"
        strokeDashoffset={860 - draw * 860}
        filter="url(#genesisGlow)"
      />
      <path d="M 20 300 L 20 240 C 120 230, 155 180, 245 192 S 370 218, 450 130 S 575 72, 700 54 L 700 300 Z" fill="rgba(59,130,246,0.12)" opacity={draw} />
    </svg>
  );
};

const SingularityCollapse = ({ frame }: { frame: number }) => {
  const collapse = p(frame, 720, 870, gravityEase);
  const core = p(frame, 830, 960, gravityEase);

  return (
    <div className="singularity-collapse" style={{ opacity: collapse }}>
      {Array.from({ length: 72 }).map((_, index) => {
        const angle = index * 0.52 + frame * 0.012;
        const radius = (380 + (index % 12) * 34) * (1 - collapse * 0.88) + core * (70 + (index % 5) * 12);
        const x = 960 + Math.cos(angle) * radius;
        const y = 540 + Math.sin(angle) * radius * 0.62;
        const scale = 0.55 + (index % 5) * 0.1 + collapse * 0.8;

        return (
          <span
            key={index}
            style={{
              transform: `translate3d(${x}px, ${y}px, 0) scale(${scale}) rotate(${angle}rad)`,
              opacity: collapse * (0.28 + (index % 5) * 0.08),
            }}
          >
            {metricLabels[index % metricLabels.length]}
          </span>
        );
      })}
    </div>
  );
};

const AiCore = ({ frame, glow }: { frame: number; glow: number }) => {
  const core = p(frame, 830, 960, gravityEase);
  const typography = p(frame, 940, 1080, easeInOut);
  const breathe = 0.5 + Math.sin(frame / 22) * 0.5;

  return (
    <div
      className="ai-core"
      style={{
        opacity: core * (1 - typography * 0.16),
        transform: `translate3d(960px, 540px, 0) scale(${0.55 + core * 0.68 + glow * 0.08})`,
        ["--core-glow" as string]: `${70 + glow * 120 + breathe * 40}px`,
        ["--core-alpha" as string]: 0.28 + glow * 0.34,
      }}
    >
      <div className="ai-core-shell">
        <BrainCircuit className="w-16 h-16" />
      </div>
      <div className="ai-core-ring ai-core-ring-a" />
      <div className="ai-core-ring ai-core-ring-b" />
    </div>
  );
};

const BrandTypography = ({ frame, title }: { frame: number; title: string }) => {
  const typography = p(frame, 940, 1080, easeInOut);
  const chars = Array.from(title);

  return (
    <div className="brand-typography" style={{ opacity: typography }}>
      <div className="brand-particle-text">
        {chars.map((char, index) => {
          const local = Math.max(0, Math.min(1, (typography - index / Math.max(1, chars.length) * 0.42) / 0.34));
          const eased = 1 - Math.pow(1 - local, 3);
          const startX = Math.cos(index * 1.7) * (220 + (index % 5) * 28);
          const startY = Math.sin(index * 1.2) * (120 + (index % 4) * 20);

          return (
            <span
              key={`${char}-${index}`}
              style={{
                opacity: eased,
                transform: `translate3d(${startX * (1 - eased)}px, ${startY * (1 - eased)}px, 0) scale(${0.72 + eased * 0.28})`,
                textShadow: `0 0 ${eased * 26}px rgba(125, 211, 252, ${eased * 0.38})`,
              }}
            >
              {char}
            </span>
          );
        })}
      </div>
      <div
        className="brand-subtitle"
        style={{
          opacity: p(frame, 1010, 1080, easeInOut),
          transform: `translateY(${interpolate(frame, [1010, 1080], [16, 0], clamp)}px)`,
        }}
      >
        A new intelligence layer for the business universe
      </div>
    </div>
  );
};

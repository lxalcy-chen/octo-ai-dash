import {
  Archive,
  BarChart3,
  BrainCircuit,
  Check,
  ChevronRight,
  Clock3,
  Database,
  FileBarChart,
  GitBranch,
  LineChart,
  Megaphone,
  Package,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import { CSSProperties } from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const easeInOut = Easing.bezier(0.45, 0, 0.55, 1);
const glide = Easing.bezier(0.18, 0.94, 0.18, 1);

const t = (frame: number, start: number, end: number, easing = easeOut) =>
  interpolate(frame, [start, end], [0, 1], { ...clamp, easing });

const phaseOpacity = (frame: number, start: number, end: number, fade = 24) =>
  t(frame, start, start + fade, glide) * (1 - t(frame, end - fade, end, easeInOut));

const breathe = (frame: number, speed: number, amount: number, offset = 0) => Math.sin(frame / speed + offset) * amount;

const thinkingVariables = [
  { label: "流量", icon: BarChart3, x: -410, y: -168, color: "#2563eb" },
  { label: "利润", icon: TrendingUp, x: -190, y: -256, color: "#0ea5e9" },
  { label: "投流", icon: Megaphone, x: 146, y: -246, color: "#0284c7" },
  { label: "库存", icon: Package, x: 392, y: -146, color: "#1d4ed8" },
  { label: "订单", icon: FileBarChart, x: -330, y: 132, color: "#0891b2" },
  { label: "风险", icon: ShieldCheck, x: 336, y: 132, color: "#0f766e" },
];

const workflowTasks = [
  { label: "数据抓取", icon: Database },
  { label: "报表生成", icon: FileBarChart },
  { label: "风险识别", icon: ShieldCheck },
  { label: "自动提醒", icon: Clock3 },
  { label: "经营分析", icon: LineChart },
];

const memoryRecords = [
  { label: "历史销量", icon: LineChart, x: -470, y: -160, delay: 0 },
  { label: "投流结果", icon: Megaphone, x: -245, y: -244, delay: 12 },
  { label: "素材表现", icon: Target, x: 20, y: -268, delay: 24 },
  { label: "利润数据", icon: TrendingUp, x: 278, y: -226, delay: 36 },
  { label: "风险记录", icon: ShieldCheck, x: 474, y: -116, delay: 48 },
];

const capabilityNodes = [
  { label: "会思考", x: 0, y: -236, color: "#2563eb", icon: BrainCircuit },
  { label: "能执行", x: 260, y: -4, color: "#0284c7", icon: Zap },
  { label: "有记忆", x: 0, y: 226, color: "#1d4ed8", icon: Archive },
  { label: "懂进化", x: -260, y: -4, color: "#0891b2", icon: RefreshCw },
];

export const OctopusOfficialBrandOpening = () => {
  const frame = useCurrentFrame();

  const intro = phaseOpacity(frame, 0, 112, 22);
  const thinking = phaseOpacity(frame, 86, 226, 22);
  const executing = phaseOpacity(frame, 206, 352, 22);
  const memory = phaseOpacity(frame, 326, 496, 22);
  const evolving = phaseOpacity(frame, 464, 622, 22);
  const finale = t(frame, 570, 660, glide);

  const activeLabel =
    frame < 206 ? "会思考" : frame < 326 ? "能执行" : frame < 464 ? "有记忆" : frame < 570 ? "懂进化" : "";

  return (
    <AbsoluteFill style={styles.root}>
      <div
        style={{
          ...styles.backplate,
          transform: `translate3d(${breathe(frame, 120, 16)}px, ${breathe(frame, 150, 10, 1.2)}px, 0) scale(${1.04 + finale * 0.02})`,
        }}
      />
      <GridField frame={frame} />
      <SoftParticles frame={frame} />
      <EdgeStreams frame={frame} opacity={0.48 * (1 - finale * 0.2)} />

      <div style={styles.safeWorld}>
        <CapabilityLabel label={activeLabel} opacity={intro + thinking + executing + memory + evolving} />
        <AiCore frame={frame} opacity={(intro + thinking + executing + memory + evolving) * (1 - finale * 0.8)} />
        <ThinkingScene frame={frame} opacity={thinking} />
        <ExecutionScene frame={frame} opacity={executing} />
        <MemoryScene frame={frame} opacity={memory} />
        <EvolutionScene frame={frame} opacity={evolving} />
        <BrandFinale frame={frame} opacity={finale} />
      </div>

      <SubtitleSafetyWash />
      <div style={styles.topWash} />
      <div style={styles.vignette} />
    </AbsoluteFill>
  );
};

const CapabilityLabel = ({ label, opacity }: { label: string; opacity: number }) => (
  <div style={{ ...styles.capabilityLabel, opacity: label ? Math.min(1, opacity) : 0 }}>
    <Sparkles size={18} color="#2563eb" strokeWidth={1.8} />
    <span>{label}</span>
  </div>
);

const AiCore = ({ frame, opacity }: { frame: number; opacity: number }) => (
  <div style={{ ...styles.coreStage, opacity }}>
    <div
      style={{
        ...styles.coreAura,
        transform: `translate(-50%, -50%) scale(${1 + breathe(frame, 42, 0.04)})`,
      }}
    />
    <div style={{ ...styles.coreRing, transform: `translate(-50%, -50%) rotate(${frame * 0.12}deg)` }} />
    <div style={{ ...styles.coreGlass, transform: `translate(-50%, -50%) scale(${1 + breathe(frame, 34, 0.018)})` }}>
      <BrainCircuit size={42} color="#2563eb" strokeWidth={1.65} />
    </div>
  </div>
);

const ThinkingScene = ({ frame, opacity }: { frame: number; opacity: number }) => {
  const draw = t(frame, 116, 192, glide);
  const converge = t(frame, 172, 222, glide);
  const branch = t(frame, 130, 188, glide);

  return (
    <div style={{ ...styles.sceneLayer, opacity }}>
      <svg style={styles.actionSvg} viewBox="-960 -420 1920 780" preserveAspectRatio="none">
        <defs>
          <linearGradient id="thinkingPath" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="rgba(37,99,235,0.05)" />
            <stop offset="50%" stopColor="rgba(56,189,248,0.64)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.72)" />
          </linearGradient>
          <filter id="thinkingGlow">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {thinkingVariables.map((item, index) => {
          const sx = item.x * (1 - converge * 0.25);
          const sy = item.y * (1 - converge * 0.18);
          return (
            <path
              key={item.label}
              d={`M ${sx} ${sy} C ${sx * 0.7} ${sy * 0.65}, ${sx * 0.28} ${sy * 0.34}, 0 0`}
              fill="none"
              stroke="url(#thinkingPath)"
              strokeWidth={2.2}
              strokeDasharray="680"
              strokeDashoffset={680 - draw * 680 + index * 36 - frame * 1.4}
              filter="url(#thinkingGlow)"
              opacity={0.32 + draw * 0.52}
            />
          );
        })}
        {[0, 1, 2].map((index) => {
          const y = -76 + index * 76;
          const length = index === 1 ? 580 : 430;
          const local = Math.max(0, branch - index * 0.12);
          return (
            <path
              key={index}
              d={`M -120 0 C ${80 + index * 38} ${y}, ${250 + index * 68} ${y}, ${length} ${y * 0.64}`}
              fill="none"
              stroke={index === 1 ? "rgba(37,99,235,0.72)" : "rgba(125,211,252,0.38)"}
              strokeWidth={index === 1 ? 3.2 : 2}
              strokeDasharray="620"
              strokeDashoffset={620 - local * 620}
              filter="url(#thinkingGlow)"
            />
          );
        })}
      </svg>
      {thinkingVariables.map((item, index) => {
        const Icon = item.icon;
        const reveal = t(frame, 96 + index * 8, 138 + index * 8, glide);
        const x = item.x * (1 - converge * 0.25) + breathe(frame, 42 + index * 3, 5, index);
        const y = item.y * (1 - converge * 0.18) + breathe(frame, 48 + index * 2, 4, index);
        return (
          <div
            key={item.label}
            style={{
              ...styles.variableCard,
              opacity: reveal,
              transform: `translate3d(${x}px, ${y}px, 0) scale(${0.92 + reveal * 0.08})`,
              borderColor: hexToRgba(item.color, 0.22),
            }}
          >
            <Icon size={20} color={item.color} strokeWidth={1.8} />
            <span>{item.label}</span>
          </div>
        );
      })}
      <div style={{ ...styles.bestRoute, opacity: t(frame, 178, 218, glide), transform: `translate3d(360px, 42px, 0) scale(${0.94 + t(frame, 178, 218, glide) * 0.06})` }}>
        <Target size={24} color="#2563eb" />
        <span>最优路径</span>
      </div>
    </div>
  );
};

const ExecutionScene = ({ frame, opacity }: { frame: number; opacity: number }) => (
  <div style={{ ...styles.sceneLayer, opacity }}>
    <svg style={styles.actionSvg} viewBox="-960 -420 1920 780" preserveAspectRatio="none">
      <defs>
        <filter id="executeGlow">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path
        d="M -560 46 C -330 -68, -112 120, 104 32 S 390 -74, 620 54"
        fill="none"
        stroke="rgba(56,189,248,0.44)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="1460"
        strokeDashoffset={1460 - t(frame, 218, 330, glide) * 1460}
        filter="url(#executeGlow)"
      />
    </svg>
    <div style={styles.workflowRow}>
      {workflowTasks.map((task, index) => {
        const Icon = task.icon;
        const reveal = t(frame, 214 + index * 13, 246 + index * 13, glide);
        const progress = t(frame, 235 + index * 18, 278 + index * 18, glide);
        const done = t(frame, 268 + index * 16, 300 + index * 16, glide);
        const x = -570 + index * 285;
        const y = breathe(frame, 54 + index * 3, 6, index) + (index % 2 ? 34 : -18);
        return (
          <div
            key={task.label}
            style={{
              ...styles.taskNode,
              opacity: reveal,
              transform: `translate3d(${x}px, ${y}px, 0) scale(${0.92 + reveal * 0.08})`,
              boxShadow: done > 0.6 ? "0 22px 72px -48px rgba(37,99,235,0.82), 0 0 34px rgba(56,189,248,0.24)" : styles.taskNode.boxShadow,
            }}
          >
            <div style={{ ...styles.taskIcon, background: done > 0.6 ? "linear-gradient(135deg, #2563eb, #67e8f9)" : "rgba(239,248,255,0.92)" }}>
              {done > 0.65 ? <Check size={24} color="white" /> : <Icon size={22} color="#2563eb" strokeWidth={1.8} />}
            </div>
            <span>{task.label}</span>
            <div style={styles.progressRail}>
              <i style={{ ...styles.progressFill, transform: `scaleX(${progress})` }} />
            </div>
            <small>{done > 0.65 ? "已完成" : progress > 0.32 ? "执行中" : "待处理"}</small>
          </div>
        );
      })}
    </div>
  </div>
);

const MemoryScene = ({ frame, opacity }: { frame: number; opacity: number }) => {
  const archiveOpen = t(frame, 352, 410, glide);
  const recall = t(frame, 426, 486, glide);

  return (
    <div style={{ ...styles.sceneLayer, opacity }}>
      <div style={{ ...styles.memoryVault, opacity: archiveOpen, transform: `translate3d(-50%, -18px, 0) scale(${0.94 + archiveOpen * 0.06})` }}>
        <Archive size={34} color="#2563eb" strokeWidth={1.65} />
        <span>经营记忆层</span>
        <div style={styles.memoryStack}>
          {[0, 1, 2, 3].map((item) => (
            <i
              key={item}
              style={{
                ...styles.memoryStackLine,
                opacity: 0.2 + item * 0.13,
                transform: `translateY(${item * 12}px) scaleX(${1 - item * 0.08})`,
              }}
            />
          ))}
        </div>
      </div>
      {memoryRecords.map((record, index) => {
        const Icon = record.icon;
        const archive = t(frame, 342 + record.delay, 408 + record.delay, glide);
        const x = record.x * (1 - archive * 0.82);
        const y = record.y * (1 - archive * 0.72) + archive * 34;
        return (
          <div
            key={record.label}
            style={{
              ...styles.memoryRecord,
              opacity: t(frame, 336 + record.delay, 370 + record.delay, glide) * (1 - t(frame, 430 + record.delay, 464 + record.delay, easeInOut) * 0.24),
              transform: `translate3d(${x}px, ${y}px, 0) scale(${0.94 + archive * 0.04})`,
            }}
          >
            <Icon size={19} color="#2563eb" strokeWidth={1.8} />
            <span>{record.label}</span>
          </div>
        );
      })}
      <svg style={styles.actionSvg} viewBox="-960 -420 1920 780" preserveAspectRatio="none">
        <defs>
          <filter id="memoryGlow">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path
          d="M -210 52 C -80 -76, 72 -90, 234 24 S 452 138, 564 18"
          fill="none"
          stroke="rgba(37,99,235,0.58)"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeDasharray="920"
          strokeDashoffset={920 - recall * 920}
          filter="url(#memoryGlow)"
        />
      </svg>
      <div style={{ ...styles.recallPanel, opacity: recall, transform: `translate3d(428px, 130px, 0) scale(${0.94 + recall * 0.06})` }}>
        <Database size={22} color="#2563eb" />
        <span>调用历史经验</span>
      </div>
    </div>
  );
};

const EvolutionScene = ({ frame, opacity }: { frame: number; opacity: number }) => {
  const version = t(frame, 484, 586, glide);
  const chart = t(frame, 500, 610, glide);

  return (
    <div style={{ ...styles.sceneLayer, opacity }}>
      <div style={styles.versionRail}>
        {["V1", "V2", "V3"].map((label, index) => {
          const active = t(frame, 486 + index * 28, 526 + index * 28, glide);
          return (
            <div
              key={label}
              style={{
                ...styles.versionNode,
                opacity: active,
                transform: `translate3d(${-194 + index * 194}px, -178px, 0) scale(${0.9 + active * 0.1})`,
              }}
            >
              <RefreshCw size={18} color="#2563eb" strokeWidth={1.8} />
              <span>{label}</span>
            </div>
          );
        })}
      </div>
      <svg style={styles.actionSvg} viewBox="-960 -420 1920 780" preserveAspectRatio="none">
        <defs>
          <linearGradient id="evolveLine" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="rgba(37,99,235,0.16)" />
            <stop offset="60%" stopColor="rgba(56,189,248,0.86)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.78)" />
          </linearGradient>
          <filter id="evolveGlow">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path d="M -500 178 C -300 158, -146 76, 20 88 S 274 20, 496 -96" fill="none" stroke="rgba(37,99,235,0.12)" strokeWidth="8" strokeLinecap="round" />
        <path
          d="M -500 178 C -300 158, -146 76, 20 88 S 274 20, 496 -96"
          fill="none"
          stroke="url(#evolveLine)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray="1120"
          strokeDashoffset={1120 - chart * 1120}
          filter="url(#evolveGlow)"
        />
        {[0, 1, 2].map((index) => (
          <path
            key={index}
            d={`M ${-420 + index * 210} ${210 - index * 82} C ${-260 + index * 210} ${140 - index * 80}, ${-120 + index * 210} ${86 - index * 66}, ${20 + index * 210} ${58 - index * 64}`}
            fill="none"
            stroke="rgba(125,211,252,0.28)"
            strokeWidth="2"
            strokeDasharray="420"
            strokeDashoffset={420 - version * 420 + index * 40}
            filter="url(#evolveGlow)"
          />
        ))}
      </svg>
      {[
        { label: "ROI优化", x: -415, y: 238, value: "+18%" },
        { label: "利润改善", x: -82, y: 186, value: "+27%" },
        { label: "效率提升", x: 260, y: 86, value: "+42%" },
      ].map((item, index) => {
        const reveal = t(frame, 520 + index * 24, 560 + index * 24, glide);
        return (
          <div
            key={item.label}
            style={{
              ...styles.optimizationCard,
              opacity: reveal,
              transform: `translate3d(${item.x}px, ${item.y}px, 0) scale(${0.94 + reveal * 0.06})`,
            }}
          >
            <TrendingUp size={19} color="#2563eb" />
            <span>{item.label}</span>
            <strong>{item.value}</strong>
          </div>
        );
      })}
    </div>
  );
};

const BrandFinale = ({ frame, opacity }: { frame: number; opacity: number }) => {
  const logo = t(frame, 590, 642, glide);

  return (
    <div style={{ ...styles.logoStage, opacity }}>
      <svg style={styles.actionSvg} viewBox="-960 -420 1920 780" preserveAspectRatio="none">
        <defs>
          <filter id="finalGlow">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {capabilityNodes.map((node, index) => (
          <path
            key={node.label}
            d={`M ${node.x} ${node.y} C ${node.x * 0.62} ${node.y * 0.58}, ${node.x * 0.28} ${node.y * 0.24}, 0 0`}
            fill="none"
            stroke={hexToRgba(node.color, 0.44)}
            strokeWidth="2.5"
            strokeDasharray="620"
            strokeDashoffset={620 - opacity * 620 - frame * 1.2}
            filter="url(#finalGlow)"
          />
        ))}
      </svg>
      {capabilityNodes.map((node, index) => {
        const Icon = node.icon;
        const settle = t(frame, 570 + index * 8, 626 + index * 8, glide);
        return (
          <div
            key={node.label}
            style={{
              ...styles.finalCapability,
              opacity: opacity * (1 - logo * 0.28),
              transform: `translate3d(${node.x * (1 - settle * 0.28)}px, ${node.y * (1 - settle * 0.24)}px, 0) scale(${0.92 + settle * 0.08})`,
            }}
          >
            <Icon size={18} color={node.color} strokeWidth={1.8} />
            <span>{node.label}</span>
          </div>
        );
      })}
      <div
        style={{
          ...styles.logoHalo,
          opacity: logo,
          transform: `translate(-50%, -50%) scale(${0.88 + logo * 0.16})`,
        }}
      />
      <div
        style={{
          ...styles.logoRing,
          opacity: logo,
          transform: `translate(-50%, -50%) rotate(${frame * 0.08}deg) scale(${0.92 + logo * 0.08})`,
        }}
      />
      <div
        style={{
          ...styles.logoShell,
          opacity: logo,
          transform: `translate(-50%, -50%) scale(${interpolate(logo, [0, 1], [0.78, 1], clamp)})`,
          filter: `blur(${interpolate(logo, [0, 1], [12, 0], clamp)}px) drop-shadow(0 34px 62px rgba(37,99,235,0.24))`,
        }}
      >
        <Img src={staticFile("logo-transparent.png")} style={styles.logoImage} />
      </div>
    </div>
  );
};

const GridField = ({ frame }: { frame: number }) => (
  <div
    style={{
      ...styles.grid,
      transform: `translate3d(${-(frame % 96)}px, ${-(frame % 96)}px, 0)`,
    }}
  />
);

const SoftParticles = ({ frame }: { frame: number }) => (
  <div style={styles.particleLayer}>
    {Array.from({ length: 48 }).map((_, index) => {
      const x = 110 + (index % 12) * 154 + breathe(frame, 56 + (index % 5) * 8, 18, index);
      const y = 92 + Math.floor(index / 12) * 158 + ((frame * (0.16 + (index % 4) * 0.035) + index * 23) % 72);
      const bottomFade = y > 840 ? 0.2 : 1;
      return (
        <span
          key={index}
          style={{
            ...styles.particle,
            left: x,
            top: y,
            width: 3 + (index % 3),
            height: 3 + (index % 3),
            opacity: (0.12 + (index % 4) * 0.04) * bottomFade,
          }}
        />
      );
    })}
  </div>
);

const EdgeStreams = ({ frame, opacity }: { frame: number; opacity: number }) => (
  <svg style={{ ...styles.streamLayer, opacity }} viewBox="0 0 1920 1080" preserveAspectRatio="none">
    <defs>
      <linearGradient id="edgeStream" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0%" stopColor="rgba(59,130,246,0)" />
        <stop offset="50%" stopColor="rgba(125,211,252,0.56)" />
        <stop offset="100%" stopColor="rgba(255,255,255,0)" />
      </linearGradient>
      <filter id="edgeGlow">
        <feGaussianBlur stdDeviation="6" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    {[0, 1, 2, 3].map((line) => (
      <path
        key={line}
        d={`M ${line % 2 ? 2020 : -80} ${170 + line * 112} C ${line % 2 ? 1540 : 380} ${120 + line * 72}, ${line % 2 ? 1260 : 660} ${470 - line * 28}, 960 ${430 + line * 30}`}
        fill="none"
        stroke="url(#edgeStream)"
        strokeWidth={2.2 + line * 0.25}
        strokeLinecap="round"
        strokeDasharray="1520"
        strokeDashoffset={1520 - t(frame, 16, 106, glide) * 1520 + line * 140 - frame * 1.8}
        filter="url(#edgeGlow)"
      />
    ))}
  </svg>
);

const SubtitleSafetyWash = () => <div style={styles.subtitleWash} />;

const hexToRgba = (hex: string, alpha: number) => {
  const clean = hex.replace("#", "");
  const value = Number.parseInt(clean, 16);
  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const baseCard: CSSProperties = {
  position: "absolute",
  left: "50%",
  top: "50%",
  border: "1px solid rgba(59,130,246,0.16)",
  background: "linear-gradient(145deg, rgba(255,255,255,0.82), rgba(239,248,255,0.58))",
  backdropFilter: "blur(18px)",
  boxShadow: "0 22px 78px -58px rgba(37,99,235,0.72), inset 0 1px 0 rgba(255,255,255,0.9)",
  color: "#1e3a8a",
  fontWeight: 760,
  letterSpacing: 0,
  willChange: "transform, opacity",
};

const styles: Record<string, CSSProperties> = {
  root: {
    overflow: "hidden",
    background: "#f8fcff",
    fontFamily: '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", Inter, system-ui, sans-serif',
  },
  backplate: {
    position: "absolute",
    inset: "-12%",
    background:
      "radial-gradient(circle at 50% 40%, rgba(255,255,255,0.96) 0%, rgba(219,234,254,0.74) 24%, transparent 49%), radial-gradient(circle at 24% 22%, rgba(147,197,253,0.36), transparent 31%), radial-gradient(circle at 78% 66%, rgba(103,232,249,0.28), transparent 33%), linear-gradient(135deg, #ffffff 0%, #eff8ff 46%, #dff3ff 100%)",
    willChange: "transform",
  },
  safeWorld: {
    position: "absolute",
    left: 0,
    top: 0,
    width: 1920,
    height: 860,
    overflow: "visible",
    perspective: 1300,
    pointerEvents: "none",
  },
  sceneLayer: {
    position: "absolute",
    left: "50%",
    top: 420,
    width: 1,
    height: 1,
    pointerEvents: "none",
  },
  capabilityLabel: {
    position: "absolute",
    left: "50%",
    top: 92,
    transform: "translateX(-50%)",
    height: 46,
    minWidth: 146,
    padding: "0 22px",
    borderRadius: 999,
    border: "1px solid rgba(59,130,246,0.18)",
    background: "rgba(255,255,255,0.7)",
    backdropFilter: "blur(18px)",
    boxShadow: "0 18px 70px -54px rgba(37,99,235,0.72), inset 0 1px 0 rgba(255,255,255,0.9)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    color: "#1d4ed8",
    fontSize: 22,
    fontWeight: 780,
  },
  coreStage: {
    position: "absolute",
    left: "50%",
    top: 420,
    width: 1,
    height: 1,
  },
  coreAura: {
    position: "absolute",
    left: 0,
    top: 0,
    width: 470,
    height: 470,
    borderRadius: 999,
    background: "radial-gradient(circle, rgba(255,255,255,0.96) 0%, rgba(125,211,252,0.42) 26%, rgba(59,130,246,0.18) 50%, transparent 72%)",
    filter: "blur(18px)",
    mixBlendMode: "screen",
  },
  coreRing: {
    position: "absolute",
    left: 0,
    top: 0,
    width: 246,
    height: 246,
    borderRadius: 999,
    border: "1px solid rgba(37,99,235,0.22)",
    borderTopColor: "rgba(255,255,255,0.82)",
    boxShadow: "0 0 80px rgba(56,189,248,0.14), inset 0 0 46px rgba(59,130,246,0.08)",
  },
  coreGlass: {
    position: "absolute",
    left: 0,
    top: 0,
    width: 128,
    height: 128,
    borderRadius: 999,
    border: "1px solid rgba(59,130,246,0.2)",
    background: "linear-gradient(145deg, rgba(255,255,255,0.92), rgba(219,234,254,0.58))",
    backdropFilter: "blur(18px)",
    boxShadow: "0 0 56px rgba(56,189,248,0.24), 0 26px 82px -56px rgba(37,99,235,0.72)",
    display: "grid",
    placeItems: "center",
  },
  actionSvg: {
    position: "absolute",
    left: -960,
    top: -390,
    width: 1920,
    height: 780,
    overflow: "visible",
    pointerEvents: "none",
  },
  variableCard: {
    ...baseCard,
    width: 126,
    height: 62,
    marginLeft: -63,
    marginTop: -31,
    borderRadius: 20,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    fontSize: 18,
  },
  bestRoute: {
    ...baseCard,
    width: 150,
    height: 58,
    marginLeft: -75,
    marginTop: -29,
    borderRadius: 22,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    color: "#2563eb",
    fontSize: 18,
  },
  workflowRow: {
    position: "absolute",
    left: 0,
    top: 0,
  },
  taskNode: {
    ...baseCard,
    width: 156,
    height: 156,
    marginLeft: -78,
    marginTop: -78,
    borderRadius: 26,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    fontSize: 17,
  },
  taskIcon: {
    width: 48,
    height: 48,
    borderRadius: 18,
    display: "grid",
    placeItems: "center",
    border: "1px solid rgba(59,130,246,0.12)",
  },
  progressRail: {
    width: 96,
    height: 5,
    borderRadius: 999,
    overflow: "hidden",
    background: "rgba(59,130,246,0.1)",
  },
  progressFill: {
    display: "block",
    width: "100%",
    height: "100%",
    borderRadius: 999,
    background: "linear-gradient(90deg, #2563eb, #67e8f9)",
    transformOrigin: "left center",
  },
  memoryVault: {
    ...baseCard,
    width: 268,
    height: 172,
    marginLeft: -134,
    marginTop: -86,
    borderRadius: 32,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    fontSize: 20,
  },
  memoryStack: {
    position: "absolute",
    left: 52,
    right: 52,
    bottom: 28,
    height: 48,
  },
  memoryStackLine: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 7,
    borderRadius: 999,
    background: "linear-gradient(90deg, rgba(37,99,235,0.18), rgba(56,189,248,0.44), rgba(255,255,255,0.66))",
    transformOrigin: "center",
  },
  memoryRecord: {
    ...baseCard,
    width: 142,
    height: 58,
    marginLeft: -71,
    marginTop: -29,
    borderRadius: 20,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    fontSize: 16,
  },
  recallPanel: {
    ...baseCard,
    width: 178,
    height: 58,
    marginLeft: -89,
    marginTop: -29,
    borderRadius: 22,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    color: "#2563eb",
    fontSize: 17,
  },
  versionRail: {
    position: "absolute",
    left: 0,
    top: 0,
  },
  versionNode: {
    ...baseCard,
    width: 112,
    height: 52,
    marginLeft: -56,
    marginTop: -26,
    borderRadius: 999,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    color: "#2563eb",
    fontSize: 18,
  },
  optimizationCard: {
    ...baseCard,
    width: 160,
    height: 70,
    marginLeft: -80,
    marginTop: -35,
    borderRadius: 22,
    display: "grid",
    gridTemplateColumns: "26px 1fr",
    gridTemplateRows: "1fr 1fr",
    alignItems: "center",
    columnGap: 8,
    padding: "0 18px",
    fontSize: 15,
  },
  finalCapability: {
    ...baseCard,
    width: 128,
    height: 48,
    marginLeft: -64,
    marginTop: -24,
    borderRadius: 999,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    fontSize: 16,
  },
  logoStage: {
    position: "absolute",
    left: "50%",
    top: 420,
    width: 1,
    height: 1,
  },
  logoHalo: {
    position: "absolute",
    left: 0,
    top: 0,
    width: 590,
    height: 590,
    borderRadius: 999,
    background: "radial-gradient(circle, rgba(255,255,255,0.94) 0%, rgba(125,211,252,0.32) 33%, rgba(59,130,246,0.14) 56%, transparent 74%)",
    filter: "blur(22px)",
    mixBlendMode: "screen",
  },
  logoRing: {
    position: "absolute",
    left: 0,
    top: 0,
    width: 506,
    height: 506,
    borderRadius: 999,
    border: "1px solid rgba(56,189,248,0.36)",
    borderTopColor: "rgba(255,255,255,0.72)",
    boxShadow: "0 0 92px rgba(56,189,248,0.15), inset 0 0 70px rgba(59,130,246,0.08)",
  },
  logoShell: {
    position: "absolute",
    left: 0,
    top: 0,
    width: 330,
    height: 330,
    display: "grid",
    placeItems: "center",
    willChange: "transform, filter, opacity",
  },
  logoImage: {
    width: "100%",
    height: "100%",
    objectFit: "contain",
  },
  grid: {
    position: "absolute",
    inset: "-12%",
    opacity: 0.38,
    backgroundImage:
      "linear-gradient(rgba(59,130,246,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(14,165,233,0.055) 1px, transparent 1px)",
    backgroundSize: "96px 96px",
    maskImage: "radial-gradient(circle at 50% 39%, black 0%, rgba(0,0,0,0.4) 44%, transparent 78%)",
  },
  particleLayer: {
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
    mixBlendMode: "multiply",
  },
  particle: {
    position: "absolute",
    borderRadius: 999,
    background: "#38bdf8",
    boxShadow: "0 0 18px rgba(56,189,248,0.5)",
  },
  streamLayer: {
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
    mixBlendMode: "screen",
  },
  subtitleWash: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 760,
    height: 320,
    background: "linear-gradient(180deg, rgba(255,255,255,0), rgba(255,255,255,0.48) 42%, rgba(255,255,255,0.78))",
    pointerEvents: "none",
  },
  topWash: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    height: 108,
    background: "linear-gradient(180deg, rgba(255,255,255,0.48), rgba(255,255,255,0))",
    pointerEvents: "none",
  },
  vignette: {
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
    background:
      "radial-gradient(circle at 50% 39%, transparent 0%, transparent 55%, rgba(30,64,175,0.13) 100%), linear-gradient(180deg, rgba(255,255,255,0.08), transparent 26%, transparent 76%, rgba(255,255,255,0.28))",
  },
};

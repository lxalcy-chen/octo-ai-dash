import { motion } from "framer-motion";
import {
  Activity,
  BrainCircuit,
  CircleDollarSign,
  Database,
  LineChart,
  PackageSearch,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import type { CSSProperties } from "react";
import { MemoryRouter } from "react-router-dom";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Dashboard } from "@/components/octopus/Dashboard";
import { SideNav } from "@/components/octopus/SideNav";
import { TopBar } from "@/components/octopus/TopBar";

export type CinematicMultiAgentCollaborationProps = {
  title: string;
};

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const easeInOut = Easing.bezier(0.45, 0, 0.55, 1);
const agentEase = Easing.bezier(0.18, 0.94, 0.18, 1);

const p = (frame: number, start: number, end: number, easing = easeOut) =>
  interpolate(frame, [start, end], [0, 1], { ...clamp, easing });

const agentRoles = [
  {
    key: "roi",
    name: "ROI Agent",
    label: "ROI分析",
    value: "策略回算",
    icon: LineChart,
    x: 455,
    y: 300,
    color: "217 91% 60%",
    route: "M 520 356 C 660 270, 800 280, 940 372",
  },
  {
    key: "finance",
    name: "Finance Agent",
    label: "财务Agent",
    value: "利润重算",
    icon: CircleDollarSign,
    x: 1125,
    y: 294,
    color: "199 89% 58%",
    route: "M 1138 370 C 1005 476, 880 520, 720 615",
  },
  {
    key: "growth",
    name: "Growth Agent",
    label: "投流Agent",
    value: "预算调度",
    icon: Target,
    x: 410,
    y: 690,
    color: "142 71% 45%",
    route: "M 490 708 C 650 610, 820 610, 1002 704",
  },
  {
    key: "inventory",
    name: "Inventory Agent",
    label: "库存Agent",
    value: "供需校准",
    icon: PackageSearch,
    x: 1255,
    y: 682,
    color: "258 90% 66%",
    route: "M 1240 690 C 1100 592, 980 500, 940 372",
  },
];

const workBeats = [
  { label: "ROI自动分析", x: 430, y: 275, start: 124 },
  { label: "投流重新分析", x: 760, y: 425, start: 156 },
  { label: "财务自动重算", x: 1120, y: 294, start: 188 },
];

const finalText = "AI员工，正在重新定义商业效率。";

export const CinematicMultiAgentCollaboration = ({ title }: CinematicMultiAgentCollaborationProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const intro = p(frame, 0, 58, easeInOut);
  const emergence = p(frame, 58, 120, agentEase);
  const working = p(frame, 118, 210, agentEase);
  const collaboration = p(frame, 208, 330, agentEase);
  const takeover = p(frame, 328, 450, agentEase);
  const crescendo = p(frame, 448, 540, agentEase);
  const finale = p(frame, 538, 600, agentEase);

  const scale = 1.88 - crescendo * 0.4 - finale * 0.12;
  const x = -575 + intro * 32 + working * -44 + crescendo * 176 + Math.sin(frame / 72) * 7;
  const y = -76 + intro * 12 + collaboration * -32 + crescendo * 36 + Math.cos(frame / 84) * 6;
  const blur = emergence * 0.4 + collaboration * 0.8 + takeover * 1.4 - crescendo * 0.75 - finale * 0.15;
  const saturation = 1.08 + takeover * 0.08 + crescendo * 0.04;

  return (
    <AbsoluteFill className="bg-background overflow-hidden cinematic-remotion multi-agent-remotion">
      <MultiAgentBackplate frame={frame} />
      <AgentDataAtmosphere frame={frame} />

      <motion.div
        className="multi-agent-dashboard-source"
        style={{
          opacity: intro,
          transform: `translate3d(${x}px, ${y}px, 0) scale(${scale})`,
          filter: `blur(${Math.max(0, blur)}px) saturate(${saturation}) brightness(${0.98 + takeover * 0.04})`,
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

      <ImmersiveWorkbench frame={frame} />
      <ActivationFields frame={frame} />
      <PrimaryAgentJourney frame={frame} fps={fps} />
      <AgentCollaborationLayer frame={frame} fps={fps} />
      <SystemTakeoverLayer frame={frame} />
      <CrescendoControlCenter frame={frame} />
      <MultiAgentFinale frame={frame} title={title} />

      <div
        className="cinematic-title-chip multi-agent-title-chip"
        style={{
          opacity: interpolate(frame, [0, 28, 514, 552], [0, 1, 1, 0], clamp),
          transform: `translateY(${interpolate(frame, [0, 28], [12, 0], clamp)}px)`,
        }}
      >
        {title}
      </div>
      <div
        className="cinematic-vignette multi-agent-vignette"
        style={{
          opacity: interpolate(frame, [0, 72, 210, 390, 540, 600], [0.08, 0.16, 0.24, 0.28, 0.18, 0.1], clamp),
        }}
      />
    </AbsoluteFill>
  );
};

const MultiAgentBackplate = ({ frame }: { frame: number }) => (
  <div
    className="multi-agent-backplate"
    style={{
      transform: `translate3d(${Math.sin(frame / 96) * 18}px, ${Math.cos(frame / 110) * 14}px, 0) scale(${1.08 + Math.sin(frame / 180) * 0.012})`,
    }}
  />
);

const AgentDataAtmosphere = ({ frame }: { frame: number }) => {
  const labels = ["ROI", "GMV", "CTR", "利润", "库存", "投流", "转化", "风险"];
  return (
    <div className="multi-agent-data-atmosphere">
      {Array.from({ length: 48 }).map((_, index) => {
        const col = index % 9;
        const row = Math.floor(index / 9);
        const drift = (frame * (0.2 + (index % 4) * 0.015) + index * 17) % 180;
        return (
          <span
            key={index}
            style={{
              left: 120 + col * 205 + Math.sin((frame + index * 19) / 64) * 24,
              top: 980 - row * 164 - drift,
              opacity: 0.08 + (index % 5) * 0.025,
              transform: `scale(${0.8 + (index % 3) * 0.12})`,
            }}
          >
            {labels[index % labels.length]}
          </span>
        );
      })}
    </div>
  );
};

const ImmersiveWorkbench = ({ frame }: { frame: number }) => {
  const intro = p(frame, 0, 58, easeInOut);
  const agent = p(frame, 60, 125, agentEase);
  const fade = p(frame, 436, 520, easeInOut);
  const chartDraw = p(frame, 18, 78, agentEase);
  const roiPulse = 0.5 + Math.sin(frame / 18) * 0.5;

  return (
    <div className="immersive-workbench" style={{ opacity: intro * (1 - fade * 0.22) }}>
      <div
        className="workbench-card workbench-card-gmv"
        style={{
          transform: `translate3d(${320 - agent * 22}px, ${176 - agent * 10 + Math.sin(frame / 34) * 4}px, 0) scale(${0.94 + intro * 0.06})`,
        }}
      >
        <span>GMV / 成交额</span>
        <strong>¥ 12,850 万</strong>
        <em>+14.3% 较上周期</em>
      </div>
      <div
        className="workbench-card workbench-card-roi"
        style={{
          transform: `translate3d(${820 + agent * 16}px, ${150 + Math.cos(frame / 31) * 4}px, 0) scale(${0.94 + intro * 0.06})`,
          ["--workbench-pulse" as string]: `${28 + roiPulse * 34}px`,
        } as CSSProperties}
      >
        <span>ROI</span>
        <strong>3.82</strong>
        <em>AI正在监测波动</em>
      </div>
      <div
        className="workbench-card workbench-card-ai"
        style={{
          transform: `translate3d(${1215 - agent * 18}px, ${390 + Math.sin(frame / 38) * 5}px, 0) scale(${0.94 + intro * 0.06})`,
        }}
      >
        <span>AI模块</span>
        <strong>自动经营</strong>
        <em>4个Agent在线协同</em>
      </div>
      <svg className="workbench-chart" viewBox="0 0 780 300" preserveAspectRatio="none">
        <defs>
          <linearGradient id="workbenchArea" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="rgba(59,130,246,0.26)" />
            <stop offset="100%" stopColor="rgba(59,130,246,0)" />
          </linearGradient>
          <filter id="workbenchGlow">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path d="M 28 236 C 110 180, 168 154, 245 165 C 340 178, 398 98, 492 112 C 598 128, 632 78, 744 58" fill="none" stroke="rgba(37,99,235,0.82)" strokeWidth="7" strokeLinecap="round" strokeDasharray="1100" strokeDashoffset={1100 - chartDraw * 1100} filter="url(#workbenchGlow)" />
        <path d="M 28 236 C 110 180, 168 154, 245 165 C 340 178, 398 98, 492 112 C 598 128, 632 78, 744 58 L 744 286 L 28 286 Z" fill="url(#workbenchArea)" opacity={0.2 + chartDraw * 0.65} />
        {[120, 245, 398, 492, 632, 744].map((cx, index) => (
          <circle key={cx} cx={cx} cy={[176, 165, 118, 112, 84, 58][index]} r={4 + chartDraw * 4} fill="rgba(255,255,255,0.92)" stroke="rgba(59,130,246,0.76)" strokeWidth="3" filter="url(#workbenchGlow)" opacity={chartDraw} />
        ))}
      </svg>
    </div>
  );
};

const PrimaryAgentJourney = ({ frame, fps }: { frame: number; fps: number }) => {
  const appear = p(frame, 62, 120, agentEase);
  const work = p(frame, 120, 210, agentEase);
  const fade = p(frame, 214, 250, easeInOut);
  const pulse = spring({
    frame: Math.max(0, frame - 66),
    fps,
    config: { damping: 15, stiffness: 108, mass: 0.85 },
    durationInFrames: 58,
  });

  const route = [
    [945, 440],
    [485, 310],
    [730, 555],
    [1120, 330],
  ];
  const section = Math.min(route.length - 2, Math.floor(work * (route.length - 1)));
  const local = work * (route.length - 1) - section;
  const eased = 1 - Math.pow(1 - local, 2.5);
  const [x1, y1] = route[section];
  const [x2, y2] = route[section + 1];
  const x = (x1 + (x2 - x1) * eased) * appear + 945 * (1 - appear);
  const y = (y1 + (y2 - y1) * eased) * appear + 440 * (1 - appear) + Math.sin(frame / 18) * 8;

  return (
    <div className="primary-agent-layer" style={{ opacity: appear * (1 - fade * 0.55) }}>
      <AgentMascot
        x={x}
        y={y}
        scale={1.25 + pulse * 0.14}
        label="AI Employee"
        role="业务分析中"
        color="217 91% 60%"
        frame={frame}
        icon={BrainCircuit}
      />
      <div
        className="agent-emergence-aura"
        style={{
          transform: `translate3d(${x - 255}px, ${y - 255}px, 0) scale(${0.82 + appear * 0.18})`,
          opacity: appear * (1 - fade),
        }}
      />
      <svg className="primary-agent-trail" viewBox="0 0 1920 1080" preserveAspectRatio="none">
        <defs>
          <linearGradient id="agentTrail" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="rgba(59,130,246,0)" />
            <stop offset="60%" stopColor="rgba(125,211,252,0.62)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.82)" />
          </linearGradient>
          <filter id="agentTrailGlow">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path
          d="M 945 440 C 780 305, 610 262, 485 310 C 600 470, 640 552, 730 555 C 875 548, 1010 420, 1120 330"
          fill="none"
          stroke="url(#agentTrail)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray="1120"
          strokeDashoffset={1120 - work * 1120}
          filter="url(#agentTrailGlow)"
          opacity={appear}
        />
      </svg>
    </div>
  );
};

const ActivationFields = ({ frame }: { frame: number }) => (
  <div className="agent-activation-fields">
    {workBeats.map((beat) => {
      const active = p(frame, beat.start, beat.start + 38, agentEase);
      const fade = p(frame, beat.start + 58, beat.start + 92, easeInOut);
      const opacity = active * (1 - fade);
      return (
        <div
          key={beat.label}
          className="agent-activation-ring"
          style={{
            opacity,
            transform: `translate3d(${beat.x}px, ${beat.y}px, 0) scale(${0.74 + active * 0.32})`,
          }}
        >
          <span>{beat.label}</span>
          <i />
        </div>
      );
    })}
  </div>
);

const AgentCollaborationLayer = ({ frame, fps }: { frame: number; fps: number }) => {
  const active = p(frame, 210, 330, agentEase);
  const exit = p(frame, 438, 500, easeInOut);

  return (
    <div className="agent-collaboration-layer" style={{ opacity: active * (1 - exit * 0.18) }}>
      <svg className="agent-collab-network" viewBox="0 0 1920 1080" preserveAspectRatio="none">
        <defs>
          <filter id="collabGlow">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          {agentRoles.map((role) => (
            <linearGradient key={role.key} id={`agentLine-${role.key}`} x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stopColor={`hsl(${role.color} / 0)`} />
              <stop offset="50%" stopColor={`hsl(${role.color} / 0.72)`} />
              <stop offset="100%" stopColor="rgba(255,255,255,0.86)" />
            </linearGradient>
          ))}
        </defs>
        {agentRoles.map((role, index) => (
          <path
            key={role.key}
            d={role.route}
            fill="none"
            stroke={`url(#agentLine-${role.key})`}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="760"
            strokeDashoffset={760 - active * 760 + index * 64}
            filter="url(#collabGlow)"
          />
        ))}
        {agentRoles.map((from, index) => {
          const to = agentRoles[(index + 1) % agentRoles.length];
          return (
            <path
              key={`${from.key}-${to.key}`}
              d={`M ${from.x + 92} ${from.y + 84} C 760 ${520 + index * 22}, 1050 ${480 - index * 28}, ${to.x + 92} ${to.y + 84}`}
              fill="none"
              stroke="rgba(125,211,252,0.36)"
              strokeWidth="2"
              strokeDasharray="12 18"
              filter="url(#collabGlow)"
            />
          );
        })}
        {Array.from({ length: 18 }).map((_, index) => {
          const from = agentRoles[index % agentRoles.length];
          const to = agentRoles[(index + 2) % agentRoles.length];
          const flow = (frame * 0.014 + index * 0.12) % 1;
          const x = from.x + 96 + (to.x - from.x) * flow + Math.sin(frame / 9 + index) * 16;
          const y = from.y + 86 + (to.y - from.y) * flow + Math.cos(frame / 10 + index) * 14;
          return <circle key={index} cx={x} cy={y} r={3 + (index % 3)} fill="rgba(255,255,255,0.9)" filter="url(#collabGlow)" />;
        })}
      </svg>

      {agentRoles.map((role, index) => {
        const reveal = p(frame, 218 + index * 13, 278 + index * 13, agentEase);
        return (
          <AgentMascot
            key={role.key}
            x={role.x}
            y={role.y + Math.sin(frame / 22 + index) * 8}
            scale={0.84 + reveal * 0.28}
            label={role.label}
            role={role.value}
            color={role.color}
            frame={frame + index * 17}
            icon={role.icon}
            opacity={reveal}
            fps={fps}
          />
        );
      })}
    </div>
  );
};

const SystemTakeoverLayer = ({ frame }: { frame: number }) => {
  const active = p(frame, 330, 450, agentEase);
  const fade = p(frame, 510, 548, easeInOut);
  const panels = [
    { title: "ROI自动分析", value: "完成", x: 315, y: 212, icon: LineChart },
    { title: "风险自动预警", value: "3项已识别", x: 1130, y: 210, icon: Zap },
    { title: "AI建议生成", value: "预算重配", x: 290, y: 710, icon: Sparkles },
    { title: "财务自动重算", value: "利润校准", x: 1160, y: 708, icon: CircleDollarSign },
  ];

  return (
    <div className="takeover-layer" style={{ opacity: active * (1 - fade * 0.38) }}>
      {panels.map((panel, index) => {
        const reveal = p(frame, 340 + index * 12, 392 + index * 12, agentEase);
        const Icon = panel.icon;
        return (
          <div
            key={panel.title}
            className="takeover-panel"
            style={{
              transform: `translate3d(${panel.x}px, ${panel.y}px, 0) scale(${0.88 + reveal * 0.12})`,
              opacity: active * reveal,
            }}
          >
            <div className="takeover-panel-icon">
              <Icon className="w-5 h-5" />
            </div>
            <span>{panel.title}</span>
            <strong>{panel.value}</strong>
            <i style={{ transform: `scaleX(${reveal})` }} />
          </div>
        );
      })}
      <svg className="takeover-routing-svg" viewBox="0 0 1920 1080" preserveAspectRatio="none">
        <defs>
          <filter id="takeoverAgentGlow">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {[
          "M 470 295 C 690 360, 810 415, 960 540 C 1100 650, 1230 690, 1360 735",
          "M 1300 292 C 1130 350, 1010 430, 960 540 C 870 650, 710 700, 455 750",
          "M 450 758 C 680 710, 820 650, 960 540 C 1120 420, 1225 345, 1310 292",
        ].map((d, index) => (
          <path
            key={d}
            d={d}
            fill="none"
            stroke="rgba(96,165,250,0.48)"
            strokeWidth={3 + index}
            strokeLinecap="round"
            strokeDasharray="1180"
            strokeDashoffset={1180 - active * 1180 + index * 110}
            filter="url(#takeoverAgentGlow)"
          />
        ))}
      </svg>
    </div>
  );
};

const CrescendoControlCenter = ({ frame }: { frame: number }) => {
  const active = p(frame, 450, 540, agentEase);
  const exit = p(frame, 540, 588, easeInOut);

  return (
    <div className="agent-crescendo" style={{ opacity: active * (1 - exit * 0.45) }}>
      <div
        className="agent-control-core"
        style={{
          transform: `translate3d(760px, 360px, 0) scale(${0.86 + active * 0.14 + Math.sin(frame / 18) * 0.012})`,
        }}
      >
        <div className="agent-control-icon">
          <BrainCircuit className="w-9 h-9" />
        </div>
        <span>AI Operating Center</span>
        <strong>多Agent协同经营中</strong>
        <div className="agent-control-meter">
          <i style={{ transform: `scaleX(${active})` }} />
        </div>
      </div>
      <svg className="crescendo-network" viewBox="0 0 1920 1080" preserveAspectRatio="none">
        <defs>
          <filter id="crescendoGlow">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {Array.from({ length: 14 }).map((_, index) => {
          const angle = index * 0.45;
          const sx = 960 + Math.cos(angle) * 560;
          const sy = 540 + Math.sin(angle) * 330;
          return (
            <path
              key={index}
              d={`M 960 540 C ${960 + Math.cos(angle) * 260} ${540 + Math.sin(angle) * 120}, ${sx - Math.sin(angle) * 120} ${sy + Math.cos(angle) * 80}, ${sx} ${sy}`}
              fill="none"
              stroke="rgba(125,211,252,0.42)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="920"
              strokeDashoffset={920 - active * 920 + index * 40}
              filter="url(#crescendoGlow)"
            />
          );
        })}
      </svg>
    </div>
  );
};

const MultiAgentFinale = ({ frame, title }: { frame: number; title: string }) => {
  const active = p(frame, 540, 600, agentEase);
  const text = finalText || title;

  return (
    <div className="multi-agent-finale" style={{ opacity: active }}>
      <div className="final-agent-float">
        <AgentMascot x={900} y={270 + Math.sin(frame / 18) * 7} scale={0.9} label="AI Team" role="持续经营" color="217 91% 60%" frame={frame} icon={Sparkles} opacity={active} />
      </div>
      <div className="multi-agent-final-text">
        {Array.from(text).map((char, index) => {
          const local = p(frame, 548 + index * 1.6, 580 + index * 1.6, agentEase);
          const angle = index * 0.58;
          const distance = 180 + (index % 5) * 26;
          return (
            <span
              key={`${char}-${index}`}
              style={{
                opacity: local,
                transform: `translate3d(${Math.cos(angle) * distance * (1 - local)}px, ${Math.sin(angle) * distance * (1 - local)}px, 0) scale(${0.78 + local * 0.22})`,
                textShadow: `0 0 ${local * 30}px hsl(var(--primary-glow) / ${0.18 + local * 0.3})`,
              }}
            >
              {char}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const AgentMascot = ({
  x,
  y,
  scale,
  label,
  role,
  color,
  frame,
  icon: Icon,
  opacity = 1,
}: {
  x: number;
  y: number;
  scale: number;
  label: string;
  role: string;
  color: string;
  frame: number;
  icon: typeof BrainCircuit;
  opacity?: number;
  fps?: number;
}) => {
  const bob = Math.sin(frame / 20) * 7;
  const eye = 1 + Math.sin(frame / 13) * 0.08;

  return (
    <div
      className="agent-mascot"
      style={
        {
          opacity,
          transform: `translate3d(${x}px, ${y + bob}px, 0) scale(${scale})`,
          "--agent-color": color,
          "--eye-scale": eye,
        } as CSSProperties
      }
    >
      <div className="agent-shell">
        <div className="agent-halo" />
        <div className="agent-face">
          <span />
          <span />
        </div>
        <div className="agent-core-icon">
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <div className="agent-label">
        <span>{label}</span>
        <strong>{role}</strong>
      </div>
    </div>
  );
};

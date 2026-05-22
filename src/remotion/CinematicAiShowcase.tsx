import { motion } from "framer-motion";
import { Bot, BrainCircuit, ChevronRight, Sparkles, Zap } from "lucide-react";
import { MemoryRouter } from "react-router-dom";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ChatPanel } from "@/components/octopus/ChatPanel";
import { EmployeeDashboard } from "@/components/octopus/EmployeeDashboard";
import { EmployeeSideNav } from "@/components/octopus/EmployeeSideNav";
import { TopBar } from "@/components/octopus/TopBar";

export type CinematicAiShowcaseProps = {
  title: string;
};

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const easeInOut = Easing.bezier(0.45, 0, 0.55, 1);
const focusEase = Easing.bezier(0.18, 0.92, 0.18, 1);

const progress = (frame: number, start: number, end: number, easing = easeOut) =>
  interpolate(frame, [start, end], [0, 1], { ...clamp, easing });

const wave = (frame: number, start: number, peak: number, end: number) =>
  interpolate(frame, [start, peak, end], [0, 1, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) });

const question = "上一周的ROI是多少？";
const replyLines = [
  "根据近7日投放与成交数据分析，当前整体ROI为 3.82。",
  "其中：短视频投流ROI表现最佳，达到 4.31；直播渠道ROI为 3.27。",
  "近两日ROI较上周同期提升 12.6%，主要增长来源于高转化素材CTR提升与晚间成交转化率上涨。",
  "建议：继续增加高表现素材预算占比，并适当优化低ROI计划的人群定向策略。",
];

export const CinematicAiShowcase = ({ title }: CinematicAiShowcaseProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const intro = progress(frame, 0, 56, easeInOut);
  const rightFocus = progress(frame, 16, 72, focusEase);
  const inputIn = progress(frame, 58, 92, focusEase);
  const questionReveal = progress(frame, 78, 144, easeInOut);
  const thinking = progress(frame, 142, 174, easeOut);
  const responseIn = progress(frame, 160, 198, focusEase);
  const recovery = progress(frame, 196, 282, easeInOut);
  const logoPulse = progress(frame, 245, 292, easeOut);

  const cameraScale = 0.96 + intro * 0.05 + rightFocus * 0.11 - recovery * 0.04;
  const cameraX = -18 + intro * 18 - rightFocus * 154 + recovery * 64;
  const cameraY = 18 - intro * 18 + Math.sin(frame / 36) * 4 - rightFocus * 6 + recovery * 10;
  const cameraBlur = rightFocus * 1.4 + inputIn * 1.1 - recovery * 1.4;
  const systemDim = 1 - inputIn * 0.18 + recovery * 0.11;
  const backplateX = Math.sin(frame / 56) * 18;
  const backplateY = Math.cos(frame / 66) * 14;

  return (
    <AbsoluteFill className="bg-background overflow-hidden cinematic-remotion ai-showcase-remotion">
      <div
        className="cinematic-backplate ai-showcase-backplate"
        style={{
          transform: `translate3d(${backplateX}px, ${backplateY}px, 0) scale(${1.08 + thinking * 0.035})`,
        }}
      />
      <AiDataField frame={frame} />
      <AiReasoningRibbons frame={frame} />

      <motion.div
        className="cinematic-dashboard-camera"
        style={{
          transform: `translate3d(${cameraX}px, ${cameraY}px, 0) scale(${cameraScale})`,
          filter: `blur(${cameraBlur}px) brightness(${systemDim}) saturate(${1 + thinking * 0.12})`,
          opacity: intro,
          ["--logo-glow-size" as string]: `${18 + logoPulse * 30}px`,
          ["--logo-glow-alpha" as string]: 0.26 + logoPulse * 0.38,
        }}
      >
        <MemoryRouter initialEntries={["/ai-employee"]}>
          <div className="h-screen w-screen flex flex-col overflow-hidden remotion-final-logo-glow">
            <TopBar />
            <div className="flex flex-1 overflow-hidden">
              <EmployeeSideNav />
              <main className="flex-1 overflow-y-auto scrollbar-thin">
                <EmployeeDashboard remotionFrame={frame} remotionFps={fps} motionEnabled={false} />
              </main>
              <aside className="w-[30%] min-w-[340px] max-w-[480px] border-l border-border/60 bg-card/60 backdrop-blur-md flex flex-col">
                <ChatPanel />
              </aside>
            </div>
          </div>
        </MemoryRouter>
      </motion.div>

      <FocusGuide frame={frame} />
      <CinematicInputOverlay frame={frame} questionReveal={questionReveal} inputIn={inputIn} />
      <AiThinkingPanel frame={frame} responseIn={responseIn} />

      <div
        className="cinematic-title-chip"
        style={{
          opacity: interpolate(frame, [0, 26, 232, 292], [0, 1, 1, 0], clamp),
          transform: `translateY(${interpolate(frame, [0, 26], [12, 0], clamp)}px)`,
        }}
      >
        {title}
      </div>
      <div
        className="cinematic-vignette"
        style={{
          opacity: interpolate(frame, [0, 66, 138, 252, 300], [0.1, 0.22, 0.34, 0.22, 0.14], clamp),
        }}
      />
    </AbsoluteFill>
  );
};

const FocusGuide = ({ frame }: { frame: number }) => {
  const focus = progress(frame, 22, 86, focusEase);
  const release = progress(frame, 202, 282, easeInOut);

  return (
    <div className="ai-focus-guide" style={{ opacity: focus * (1 - release * 0.72) }}>
      <div
        className="ai-focus-veil"
        style={{
          backdropFilter: `blur(${2 + focus * 7 - release * 5}px)`,
        }}
      />
      <div
        className="ai-panel-halo"
        style={{
          transform: `translate3d(${1335 - focus * 38 + release * 18}px, ${146 - focus * 14}px, 0) scale(${0.84 + focus * 0.3})`,
          opacity: focus,
        }}
      />
    </div>
  );
};

const CinematicInputOverlay = ({
  frame,
  questionReveal,
  inputIn,
}: {
  frame: number;
  questionReveal: number;
  inputIn: number;
}) => {
  const exit = progress(frame, 144, 182, easeInOut);
  const cursorPulse = 0.45 + Math.sin(frame / 8) * 0.25;
  const glowSweep = (frame * 7) % 780;

  return (
    <motion.div
      className="ai-cinematic-input"
      style={{
        opacity: inputIn * (1 - exit * 0.52),
        transform: `translate3d(${1028 - inputIn * 18}px, ${608 - inputIn * 18 - exit * 156}px, 0) scale(${0.94 + inputIn * 0.06 - exit * 0.05})`,
      }}
    >
      <div
        className="ai-input-sheen"
        style={{
          transform: `translate3d(${glowSweep - 260}px, 0, 0) rotate(12deg)`,
        }}
      />
      <div className="ai-input-orb">
        <BrainCircuit className="w-5 h-5" />
      </div>
      <div className="ai-input-body">
        <div className="ai-input-label">Ask business intelligence</div>
        <div className="ai-question-row">
          <SmoothTextReveal text={question} progress={questionReveal} className="ai-question-text" />
          <span className="ai-breathing-cursor" style={{ opacity: cursorPulse }} />
        </div>
      </div>
      <div className="ai-input-submit">
        <ChevronRight className="w-5 h-5" />
      </div>
    </motion.div>
  );
};

const AiThinkingPanel = ({ frame, responseIn }: { frame: number; responseIn: number }) => {
  const panelExit = progress(frame, 274, 300, easeInOut);
  const pulse = spring({
    frame: Math.max(0, frame - 154),
    fps: 30,
    config: { damping: 16, stiffness: 100, mass: 0.9 },
    durationInFrames: 54,
  });

  return (
    <motion.div
      className="ai-reasoning-panel"
      style={{
        opacity: responseIn * (1 - panelExit * 0.24),
        transform: `translate3d(${890 - responseIn * 26}px, ${246 - responseIn * 16}px, 0) scale(${0.94 + responseIn * 0.06})`,
      }}
    >
      <div className="ai-reasoning-header">
        <div className="ai-reasoning-icon" style={{ transform: `scale(${1 + pulse * 0.04})` }}>
          <Bot className="w-5 h-5" />
        </div>
        <div>
          <div className="ai-reasoning-title">AI 正在生成经营洞察</div>
          <div className="ai-reasoning-subtitle">Synthesizing media spend, conversion and revenue signals</div>
        </div>
        <div className="ai-thinking-pulse">
          {[0, 1, 2].map((index) => {
            const dot = 0.5 + Math.sin(frame / 7 + index * 1.1) * 0.5;
            return (
              <span
                key={index}
                style={{
                  opacity: 0.34 + dot * 0.66,
                  transform: `translateY(${-dot * 2}px) scale(${0.9 + dot * 0.25})`,
                }}
              />
            );
          })}
        </div>
      </div>
      <ReasoningMeter frame={frame} />
      <div className="ai-reply-lines">
        {replyLines.map((line, index) => {
          const lineProgress = progress(frame, 174 + index * 24, 204 + index * 24, easeOut);
          return (
            <div
              key={line}
              className="ai-reply-line"
              style={{
                opacity: lineProgress,
                transform: `translateY(${(1 - lineProgress) * 14}px)`,
                filter: `drop-shadow(0 0 ${lineProgress * 10}px hsl(var(--primary-glow) / 0.18))`,
              }}
            >
              <SmoothTextReveal text={line} progress={lineProgress} />
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};

const SmoothTextReveal = ({ text, progress: revealProgress, className }: { text: string; progress: number; className?: string }) => {
  const characters = Array.from(text);

  return (
    <span className={className}>
      {characters.map((char, index) => {
        const stagger = (index / Math.max(1, characters.length - 1)) * 0.56;
        const local = Math.max(0, Math.min(1, (revealProgress - stagger) / 0.44));
        const eased = 1 - Math.pow(1 - local, 3);

        return (
          <span
            key={`${char}-${index}`}
            className="smooth-reveal-char"
            style={{
              opacity: eased,
              transform: `translateY(${(1 - eased) * 8}px)`,
              textShadow: `0 0 ${eased * 10}px hsl(var(--primary-glow) / ${eased * 0.24})`,
            }}
          >
            {char}
          </span>
        );
      })}
    </span>
  );
};

const ReasoningMeter = ({ frame }: { frame: number }) => {
  const meter = progress(frame, 158, 250, easeInOut);

  return (
    <div className="ai-reasoning-meter">
      <div className="ai-reasoning-meter-fill" style={{ transform: `scaleX(${meter})` }} />
      <div className="ai-reasoning-nodes">
        {["投放", "成交", "渠道", "建议"].map((node, index) => {
          const nodePulse = wave(frame, 160 + index * 18, 174 + index * 18, 200 + index * 18);
          return (
            <span key={node} style={{ opacity: 0.56 + nodePulse * 0.44 }}>
              <Sparkles className="w-3 h-3" />
              {node}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const AiDataField = ({ frame }: { frame: number }) => {
  const opacity = interpolate(frame, [0, 48, 260, 300], [0, 0.72, 0.82, 0.24], clamp);

  return (
    <div className="ai-data-field" style={{ opacity }}>
      {Array.from({ length: 34 }).map((_, index) => {
        const rightBand = index % 5;
        const drift = (frame * (0.45 + rightBand * 0.035) + index * 23) % 240;
        const x = 960 + rightBand * 180 + Math.sin((frame + index * 13) / 30) * 24;
        const y = 1040 - drift - Math.floor(index / 5) * 134;

        return (
          <div
            key={index}
            className="ai-data-glyph"
            style={{
              left: x,
              top: y,
              opacity: 0.12 + (index % 6) * 0.045,
              transform: `translateY(${-drift * 0.18}px)`,
            }}
          >
            {index % 3 === 0 ? "ROI" : index % 3 === 1 ? "CTR" : "CVR"}
          </div>
        );
      })}
    </div>
  );
};

const AiReasoningRibbons = ({ frame }: { frame: number }) => {
  const draw = progress(frame, 46, 176, focusEase);
  const think = progress(frame, 142, 226, easeInOut);
  const fade = progress(frame, 258, 300, easeInOut);
  const offset = 1800 - draw * 1800;

  return (
    <svg className="ai-reasoning-ribbons" viewBox="0 0 1920 1080" preserveAspectRatio="none">
      <defs>
        <linearGradient id="aiRibbon" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="rgba(59,130,246,0)" />
          <stop offset="42%" stopColor="rgba(96,165,250,0.24)" />
          <stop offset="76%" stopColor="rgba(34,211,238,0.78)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </linearGradient>
        <filter id="aiRibbonGlow">
          <feGaussianBlur stdDeviation={4 + think * 7} result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {[0, 1, 2, 3].map((index) => (
        <path
          key={index}
          d={`M 520 ${840 - index * 76} C 815 ${695 - index * 42}, 1045 ${724 - index * 82}, 1246 ${520 - index * 38} S 1540 ${300 - index * 28}, 1990 ${330 - index * 58}`}
          fill="none"
          stroke="url(#aiRibbon)"
          strokeWidth={2.8 + index * 0.8 + think * 3}
          strokeLinecap="round"
          strokeDasharray="1800"
          strokeDashoffset={offset - index * 150}
          opacity={(0.26 + index * 0.09 + think * 0.24) * (1 - fade * 0.72)}
          filter="url(#aiRibbonGlow)"
        />
      ))}
    </svg>
  );
};

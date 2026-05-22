import { CSSProperties, ReactNode } from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

export const FloatingCard = ({
  children,
  startFrame,
  className,
  style,
  float = 5,
  phase = 0,
  muted = false,
  highlighted = false,
  exitProgress = 0,
}: {
  children: ReactNode;
  startFrame: number;
  className?: string;
  style?: CSSProperties;
  float?: number;
  phase?: number;
  muted?: boolean;
  highlighted?: boolean;
  exitProgress?: number;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 15, stiffness: 120, mass: 0.75 },
    durationInFrames: 34,
  });
  const opacity = interpolate(frame, [startFrame - 8, startFrame + 18], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const y = (1 - pop) * 30 + Math.sin(frame / (24 + phase * 2) + phase) * float + exitProgress * (phase % 2 ? 36 : -28);
  const x = exitProgress * (phase % 2 ? 42 : -36);
  const scale = 0.96 + pop * 0.04 + (highlighted ? 0.018 : 0) - exitProgress * 0.04;
  const blur = muted ? 4 : 0;

  return (
    <div
      className={className}
      style={{
        ...style,
        opacity: opacity * (1 - exitProgress * 0.92),
        transform: `translate3d(${x}px, ${y}px, 0) scale(${scale})`,
        filter: `blur(${blur}px) brightness(${muted ? 0.92 : highlighted ? 1.08 : 1})`,
        boxShadow: highlighted
          ? "0 0 54px rgba(38, 139, 255, 0.26), 0 34px 90px -52px rgba(32, 102, 214, 0.62), inset 0 1px 0 rgba(255,255,255,0.9)"
          : "0 22px 70px -48px rgba(36, 105, 205, 0.42), 0 1px 0 rgba(255,255,255,0.9) inset",
        willChange: "transform, opacity, filter",
      }}
    >
      {children}
    </div>
  );
};

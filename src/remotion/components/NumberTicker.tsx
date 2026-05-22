import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

export const NumberTicker = ({
  from = 0,
  to,
  startFrame,
  duration = 42,
  prefix = "",
  suffix = "",
  decimals = 0,
  compact = false,
}: {
  from?: number;
  to: number;
  startFrame: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  compact?: boolean;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const value = interpolate(frame, [startFrame, startFrame + duration], [from, to], {
    ...clamp,
    easing: Easing.bezier(0.15, 0.92, 0.22, 1),
  });

  const formatter = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    notation: compact ? "compact" : "standard",
  });

  const flicker = Math.sin((frame - startFrame) / Math.max(1, fps / 18)) * 0.012;

  return (
    <span style={{ display: "inline-block", transform: `translateY(${flicker * 8}px)` }}>
      {prefix}
      {formatter.format(value)}
      {suffix}
    </span>
  );
};

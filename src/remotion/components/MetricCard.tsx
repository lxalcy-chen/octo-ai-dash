import { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { FloatingCard } from "./FloatingCard";
import { NumberTicker } from "./NumberTicker";

export const cardBase = {
  borderRadius: 24,
  border: "1px solid rgba(112, 167, 232, 0.22)",
  background: "linear-gradient(135deg, rgba(255,255,255,0.78), rgba(239,248,255,0.56))",
  backdropFilter: "blur(24px)",
  overflow: "hidden",
} as const;

export const MetricCard = ({
  label,
  value,
  prefix,
  suffix,
  startFrame,
  duration,
  decimals = 0,
  accent = "#2563eb",
  muted,
  phase,
  exitProgress,
  children,
}: {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  startFrame: number;
  duration?: number;
  decimals?: number;
  accent?: string;
  muted?: boolean;
  phase: number;
  exitProgress?: number;
  children?: ReactNode;
}) => (
  <FloatingCard
    startFrame={startFrame}
    muted={muted}
    phase={phase}
    float={4 + (phase % 3)}
    exitProgress={exitProgress}
    style={{
      ...cardBase,
      height: 164,
      padding: 22,
      position: "relative",
    }}
  >
    <div style={{ position: "absolute", right: -44, top: -50, width: 156, height: 156, borderRadius: 999, background: `${accent}22`, filter: "blur(8px)" }} />
    <div style={{ color: "rgba(37, 56, 86, 0.58)", fontSize: 15, fontWeight: 760 }}>{label}</div>
    <div style={{ marginTop: 16, color: "#132a4a", fontSize: 39, lineHeight: 1, fontWeight: 930, letterSpacing: 0 }}>
      <NumberTicker to={value} prefix={prefix} suffix={suffix} startFrame={startFrame + 12} duration={duration ?? 42} decimals={decimals} />
    </div>
    <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 7, color: "#0f9f72", fontSize: 13, fontWeight: 850 }}>
      <ArrowUpRight size={16} />
      实时增长中
    </div>
    {children}
  </FloatingCard>
);

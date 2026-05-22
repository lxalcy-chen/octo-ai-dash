import { MousePointer2, Sparkles, TrendingUp } from "lucide-react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { FloatingCard } from "./FloatingCard";
import { NumberTicker } from "./NumberTicker";
import { cardBase } from "./MetricCard";

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

export const MainRevenueCard = ({
  muted,
  highlighted,
  exitProgress,
}: {
  muted?: boolean;
  highlighted?: boolean;
  exitProgress?: number;
}) => {
  const frame = useCurrentFrame();
  const click = interpolate(frame, [300, 310, 320], [0, 1, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) });

  return (
    <FloatingCard
      startFrame={118}
      highlighted={highlighted}
      muted={muted}
      phase={2}
      float={6}
      exitProgress={exitProgress}
      style={{
        ...cardBase,
        height: 266,
        padding: 28,
        position: "relative",
        background:
          "linear-gradient(135deg, rgba(255,255,255,0.86), rgba(231,246,255,0.62)), radial-gradient(circle at 78% 20%, rgba(56,189,248,0.24), transparent 38%)",
        transform: `scale(${1 - click * 0.02})`,
      }}
    >
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(112deg, transparent 0%, rgba(255,255,255,0.5) 46%, transparent 62%)", opacity: 0.65 }} />
      <div style={{ position: "relative", zIndex: 1, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 13 }}>
          <div style={{ width: 50, height: 50, borderRadius: 18, display: "grid", placeItems: "center", color: "white", background: "linear-gradient(135deg, #2563eb, #22d3ee)", boxShadow: "0 18px 42px -22px rgba(37, 99, 235, 0.86)" }}>
            <TrendingUp size={25} />
          </div>
          <div>
            <div style={{ color: "#152a4d", fontSize: 20, fontWeight: 890 }}>今日成交额</div>
            <div style={{ color: "rgba(44,75,118,0.52)", fontSize: 12, fontWeight: 700, marginTop: 4 }}>跨平台 GMV 实时汇总</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 7, alignItems: "center", borderRadius: 999, padding: "8px 12px", color: "#1460df", background: "rgba(37,99,235,0.08)", fontSize: 12, fontWeight: 850 }}>
          <Sparkles size={15} />
          AI 自动发现
        </div>
      </div>
      <div style={{ position: "relative", zIndex: 1, marginTop: 28, display: "flex", alignItems: "baseline", gap: 10 }}>
        <div style={{ color: "#1260e4", fontSize: 58, lineHeight: 1, fontWeight: 960, letterSpacing: 0, textShadow: "0 18px 46px rgba(37,99,235,0.18)" }}>
          <NumberTicker to={1291287} prefix="¥ " startFrame={132} duration={58} />
        </div>
        <div style={{ color: "#0f9f72", fontSize: 19, fontWeight: 900 }}>+18.6%</div>
      </div>
      <div style={{ position: "relative", zIndex: 1, marginTop: 26, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
        {["淘宝贡献 34.5%", "5分钟增量 ¥17,724", "预计今日 ¥1,722,045"].map((text) => (
          <div key={text} style={{ borderRadius: 16, padding: "12px 14px", background: "rgba(255,255,255,0.58)", color: "rgba(30,64,114,0.72)", fontSize: 13, fontWeight: 760 }}>
            {text}
          </div>
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          left: 335,
          top: 105,
          width: 96,
          height: 96,
          borderRadius: 999,
          border: "2px solid rgba(37,99,235,0.28)",
          opacity: click,
          transform: `scale(${0.2 + click * 1.2})`,
        }}
      />
      <MousePointer2
        size={28}
        style={{
          position: "absolute",
          left: 390,
          top: 122,
          color: "#155bd4",
          opacity: interpolate(frame, [286, 300, 328, 342], [0, 1, 1, 0], clamp),
          transform: `translate3d(${interpolate(frame, [286, 310], [38, 0], clamp)}px, ${interpolate(frame, [286, 310], [28, 0], clamp)}px, 0)`,
        }}
      />
    </FloatingCard>
  );
};

import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Brain, ChevronUp, Sparkles } from "lucide-react";
import { AnimatedLineChart } from "./AnimatedLineChart";
import { FloatingCard } from "./FloatingCard";
import { NumberTicker } from "./NumberTicker";
import { cardBase } from "./MetricCard";

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const platforms = [
  ["淘宝", 602716, "+15.3%"],
  ["京东", 470863, "+16.9%"],
  ["抖音", 406140, "+18.5%"],
  ["拼多多", 268157, "+20.1%"],
];

export const DetailModal = ({ exitProgress }: { exitProgress: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inSpring = spring({
    frame: frame - 326,
    fps,
    config: { damping: 14, stiffness: 116, mass: 0.82 },
    durationInFrames: 42,
  });
  const visible = interpolate(frame, [318, 342, 478, 505], [0, 1, 1, 0], {
    ...clamp,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const scale = 0.92 + inSpring * 0.08 - exitProgress * 0.04;

  return (
    <div
      style={{
        position: "absolute",
        left: 390,
        top: 132,
        width: 1040,
        minHeight: 730,
        zIndex: 20,
        opacity: visible,
        transform: `translate3d(0, ${24 * (1 - inSpring) + exitProgress * 34}px, 74px) scale(${scale})`,
        transformStyle: "preserve-3d",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          ...cardBase,
          padding: 28,
          borderRadius: 34,
          border: "1px solid rgba(71, 148, 236, 0.34)",
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.88), rgba(232,247,255,0.72)), radial-gradient(circle at 78% 4%, rgba(34,211,238,0.2), transparent 32%)",
          boxShadow: "0 0 78px rgba(37,99,235,0.22), 0 52px 150px -86px rgba(30,91,190,0.86), inset 0 1px 0 rgba(255,255,255,0.94)",
          overflow: "hidden",
        }}
      >
        <div style={{ display: "grid", gridTemplateColumns: "360px 1fr", gap: 26 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ color: "rgba(44,75,118,0.55)", fontSize: 14, fontWeight: 800 }}>实时详情</div>
                <div style={{ marginTop: 5, color: "#142b4d", fontSize: 28, fontWeight: 930 }}>今日成交额</div>
              </div>
              <div style={{ width: 48, height: 48, borderRadius: 18, display: "grid", placeItems: "center", color: "white", background: "linear-gradient(135deg, #2563eb, #22d3ee)" }}>
                <ChevronUp size={24} />
              </div>
            </div>
            <div style={{ marginTop: 30, color: "#1260e4", fontSize: 58, lineHeight: 1, fontWeight: 960, letterSpacing: 0 }}>
              <NumberTicker from={980000} to={1470824} prefix="¥ " startFrame={334} duration={56} />
            </div>
            <div style={{ marginTop: 22, display: "grid", gap: 12 }}>
              {[
                ["近 5 分钟增量", "¥17,724"],
                ["主力平台", "淘宝"],
                ["平台贡献", "34.5%"],
                ["预计今日", "¥1,722,045"],
              ].map(([label, value]) => (
                <div key={label} style={{ display: "flex", justifyContent: "space-between", borderRadius: 16, padding: "13px 15px", background: "rgba(255,255,255,0.62)", border: "1px solid rgba(145,182,226,0.2)" }}>
                  <span style={{ color: "rgba(44,75,118,0.55)", fontSize: 13, fontWeight: 760 }}>{label}</span>
                  <strong style={{ color: "#14345f", fontSize: 14, fontWeight: 900 }}>{value}</strong>
                </div>
              ))}
            </div>
          </div>

          <div style={{ borderRadius: 26, padding: 20, background: "rgba(255,255,255,0.52)", border: "1px solid rgba(145,182,226,0.2)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <div style={{ color: "#15345f", fontSize: 17, fontWeight: 900 }}>成交趋势</div>
              <div style={{ color: "#0f9f72", fontSize: 13, fontWeight: 850 }}>当前 +18.6%</div>
            </div>
            <div style={{ height: 275 }}>
              <AnimatedLineChart startFrame={348} />
            </div>
          </div>
        </div>

        <FloatingCard
          startFrame={382}
          phase={11}
          float={4}
          style={{
            marginTop: 22,
            borderRadius: 24,
            padding: 20,
            border: "1px solid rgba(71,148,236,0.24)",
            background: "linear-gradient(135deg, rgba(245,251,255,0.86), rgba(255,255,255,0.58))",
            boxShadow: "0 22px 70px -56px rgba(37,99,235,0.52)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#155bd4", fontSize: 17, fontWeight: 930 }}>
            <Brain size={20} />
            AI 洞察与建议
          </div>
          <div style={{ marginTop: 16, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
            {[
              ["原因判断", "主要受淘宝主推商品曝光提升影响，平台间增长质量存在差异。"],
              ["建议动作", "建议优先放大高转化平台预算，同时观察退款率和库存水位。"],
              ["预期价值", "预计可帮助运营团队更快定位增长来源与潜在风险。"],
            ].map(([title, text]) => (
              <div key={title} style={{ borderRadius: 18, padding: 15, background: "rgba(255,255,255,0.64)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 7, color: "#1460df", fontSize: 13, fontWeight: 900 }}>
                  <Sparkles size={14} />
                  {title}
                </div>
                <div style={{ marginTop: 9, color: "rgba(24,45,78,0.72)", fontSize: 13, lineHeight: 1.52, fontWeight: 650 }}>{text}</div>
              </div>
            ))}
          </div>
        </FloatingCard>

        <div style={{ marginTop: 18, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
          {platforms.map(([name, value, growth], index) => (
            <FloatingCard
              key={name}
              startFrame={410 + index * 8}
              phase={14 + index}
              float={3}
              style={{
                borderRadius: 20,
                padding: 16,
                border: "1px solid rgba(145,182,226,0.22)",
                background: "rgba(255,255,255,0.62)",
              }}
            >
              <div style={{ color: "rgba(44,75,118,0.56)", fontSize: 13, fontWeight: 800 }}>{name}</div>
              <div style={{ marginTop: 9, color: "#17345e", fontSize: 22, fontWeight: 930 }}>
                <NumberTicker to={Number(value)} prefix="¥" startFrame={416 + index * 8} duration={32} />
              </div>
              <div style={{ marginTop: 8, color: "#0f9f72", fontSize: 13, fontWeight: 900 }}>{growth}</div>
            </FloatingCard>
          ))}
        </div>
      </div>
    </div>
  );
};

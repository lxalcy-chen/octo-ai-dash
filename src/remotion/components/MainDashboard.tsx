import { AlertTriangle, BarChart3, Sparkles } from "lucide-react";
import { interpolate, useCurrentFrame } from "remotion";
import { AiAssistantPanel } from "./AiAssistantPanel";
import { FloatingCard } from "./FloatingCard";
import { MainRevenueCard } from "./MainRevenueCard";
import { MetricCard } from "./MetricCard";

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

export const MainDashboard = () => {
  const frame = useCurrentFrame();
  const focus = interpolate(frame, [270, 320], [0, 1], clamp);
  const exitProgress = interpolate(frame, [486, 548], [0, 1], clamp);
  const muted = focus > 0.25;

  return (
    <div style={{ flex: 1, height: "100%", display: "grid", gridTemplateColumns: "1fr 360px", gap: 22, padding: 24 }}>
      <main style={{ minWidth: 0 }}>
        <FloatingCard
          startFrame={92}
          phase={1}
          float={4}
          muted={muted}
          exitProgress={exitProgress}
          style={{
            height: 68,
            borderRadius: 22,
            padding: "0 22px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            border: "1px solid rgba(112,167,232,0.22)",
            background: "linear-gradient(135deg, rgba(231,246,255,0.9), rgba(255,255,255,0.62))",
            backdropFilter: "blur(20px)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#155bd4", fontSize: 15, fontWeight: 890 }}>
            <Sparkles size={18} />
            AI 自动发现：淘宝主推商品带动成交额上行
          </div>
          <div style={{ color: "#0f9f72", fontSize: 13, fontWeight: 850 }}>已同步生成运营建议</div>
        </FloatingCard>

        <div style={{ marginTop: 20, display: "grid", gridTemplateColumns: "1.36fr 1fr", gap: 20 }}>
          <MainRevenueCard highlighted={focus > 0.45} muted={false} exitProgress={exitProgress} />
          <MetricCard label="利润质量评分" value={86.8} suffix="分" startFrame={138} duration={44} decimals={1} accent="#14b8a6" phase={3} muted={muted} exitProgress={exitProgress} />
        </div>

        <div style={{ marginTop: 20, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 18 }}>
          <MetricCard label="订单数" value={8302} startFrame={154} phase={4} muted={muted} exitProgress={exitProgress} />
          <MetricCard label="访客数" value={63356} startFrame={170} phase={5} muted={muted} exitProgress={exitProgress} />
          <MetricCard label="转化率" value={13.16} suffix="%" startFrame={186} decimals={2} phase={6} muted={muted} exitProgress={exitProgress} />
          <MetricCard label="退款金额" value={43175} prefix="¥" startFrame={202} phase={7} accent="#f59e0b" muted={muted} exitProgress={exitProgress}>
            <AlertTriangle size={17} style={{ position: "absolute", right: 22, bottom: 24, color: "rgba(245,158,11,0.7)" }} />
          </MetricCard>
        </div>

        <FloatingCard
          startFrame={214}
          phase={9}
          float={5}
          muted={muted}
          exitProgress={exitProgress}
          style={{
            marginTop: 20,
            height: 246,
            borderRadius: 26,
            padding: 22,
            border: "1px solid rgba(112,167,232,0.2)",
            background: "linear-gradient(135deg, rgba(255,255,255,0.74), rgba(238,247,255,0.5))",
            backdropFilter: "blur(24px)",
            overflow: "hidden",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#15345f", fontSize: 18, fontWeight: 900 }}>
              <BarChart3 size={21} color="#2563eb" />
              投放数据看板
            </div>
            <div style={{ color: "#0f9f72", fontSize: 13, fontWeight: 850 }}>预算利用率 82.7%</div>
          </div>
          <div style={{ marginTop: 28, display: "grid", gridTemplateColumns: "repeat(5, 1fr)", alignItems: "end", gap: 18, height: 132 }}>
            {[62, 86, 74, 108, 96].map((height, index) => {
              const progress = interpolate(frame, [224 + index * 5, 252 + index * 5], [0, 1], clamp);
              return (
                <div key={index} style={{ height: 132, display: "flex", alignItems: "end", gap: 5 }}>
                  <div style={{ width: "52%", height: height * progress, borderRadius: 999, background: "linear-gradient(180deg, #60a5fa, #2563eb)", boxShadow: "0 12px 28px -18px rgba(37,99,235,0.8)" }} />
                  <div style={{ width: "34%", height: (height * 0.72 + 20) * progress, borderRadius: 999, background: "linear-gradient(180deg, #67e8f9, #22c3ee)" }} />
                </div>
              );
            })}
          </div>
        </FloatingCard>
      </main>
      <aside style={{ minWidth: 0 }}>
        <AiAssistantPanel muted={muted} exitProgress={exitProgress} />
      </aside>
    </div>
  );
};

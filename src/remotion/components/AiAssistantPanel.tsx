import { Bot, CornerUpRight, Send, Sparkles } from "lucide-react";
import { FloatingCard } from "./FloatingCard";

export const AiAssistantPanel = ({ muted, exitProgress }: { muted?: boolean; exitProgress?: number }) => (
  <FloatingCard
    startFrame={194}
    phase={8}
    float={5}
    muted={muted}
    exitProgress={exitProgress}
    style={{
      height: "100%",
      padding: 22,
      borderRadius: 28,
      border: "1px solid rgba(112,167,232,0.22)",
      background: "linear-gradient(160deg, rgba(255,255,255,0.78), rgba(236,248,255,0.56))",
      backdropFilter: "blur(26px)",
      boxShadow: "0 24px 82px -54px rgba(37, 99, 235, 0.52), inset 0 1px 0 rgba(255,255,255,0.9)",
      overflow: "hidden",
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <div style={{ width: 48, height: 48, borderRadius: 18, display: "grid", placeItems: "center", color: "white", background: "linear-gradient(135deg, #2563eb, #22d3ee)" }}>
        <Bot size={25} />
      </div>
      <div>
        <div style={{ color: "#152a4d", fontSize: 18, fontWeight: 900 }}>小八 · 运营分析师</div>
        <div style={{ color: "#0f9f72", fontSize: 12, fontWeight: 800, marginTop: 3 }}>在线分析中</div>
      </div>
    </div>

    <div style={{ marginTop: 24, borderRadius: 22, padding: 18, background: "rgba(255,255,255,0.62)", border: "1px solid rgba(145,182,226,0.22)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#155bd4", fontSize: 13, fontWeight: 900 }}>
        <Sparkles size={16} />
        数字员工建议
      </div>
      <p style={{ margin: "12px 0 0", color: "rgba(24,45,78,0.76)", fontSize: 15, lineHeight: 1.62, fontWeight: 650 }}>
        淘宝主推商品曝光提升，成交额高于过去 7 日均值，建议同步观察退款率与库存水位。
      </p>
    </div>

    <div style={{ marginTop: 20, color: "rgba(44,75,118,0.58)", fontSize: 13, fontWeight: 850 }}>猜你想问</div>
    <div style={{ marginTop: 10, display: "grid", gap: 10 }}>
      {["哪个平台增长质量最高？", "退款金额异常来自哪里？", "今日预算怎么调整？"].map((item) => (
        <div key={item} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderRadius: 16, padding: "12px 13px", color: "rgba(31,60,101,0.72)", background: "rgba(238,247,255,0.62)", fontSize: 13, fontWeight: 760 }}>
          {item}
          <CornerUpRight size={15} color="#2b74e8" />
        </div>
      ))}
    </div>

    <div style={{ position: "absolute", left: 22, right: 22, bottom: 22, height: 50, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 14px 0 16px", color: "rgba(44,75,118,0.42)", background: "rgba(255,255,255,0.72)", border: "1px solid rgba(145,182,226,0.22)", fontSize: 13, fontWeight: 700 }}>
      输入问题，交给小八分析
      <div style={{ width: 34, height: 34, borderRadius: 13, display: "grid", placeItems: "center", color: "white", background: "linear-gradient(135deg, #2563eb, #22d3ee)" }}>
        <Send size={15} />
      </div>
    </div>
  </FloatingCard>
);

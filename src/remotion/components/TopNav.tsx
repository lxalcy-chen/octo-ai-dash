import { Bell, Search, Sparkles } from "lucide-react";

export const TopNav = () => (
  <header
    style={{
      height: 76,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "0 28px",
      borderBottom: "1px solid rgba(145, 182, 226, 0.24)",
      background: "rgba(255,255,255,0.58)",
      backdropFilter: "blur(22px)",
    }}
  >
    <div>
      <div style={{ color: "#152a4d", fontSize: 22, fontWeight: 900 }}>运营仪表盘</div>
      <div style={{ color: "rgba(44, 75, 118, 0.52)", fontSize: 12, fontWeight: 700, marginTop: 2 }}>AI 数字员工实时分析中</div>
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <div
        style={{
          width: 316,
          height: 42,
          borderRadius: 999,
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "0 16px",
          color: "rgba(44, 75, 118, 0.48)",
          background: "rgba(238,247,255,0.82)",
          border: "1px solid rgba(145, 182, 226, 0.25)",
          fontSize: 13,
          fontWeight: 700,
        }}
      >
        <Search size={17} />
        搜索报表、任务或数据源
      </div>
      <div style={{ width: 42, height: 42, borderRadius: 15, display: "grid", placeItems: "center", color: "#1d6feb", background: "rgba(238,247,255,0.82)" }}>
        <Bell size={18} />
      </div>
      <div style={{ height: 42, borderRadius: 999, display: "flex", alignItems: "center", gap: 8, padding: "0 14px", color: "#1460df", background: "rgba(37, 99, 235, 0.08)", fontSize: 13, fontWeight: 850 }}>
        <Sparkles size={17} />
        智能巡检
      </div>
    </div>
  </header>
);

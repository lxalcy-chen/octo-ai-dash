import { Bot, Database, History, LayoutDashboard, Plus, Store, TableProperties } from "lucide-react";
import { BrandMark } from "./LogoIntro";

const groups = [
  { icon: Plus, label: "新建智能体", active: true },
  { icon: Bot, label: "智能体" },
  { icon: Store, label: "店铺管理" },
  { label: "淘宝", sub: true },
  { label: "京东", sub: true },
  { label: "抖音", sub: true },
  { label: "拼多多", sub: true },
  { icon: History, label: "历史问答" },
  { icon: LayoutDashboard, label: "任务中心" },
  { icon: Database, label: "数据源" },
  { icon: TableProperties, label: "报表中心" },
];

export const Sidebar = () => (
  <aside
    style={{
      width: 258,
      height: "100%",
      padding: "28px 18px",
      borderRight: "1px solid rgba(145, 182, 226, 0.28)",
      background: "linear-gradient(180deg, rgba(255,255,255,0.76), rgba(245,250,255,0.58))",
      backdropFilter: "blur(24px)",
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 34 }}>
      <BrandMark size={52} />
      <div>
        <div style={{ color: "#155bd4", fontSize: 19, fontWeight: 900 }}>八爪鱼</div>
        <div style={{ color: "rgba(42, 74, 116, 0.52)", fontSize: 12, fontWeight: 700 }}>AI Agent</div>
      </div>
    </div>
    <div style={{ display: "grid", gap: 8 }}>
      {groups.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            style={{
              height: item.sub ? 34 : 42,
              display: "flex",
              alignItems: "center",
              gap: 10,
              paddingLeft: item.sub ? 46 : 14,
              paddingRight: 12,
              borderRadius: 14,
              color: item.active ? "#145bd7" : item.sub ? "rgba(57, 85, 126, 0.58)" : "rgba(35, 57, 91, 0.78)",
              background: item.active ? "linear-gradient(135deg, rgba(225,241,255,0.92), rgba(255,255,255,0.72))" : "transparent",
              boxShadow: item.active ? "0 16px 38px -28px rgba(37, 99, 235, 0.56)" : "none",
              fontSize: item.sub ? 13 : 15,
              fontWeight: item.active ? 850 : 700,
            }}
          >
            {Icon ? <Icon size={18} strokeWidth={2.2} /> : <span style={{ width: 7, height: 7, borderRadius: 999, background: "rgba(96,165,250,0.55)" }} />}
            {item.label}
          </div>
        );
      })}
    </div>
  </aside>
);

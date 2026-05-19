import {
  LayoutDashboard,
  FileBarChart,
  ShieldAlert,
  Calculator,
  Building2,
  Store,
  Package,
  TrendingUp,
  ShoppingCart,
  Boxes,
  LineChart,
  Plug,
  Users,
  Settings,
  Activity,
  ChevronDown,
  MessageSquarePlus,
  Dot,
} from "lucide-react";

const groups = [
  {
    icon: LayoutDashboard,
    label: "AI 驾驶舱",
    active: true,
    open: true,
    children: [
      { label: "AI全域经营总览", active: true },
      { label: "AI经营报表" },
      { label: "AI风险监控" },
    ],
  },
  { icon: Calculator, label: "AI 财税中心" },
  { icon: Building2, label: "AI 公司管理" },
  { icon: Store, label: "AI 店铺管理" },
  { icon: Package, label: "AI 商品管理" },
  { icon: TrendingUp, label: "AI 流量管理" },
  { icon: ShoppingCart, label: "AI 订单管理" },
  { icon: Boxes, label: "AI 库存管理" },
  { icon: LineChart, label: "AI 市场分析" },
  { icon: Plug, label: "AI 数据连接器" },
  { icon: Users, label: "AI 协同与管理" },
  { icon: Settings, label: "系统管理" },
  { icon: Activity, label: "系统监控" },
];

export const SideNav = () => {
  return (
    <aside className="w-56 bg-card/80 backdrop-blur-md border-r border-border/60 flex flex-col py-3 overflow-y-auto scrollbar-thin">
      {groups.map((g, idx) => {
        const Icon = g.icon;
        const isGroup = !!g.children;
        return (
          <div key={g.label}>
            <button
              className={`mx-2 flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-all w-[calc(100%-1rem)] ${
                g.active
                  ? "bg-gradient-primary text-primary-foreground font-medium shadow-glow"
                  : "text-foreground/80 hover:bg-muted/60"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="flex-1 text-left">{g.label}</span>
              {isGroup && <ChevronDown className={`w-3.5 h-3.5 ${g.open ? "" : "-rotate-90"}`} />}
            </button>

            {g.children && g.open && (
              <div className="mt-1 mb-2 ml-6 mr-2 flex flex-col gap-0.5">
                {g.children.map((c) => (
                  <button
                    key={c.label}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs transition-all ${
                      c.active
                        ? "text-primary font-semibold bg-accent"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                    }`}
                  >
                    {c.active ? (
                      <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                    ) : (
                      <Dot className="w-3 h-3" />
                    )}
                    {c.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </aside>
  );
};

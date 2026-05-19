import { Bot, MessageSquareText, ListTodo, Database, BarChart3, Plus } from "lucide-react";

const items = [
  { icon: Bot, label: "智能体", active: true, badge: "12" },
  { icon: MessageSquareText, label: "历史问答" },
  { icon: ListTodo, label: "任务中心", badge: "5" },
  { icon: Database, label: "数据源" },
  { icon: BarChart3, label: "报表中心" },
];

export const SideNav = () => {
  return (
    <aside className="w-56 bg-card/70 backdrop-blur-md border-r border-border/60 flex flex-col py-4 px-3">
      <button className="mb-4 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-primary text-primary-foreground text-sm font-medium shadow-glow hover:opacity-95 transition-opacity">
        <Plus className="w-4 h-4" />
        新建智能体
      </button>

      <div className="text-[11px] font-medium text-muted-foreground px-3 mb-2 tracking-wider">AI 员工工作台</div>

      <nav className="flex flex-col gap-1">
        {items.map((item) => (
          <button
            key={item.label}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all group ${
              item.active
                ? "bg-accent text-accent-foreground font-medium shadow-soft"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            }`}
          >
            <item.icon className={`w-4 h-4 ${item.active ? "text-primary" : ""}`} />
            <span className="flex-1 text-left">{item.label}</span>
            {item.badge && (
              <span className={`text-[10px] px-1.5 py-0.5 rounded-md ${
                item.active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              }`}>
                {item.badge}
              </span>
            )}
          </button>
        ))}
      </nav>

      <div className="mt-auto p-3 rounded-xl bg-gradient-to-br from-accent to-primary/10 border border-primary/10">
        <div className="text-xs font-medium text-foreground mb-1">本月任务额度</div>
        <div className="text-[10px] text-muted-foreground mb-2">已使用 6,420 / 10,000</div>
        <div className="h-1.5 bg-card rounded-full overflow-hidden">
          <div className="h-full w-[64%] bg-gradient-primary rounded-full" />
        </div>
      </div>
    </aside>
  );
};

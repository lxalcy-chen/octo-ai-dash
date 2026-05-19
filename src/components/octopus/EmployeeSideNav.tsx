import { Bot, History, ListChecks, Database, FileBarChart, Plus, Sparkles } from "lucide-react";

const items = [
  { icon: Bot, label: "智能体", active: true },
  { icon: History, label: "历史问答" },
  { icon: ListChecks, label: "任务中心" },
  { icon: Database, label: "数据源" },
  { icon: FileBarChart, label: "报表中心" },
];

export const EmployeeSideNav = () => {
  return (
    <aside className="w-56 bg-card/80 backdrop-blur-md border-r border-border/60 flex flex-col py-3 overflow-y-auto scrollbar-thin">
      <button className="mx-3 mb-3 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-primary text-primary-foreground text-sm font-medium shadow-glow hover:opacity-95 transition-opacity">
        <Plus className="w-4 h-4" /> 新建智能体
      </button>
      {items.map((it) => {
        const Icon = it.icon;
        return (
          <button
            key={it.label}
            className={`mx-2 flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-all ${
              it.active
                ? "bg-accent text-primary font-semibold"
                : "text-foreground/80 hover:bg-muted/60"
            }`}
          >
            <Icon className="w-4 h-4" />
            <span className="flex-1 text-left">{it.label}</span>
          </button>
        );
      })}

      <div className="mt-auto mx-3 p-3 rounded-xl bg-gradient-to-br from-accent/60 to-accent/20 border border-primary/20">
        <div className="flex items-center gap-1.5 text-xs font-medium text-primary mb-1">
          <Sparkles className="w-3 h-3" /> 本月任务额度
        </div>
        <div className="text-xs text-muted-foreground mb-2">已用 1,284 / 3,000</div>
        <div className="h-1.5 rounded-full bg-muted overflow-hidden">
          <div className="h-full bg-gradient-primary" style={{ width: "42%" }} />
        </div>
      </div>
    </aside>
  );
};

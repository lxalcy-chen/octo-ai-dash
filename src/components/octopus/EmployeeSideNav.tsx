import { Bot, ChevronDown, Database, FileBarChart, History, ListChecks, Plus, Sparkles, Store } from "lucide-react";
import { useState } from "react";

const items = [
  { icon: Bot, label: "智能体", active: true },
  { icon: History, label: "历史问答" },
  { icon: ListChecks, label: "任务中心" },
  { icon: Database, label: "数据源" },
  { icon: FileBarChart, label: "报表中心" },
];

const storePlatforms = ["淘宝", "京东", "抖音", "拼多多"];

export const EmployeeSideNav = () => {
  const [storeExpanded, setStoreExpanded] = useState(true);

  return (
    <aside className="w-56 bg-card/80 backdrop-blur-md border-r border-border/60 flex flex-col py-3 overflow-y-auto scrollbar-thin">
      <button className="mx-3 mb-3 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-primary text-primary-foreground text-sm font-medium shadow-glow hover:opacity-95 transition-opacity">
        <Plus className="w-4 h-4" />
        新建智能体
      </button>

      <button className="mx-2 flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-all bg-accent text-primary font-semibold">
        <Bot className="w-4 h-4" />
        <span className="flex-1 text-left">智能体</span>
      </button>

      <div className="mx-2">
        <button
          type="button"
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm text-foreground/80 hover:bg-muted/60 transition-all"
          onClick={() => setStoreExpanded((current) => !current)}
          aria-expanded={storeExpanded}
        >
          <Store className="w-4 h-4" />
          <span className="flex-1 text-left">店铺管理</span>
          <ChevronDown className={`w-3.5 h-3.5 text-muted-foreground transition-transform ${storeExpanded ? "rotate-180" : ""}`} />
        </button>

        {storeExpanded && (
          <div className="ml-6 mt-1 mb-1 space-y-1 border-l border-border/70 pl-2">
            {storePlatforms.map((platform) => (
              <button
                key={platform}
                type="button"
                className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-muted-foreground hover:bg-accent/60 hover:text-primary transition-colors"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-primary/60" />
                <span className="flex-1 text-left">{platform}</span>
              </button>
            ))}
            <button
              type="button"
              className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-primary bg-primary/5 hover:bg-primary/10 transition-colors"
            >
              <Plus className="w-3 h-3" />
              <span className="flex-1 text-left">店铺管理</span>
            </button>
          </div>
        )}
      </div>

      {items.slice(1).map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.label}
            className="mx-2 flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-all text-foreground/80 hover:bg-muted/60"
          >
            <Icon className="w-4 h-4" />
            <span className="flex-1 text-left">{item.label}</span>
          </button>
        );
      })}

      <div className="mt-auto mx-3 p-3 rounded-xl bg-gradient-to-br from-accent/60 to-accent/20 border border-primary/20">
        <div className="flex items-center gap-1.5 text-xs font-medium text-primary mb-1">
          <Sparkles className="w-3 h-3" />
          本月任务额度
        </div>
        <div className="text-xs text-muted-foreground mb-2">已用 1,284 / 3,000</div>
        <div className="h-1.5 rounded-full bg-muted overflow-hidden">
          <div className="h-full bg-gradient-primary" style={{ width: "42%" }} />
        </div>
      </div>
    </aside>
  );
};

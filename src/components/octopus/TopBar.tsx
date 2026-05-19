import { Bell, ChevronDown } from "lucide-react";

const navItems = ["AI数字员工", "模型市场", "AI数字大脑", "AI学习圈"];

export const TopBar = () => {
  return (
    <header className="h-14 flex items-center justify-between px-6 bg-card/80 backdrop-blur-md border-b border-border/60 shadow-soft z-10">
      <div className="flex items-center gap-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center shadow-glow">
            <span className="text-primary-foreground font-bold text-sm">八</span>
          </div>
          <div className="leading-tight">
            <div className="font-bold text-foreground text-sm">八爪鱼AI</div>
            <div className="text-[10px] text-muted-foreground">Octopus AI Platform</div>
          </div>
        </div>
        <nav className="flex items-center gap-1">
          {navItems.map((item, i) => (
            <button
              key={item}
              className={`px-4 py-1.5 text-sm rounded-lg transition-all ${
                i === 0
                  ? "bg-accent text-accent-foreground font-medium"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
              }`}
            >
              {item}
            </button>
          ))}
        </nav>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative w-9 h-9 rounded-full hover:bg-muted/60 flex items-center justify-center transition-colors">
          <Bell className="w-4 h-4 text-muted-foreground" />
          <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-destructive rounded-full" />
        </button>
        <div className="flex items-center gap-2.5 pl-3 border-l border-border/60">
          <div className="text-right leading-tight">
            <div className="text-sm font-medium text-foreground">林夏</div>
            <div className="text-[10px] text-muted-foreground">运营总监 · 管理员</div>
          </div>
          <div className="w-9 h-9 rounded-full bg-gradient-primary flex items-center justify-center text-primary-foreground text-sm font-medium shadow-soft">
            林
          </div>
          <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
        </div>
      </div>
    </header>
  );
};

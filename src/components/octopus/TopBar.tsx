const navItems = ["AI数字员工", "模型市场", "AI数字大脑", "AI学习圈"];
const ACTIVE = "AI数字大脑";

export const TopBar = () => {
  return (
    <header className="h-16 flex items-center justify-between px-8 bg-card/80 backdrop-blur-md border-b border-border/60 shadow-soft z-10">
      <div className="flex items-center gap-3 w-56">
        <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow">
          <span className="text-primary-foreground font-bold">八</span>
        </div>
        <div className="leading-tight">
          <div className="font-bold text-foreground text-base tracking-tight">八爪鱼AI</div>
          <div className="text-[10px] text-muted-foreground">Octopus AI Brain</div>
        </div>
      </div>

      <nav className="flex items-center gap-2">
        {navItems.map((item) => (
          <button
            key={item}
            className={`px-5 py-2 text-sm rounded-lg transition-all ${
              item === ACTIVE
                ? "text-primary font-semibold relative"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {item}
            {item === ACTIVE && (
              <span className="absolute left-1/2 -translate-x-1/2 -bottom-[14px] w-8 h-0.5 rounded-full bg-gradient-primary" />
            )}
          </button>
        ))}
      </nav>

      <div className="flex items-center gap-2.5 w-56 justify-end">
        <div className="w-9 h-9 rounded-full bg-gradient-primary flex items-center justify-center text-primary-foreground text-sm font-medium shadow-soft">
          超
        </div>
        <div className="leading-tight">
          <div className="text-sm font-medium text-foreground">八爪鱼超管</div>
          <div className="text-[10px] text-muted-foreground">超级管理员</div>
        </div>
      </div>
    </header>
  );
};

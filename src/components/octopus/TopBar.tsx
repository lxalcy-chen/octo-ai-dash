import { NavLink, useLocation } from "react-router-dom";

const navItems = [
  { label: "AI数字员工", to: "/ai-employee" },
  { label: "模型市场", to: "/model-market" },
  { label: "AI数字大脑", to: "/ai-brain" },
  { label: "AI学习圈", to: "/learning" },
];

export const TopBar = () => {
  const { pathname } = useLocation();
  const isBrain = pathname.startsWith("/ai-brain");

  return (
    <header className="h-16 flex items-center justify-between px-8 bg-card/80 backdrop-blur-md border-b border-border/60 shadow-soft z-10">
      <div className="flex items-center gap-3 w-56">
        <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow">
          <span className="text-primary-foreground font-bold">八</span>
        </div>
        <div className="leading-tight">
          <div className="font-bold text-foreground text-base tracking-tight">八爪鱼AI</div>
          <div className="text-[10px] text-muted-foreground">Octopus AI Platform</div>
        </div>
      </div>

      <nav className="flex items-center gap-2">
        {navItems.map((item) => (
          <NavLink
            key={item.label}
            to={item.to}
            className={({ isActive }) =>
              `relative px-5 py-2 text-sm rounded-lg transition-all ${
                isActive
                  ? "text-primary font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`
            }
          >
            {({ isActive }) => (
              <>
                {item.label}
                {isActive && (
                  <span className="absolute left-1/2 -translate-x-1/2 -bottom-[14px] w-8 h-0.5 rounded-full bg-gradient-primary" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="flex items-center gap-2.5 w-56 justify-end">
        <div className="w-9 h-9 rounded-full bg-gradient-primary flex items-center justify-center text-primary-foreground text-sm font-medium shadow-soft">
          {isBrain ? "超" : "夏"}
        </div>
        <div className="leading-tight">
          <div className="text-sm font-medium text-foreground">
            {isBrain ? "八爪鱼超管" : "林夏"}
          </div>
          <div className="text-[10px] text-muted-foreground">
            {isBrain ? "超级管理员" : "运营总监"}
          </div>
        </div>
      </div>
    </header>
  );
};

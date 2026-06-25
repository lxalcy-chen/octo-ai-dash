import { NavLink, useLocation } from "react-router-dom";
import { Check, ChevronDown, Database, ShieldAlert, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  EMPLOYEE_DATA_SOURCE_EVENT,
  EmployeeDataSourceId,
  employeeDataSources,
  getStoredEmployeeDataSource,
  setStoredEmployeeDataSource,
} from "./dataSources";

const navItems = [
  { label: "AI数字员工", to: "/ai-employee" },
  { label: "模型市场", to: "/model-market" },
  { label: "AI数字大脑", to: "/ai-brain" },
  { label: "AI学习场", to: "/learning" },
];

export const TopBar = () => {
  const { pathname } = useLocation();
  const isBrain = pathname.startsWith("/ai-brain");
  const isEmployee = pathname.startsWith("/ai-employee");
  const [source, setSource] = useState<EmployeeDataSourceId>(() => getStoredEmployeeDataSource());
  const [open, setOpen] = useState(false);
  const switcherRef = useRef<HTMLDivElement | null>(null);
  const activeSource = employeeDataSources.find((item) => item.id === source) ?? employeeDataSources[1];

  useEffect(() => {
    const handleSourceChange = (event: Event) => {
      const nextSource = (event as CustomEvent<EmployeeDataSourceId>).detail;
      setSource(nextSource);
    };
    const handlePointerDown = (event: PointerEvent) => {
      if (!switcherRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    window.addEventListener(EMPLOYEE_DATA_SOURCE_EVENT, handleSourceChange);
    window.addEventListener("pointerdown", handlePointerDown);
    return () => {
      window.removeEventListener(EMPLOYEE_DATA_SOURCE_EVENT, handleSourceChange);
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  const selectSource = (nextSource: EmployeeDataSourceId) => {
    setSource(nextSource);
    setStoredEmployeeDataSource(nextSource);
    setOpen(false);
  };

  return (
    <header className="h-16 flex items-center justify-between px-8 bg-white/58 backdrop-blur-2xl border-b border-blue-100/80 shadow-[0_10px_28px_rgba(38,100,190,0.07)] z-10">
      <div className="flex items-center gap-3 w-72">
        <div className="grid h-12 w-12 place-items-center">
          <img src="/logo-transparent.png" alt="公司 Logo" className="h-11 w-11 object-contain" />
        </div>
        <div className="text-[15px] font-bold text-foreground whitespace-nowrap">八爪鱼Agent丨电商AI合伙人</div>
      </div>

      <nav className="flex items-center gap-2">
        {navItems.map((item) => (
          <NavLink
            key={item.label}
            to={item.to}
            className={({ isActive }) =>
              `relative px-4 py-2 text-sm rounded-full transition-all ${
                isActive ? "topbar-active-idle bg-blue-50 text-primary font-bold shadow-soft" : "text-muted-foreground hover:bg-white/60 hover:text-foreground"
              }`
            }
          >
            {({ isActive }) => (
              <>
                {item.label}
                {isActive && <span className="absolute left-1/2 -translate-x-1/2 -bottom-[9px] h-0.5 w-8 rounded-full bg-gradient-primary shadow-[0_0_14px_rgba(47,124,255,0.55)]" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div ref={switcherRef} className="relative flex items-center gap-2">
        <div className="flex h-12 min-w-[210px] items-center justify-end gap-2 rounded-full border border-blue-100/80 bg-white px-2.5 py-1.5 shadow-soft transition hover:-translate-y-0.5 hover:border-primary/30">
          <button
            type="button"
            className="flex min-w-0 flex-1 items-center gap-2.5 rounded-full px-1.5 py-0.5 text-left transition"
            onClick={() => isEmployee && setOpen((current) => !current)}
            aria-haspopup={isEmployee ? "dialog" : undefined}
            aria-expanded={isEmployee ? open : undefined}
          >
            <div className={`relative grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full border border-white/70 shadow-soft ${activeSource.tone === "risk" && isEmployee ? "bg-gradient-to-br from-orange-100 via-white to-red-100 text-orange-600" : "bg-gradient-to-br from-[#EEF6FF] via-white to-[#BFE2FF] text-primary"}`}>
              <div className="absolute inset-x-1 bottom-0 h-4 rounded-t-full bg-current/10" />
              <UserRound className="relative h-5 w-5" />
            </div>
            <div className="min-w-0 leading-tight">
              <div className="truncate text-sm font-bold text-foreground">{isBrain ? "八爪鱼超管" : "林夏"}</div>
              <div className="truncate text-[10px] text-muted-foreground">{isBrain ? "超级管理员" : isEmployee ? activeSource.label : "运营总监"}</div>
            </div>
            {isEmployee && <ChevronDown className={`ml-auto h-3.5 w-3.5 shrink-0 text-muted-foreground transition ${open ? "rotate-180" : ""}`} />}
          </button>
        </div>

        {isEmployee && open && (
          <div className="absolute right-0 top-[calc(100%+10px)] z-50 w-[372px] rounded-[22px] border border-blue-100 bg-white p-3 shadow-[0_24px_70px_-32px_rgba(37,99,235,0.55)]">
            <div className="px-2 py-1">
              <div className="text-sm font-bold text-foreground">切换数据模式</div>
              <div className="mt-1 text-[11px] text-muted-foreground">切换后成交、利润、图表、AI 洞察和任务建议会同步变化。</div>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {employeeDataSources.map((item) => {
                const selected = item.id === source;
                const Icon = item.tone === "risk" ? ShieldAlert : Database;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`min-h-[146px] rounded-2xl border p-3 text-left transition duration-300 hover:-translate-y-0.5 ${
                      selected
                        ? item.tone === "risk"
                          ? "border-orange-200 bg-orange-50 shadow-soft"
                          : "border-primary/25 bg-blue-50 shadow-soft"
                        : "border-blue-100 bg-white hover:border-primary/20"
                    }`}
                    onClick={() => selectSource(item.id)}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl ${item.tone === "risk" ? "bg-orange-100 text-orange-600" : "bg-blue-100 text-primary"}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      {selected && <Check className={`mt-1 h-4 w-4 shrink-0 ${item.tone === "risk" ? "text-orange-600" : "text-primary"}`} />}
                    </div>
                    <div className="mt-3 text-sm font-bold text-foreground">{item.name}</div>
                    <div className="mt-1 min-h-[34px] text-[11px] leading-relaxed text-muted-foreground">{item.description}</div>
                    <div className={`mt-2 inline-flex rounded-full px-2 py-1 text-[10px] font-bold ${item.tone === "risk" ? "bg-orange-100 text-orange-700" : "bg-success/10 text-success"}`}>
                      {item.badge}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

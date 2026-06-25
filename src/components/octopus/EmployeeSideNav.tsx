import { Bot, ChevronDown, Database, FileBarChart, History, ListChecks, Plus, Sparkles, Store } from "lucide-react";
import { useState } from "react";

const items = [
  { icon: Bot, label: "智能体", active: true },
  { icon: History, label: "历史问答" },
  { icon: ListChecks, label: "任务中心" },
  { icon: Database, label: "数据源" },
  { icon: FileBarChart, label: "报表中心" },
];

const storePlatforms = [
  { label: "淘宝", logo: "/pingtai/taobao.png" },
  { label: "京东", logo: "/pingtai/jd.png" },
  { label: "抖音", logo: "/pingtai/douyin.png" },
  { label: "拼多多", logo: "/pingtai/pdd.png" },
];

export const EmployeeSideNav = () => {
  const [storeExpanded, setStoreExpanded] = useState(true);

  return (
    <aside className="employee-side-nav flex w-60 flex-col overflow-y-auto border-r border-blue-100/80 bg-blue-50/72 py-3 shadow-[10px_0_32px_rgba(38,100,190,0.04)] scrollbar-thin">
      <button className="side-create-idle mx-3 mb-3 flex items-center justify-center gap-2 rounded-2xl border border-blue-200/55 bg-blue-500/90 py-2.5 text-sm font-bold text-white shadow-[0_14px_30px_-22px_rgba(37,99,235,0.85)] transition hover:bg-blue-500">
        <Plus className="h-4 w-4" />
        新建智能体
      </button>

      <button className="side-active-idle relative mx-2 flex items-center gap-2.5 rounded-2xl border border-blue-200/55 bg-white/76 px-3 py-2.5 text-sm font-bold text-primary shadow-soft transition-all">
        <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-gradient-primary shadow-[0_0_14px_rgba(47,124,255,0.42)]" />
        <Bot className="h-4 w-4" />
        <span className="flex-1 text-left">智能体</span>
      </button>

      <div className="mx-2">
        <button
          type="button"
          className="flex w-full items-center gap-2.5 rounded-2xl px-3 py-2.5 text-sm font-bold text-slate-600 transition-all hover:-translate-y-0.5 hover:bg-blue-50/90 hover:text-primary"
          onClick={() => setStoreExpanded((current) => !current)}
          aria-expanded={storeExpanded}
        >
          <Store className="h-4 w-4" />
          <span className="flex-1 text-left">店铺管理</span>
          <ChevronDown className={`h-3.5 w-3.5 text-slate-600 transition-transform ${storeExpanded ? "rotate-180" : ""}`} />
        </button>

        {storeExpanded && (
          <div className="mb-1 ml-6 mt-1 space-y-1 border-l border-blue-100/80 pl-2">
            {storePlatforms.map((platform) => (
              <button
                key={platform.label}
                type="button"
                className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-600 transition-all hover:-translate-y-0.5 hover:bg-blue-50/90 hover:text-primary"
              >
                <img src={platform.logo} alt={`${platform.label} LOGO`} className="h-4 w-4 shrink-0 rounded-full object-contain opacity-85 saturate-75 contrast-110" />
                <span className="flex-1 text-left">{platform.label}</span>
              </button>
            ))}
            <button
              type="button"
              className="flex w-full items-center gap-2 rounded-xl bg-primary/5 px-2.5 py-2 text-xs font-semibold text-primary/70 transition-colors hover:bg-primary/10"
            >
              <Plus className="h-3 w-3" />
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
            className="mx-2 flex items-center gap-2.5 rounded-2xl px-3 py-2.5 text-sm font-bold text-slate-600 transition-all hover:-translate-y-0.5 hover:bg-blue-50/90 hover:text-primary"
          >
            <Icon className="h-4 w-4" />
            <span className="flex-1 text-left">{item.label}</span>
          </button>
        );
      })}

      <div className="mx-3 mt-auto block cursor-default rounded-2xl border border-blue-100/70 bg-white/64 p-3 text-left shadow-soft">
        <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-primary">
          <Sparkles className="h-3 w-3" />
          本月任务额度
        </div>
        <div className="mb-2 text-xs font-bold text-slate-600">已用 1,284 / 3,000</div>
        <div className="h-1.5 overflow-hidden rounded-full bg-blue-50">
          <div className="quota-shimmer h-full bg-gradient-primary" style={{ width: "42%" }} />
        </div>
      </div>
    </aside>
  );
};

import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  LineChart as LineIcon,
  ShoppingBag,
  Users,
  Coins,
  Shield,
  CheckCircle2,
  Layers,
  Activity,
  Maximize2,
  Sparkles,
  Calendar,
  Clock,
  AlertTriangle,
} from "lucide-react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

// 12 KPI cards — first 4 are "core" (large/highlighted), rest are secondary
const kpis = [
  { label: "GMV", value: "7740.00", unit: "万", prefix: "¥", icon: DollarSign, delta: "+14.8%", up: true, prev: "上期 ¥6742.51万", core: true },
  { label: "净销售额", value: "7275.60", unit: "万", prefix: "¥", icon: LineIcon, delta: "+14.8%", up: true, prev: "上期 ¥6337.96万", core: true },
  { label: "订单量", value: "128,500", unit: "单", prefix: "", icon: ShoppingBag, delta: "+14.8%", up: true, prev: "上期 111,957单", core: true },
  { label: "客单价", value: "60.23", unit: "", prefix: "¥", icon: Users, delta: "+0.1%", up: true, prev: "上期 ¥60.21", core: true },
  { label: "净销售成本", value: "4365.36", unit: "万", prefix: "¥", icon: Coins, delta: "+14.8%", up: true, prev: "上期 ¥3802.78万" },
  { label: "退款金额", value: "464.40", unit: "万", prefix: "¥", icon: Maximize2, delta: "+14.8%", up: false, prev: "上期 ¥404.55万" },
  { label: "退款率", value: "6.0", unit: "%", prefix: "", icon: Shield, delta: "+0%", up: true, prev: "上期 6.0%" },
  { label: "毛利", value: "2910.24", unit: "万", prefix: "¥", icon: DollarSign, delta: "+14.8%", up: true, prev: "上期 ¥2535.18万" },
  { label: "毛利率", value: "40.0", unit: "%", prefix: "", icon: CheckCircle2, delta: "+0%", up: true, prev: "上期 40.0%" },
  { label: "净利润", value: "513.84", unit: "万", prefix: "¥", icon: Layers, delta: "+27.5%", up: true, prev: "上期 ¥403.04万" },
  { label: "净利率", value: "7.0", unit: "%", prefix: "", icon: Activity, delta: "+1.1%", up: true, prev: "上期 5.9%" },
  { label: "复购率", value: "32.4", unit: "%", prefix: "", icon: Users, delta: "+2.1%", up: true, prev: "上期 30.3%" },
];

const trendData = Array.from({ length: 14 }, (_, i) => ({
  day: `5/${i + 1}`,
  GMV: Math.round(450 + Math.sin(i / 2) * 120 + Math.random() * 80),
  净销售额: Math.round(420 + Math.cos(i / 2) * 100 + Math.random() * 60),
}));

const costs = [
  { label: "推广费", value: "¥928.80万", pct: "12.0%", color: "from-blue-500 to-blue-400" },
  { label: "达人佣金", value: "¥619.20万", pct: "8.0%", color: "from-sky-500 to-cyan-400" },
  { label: "发货费", value: "¥384.00万", pct: "5.0%", color: "from-cyan-500 to-teal-400" },
  { label: "平台服务费", value: "¥464.40万", pct: "6.0%", color: "from-indigo-500 to-blue-400" },
  { label: "总费用", value: "¥2396.40万", pct: "31.0%", color: "from-violet-500 to-indigo-500" },
];

const goals = [
  { title: "月度GMV目标", value: "¥6120.00万", target: "目标: ¥8500.00万", pct: 72, status: "达标", percent: "72%", remain: "剩余 22天", daily: "日均需 ¥108.18万", color: "bg-gradient-primary" },
  { title: "月度净利目标", value: "¥782.00万", target: "目标: ¥1250.00万", pct: 62.6, status: "未达标", percent: "62.6%", remain: "剩余 22天", daily: "日均需 ¥21.27万", gap: "缺口 ¥468.00万", warn: "退款率偏高 + 推广费用超支", color: "bg-gradient-to-r from-amber-500 to-orange-400" },
  { title: "季度订单量目标", value: "¥31.20万", target: "目标: ¥45.00万", pct: 69.3, status: "达标", percent: "69.3%", remain: "剩余 52天", daily: "日均需 2,654", color: "bg-gradient-primary" },
  { title: "年度毛利率目标", value: "38.50%", target: "目标: 42.00%", pct: 91.7, status: "未达标", percent: "91.7%", remain: "剩余 236天", daily: "日均需 0", gap: "缺口 0.035%", warn: "原材料成本上涨", color: "bg-gradient-to-r from-amber-500 to-orange-400" },
];

export const Dashboard = () => {
  return (
    <div className="p-6 space-y-5 animate-fade-in">
      {/* Tabs */}
      <div className="flex items-center gap-2">
        <button className="px-3 py-1.5 text-xs rounded-lg border border-border/60 text-muted-foreground hover:bg-muted/60">+ 新建对话</button>
        <button className="px-3 py-1.5 text-xs rounded-lg bg-accent text-primary font-medium flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-primary" />
          AI全域经营总览
          <span className="ml-1 text-muted-foreground hover:text-foreground">×</span>
        </button>
      </div>

      {/* Filter bar */}
      <div className="glass-card p-4 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-primary flex items-center justify-center shadow-soft">
            <Calendar className="w-4 h-4 text-primary-foreground" />
          </div>
          <div className="flex items-center gap-2 text-sm">
            <div className="px-3 py-1.5 rounded-lg bg-muted/60 text-foreground font-medium">2026/05/01</div>
            <span className="text-muted-foreground">~</span>
            <div className="px-3 py-1.5 rounded-lg bg-muted/60 text-foreground font-medium">2026/05/09</div>
          </div>
        </div>
        <div className="flex items-center gap-5 text-xs">
          <FilterPill label="平台" value="全部" />
          <FilterPill label="店铺" value="全部店铺" />
          <FilterPill label="对比时间" value="2025年" extra="vs 2026年" />
        </div>
      </div>

      {/* KPI rows: 4 core large + 8 secondary smaller (6+2 layout: row1: 4 core + 2, row2: 6) */}
      <div className="grid grid-cols-6 gap-4">
        {kpis.slice(0, 4).map((k) => (
          <CoreKpi key={k.label} k={k} />
        ))}
        {kpis.slice(4, 6).map((k) => (
          <SecondaryKpi key={k.label} k={k} />
        ))}
        {kpis.slice(6, 12).map((k) => (
          <SecondaryKpi key={k.label} k={k} />
        ))}
      </div>

      {/* Sales trend */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center">
              <LineIcon className="w-4 h-4 text-primary-foreground" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-foreground">销售趋势</h2>
              <p className="text-[11px] text-muted-foreground">近14天 GMV 与净销售额走势</p>
            </div>
          </div>
          <AiBadge />
        </div>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 8, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="gmv" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="net" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--primary-glow))" stopOpacity={0.28} />
                  <stop offset="100%" stopColor="hsl(var(--primary-glow))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 12, fontSize: 12 }} />
              <Area type="monotone" dataKey="GMV" stroke="hsl(var(--primary))" strokeWidth={2.5} fill="url(#gmv)" />
              <Area type="monotone" dataKey="净销售额" stroke="hsl(var(--primary-glow))" strokeWidth={2} fill="url(#net)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Cost structure */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center">
              <DollarSign className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-foreground">费用结构</h2>
              <p className="text-[11px] text-muted-foreground">各项费用及占GMV比例</p>
            </div>
          </div>
          <AiBadge />
        </div>
        <div className="grid grid-cols-5 gap-3">
          {costs.map((c) => (
            <div key={c.label} className="rounded-xl border border-border/60 bg-muted/30 p-3.5">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-muted-foreground">{c.label}</span>
                <span className="text-primary font-semibold">{c.pct}</span>
              </div>
              <div className="text-base font-semibold text-foreground mb-2">{c.value}</div>
              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                <div className={`h-full rounded-full bg-gradient-to-r ${c.color}`} style={{ width: c.pct }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Goals */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center">
              <Clock className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-foreground">经营目标追踪</h2>
              <p className="text-[11px] text-muted-foreground">2/4 达标</p>
            </div>
          </div>
          <AiBadge />
        </div>
        <div className="grid grid-cols-4 gap-3">
          {goals.map((g) => (
            <div key={g.title} className="rounded-xl border border-border/60 bg-muted/20 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-xs text-muted-foreground">{g.title}</div>
                <span className={`text-[10px] px-2 py-0.5 rounded-md flex items-center gap-1 ${
                  g.status === "达标" ? "bg-success/15 text-success" : "bg-warning/15 text-warning"
                }`}>
                  {g.status === "达标" ? <CheckCircle2 className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                  {g.status}
                </span>
              </div>
              <div className="flex items-baseline justify-between">
                <div className="text-lg font-bold text-foreground tracking-tight">{g.value}</div>
                <div className="text-[10px] text-muted-foreground">{g.target}</div>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${g.color}`} style={{ width: `${g.pct}%` }} />
              </div>
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold text-foreground">{g.percent}</div>
                {g.gap && (
                  <span className="text-[10px] bg-destructive/90 text-destructive-foreground px-2 py-0.5 rounded-md">
                    {g.gap}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                <span>{g.remain}</span>
                <span>{g.daily}</span>
              </div>
              {g.warn && (
                <div className="flex items-center gap-1 text-[10px] text-warning bg-warning/10 px-2 py-1.5 rounded-md">
                  <AlertTriangle className="w-3 h-3" />
                  {g.warn}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const FilterPill = ({ label, value, extra }: { label: string; value: string; extra?: string }) => (
  <div className="flex items-center gap-2">
    <span className="text-muted-foreground">{label}</span>
    <button className="px-3 py-1.5 rounded-lg border border-border/60 bg-card text-foreground font-medium flex items-center gap-1.5 min-w-[110px] justify-between">
      {value}
      <TrendingDown className="w-3 h-3 text-muted-foreground rotate-[-90deg]" />
    </button>
    {extra && (
      <>
        <span className="text-muted-foreground text-[10px]">vs</span>
        <button className="px-3 py-1.5 rounded-lg border border-border/60 bg-card text-foreground font-medium flex items-center gap-1.5 min-w-[90px] justify-between">
          2026年
          <TrendingDown className="w-3 h-3 text-muted-foreground rotate-[-90deg]" />
        </button>
      </>
    )}
  </div>
);

const AiBadge = () => (
  <button className="text-[11px] px-2 py-1 rounded-md border border-primary/30 text-primary bg-primary/5 flex items-center gap-1 hover:bg-primary/10 transition-colors">
    <Sparkles className="w-3 h-3" />
    AI
  </button>
);

type Kpi = (typeof import("./Dashboard"))["kpis" extends never ? never : never];

const CoreKpi = ({ k }: { k: any }) => {
  const Icon = k.icon;
  return (
    <div className="col-span-3 lg:col-span-2 xl:col-span-1 relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-white via-blue-50/60 to-sky-100/40 p-5 shadow-card hover:shadow-glow transition-shadow group">
      <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-gradient-primary opacity-15 blur-2xl" />
      <div className="flex items-center justify-between mb-3 relative">
        <div className="text-sm text-foreground/80 font-medium">{k.label}</div>
        <div className="flex items-center gap-1">
          <div className="w-7 h-7 rounded-lg bg-gradient-primary flex items-center justify-center shadow-soft">
            <Icon className="w-3.5 h-3.5 text-primary-foreground" />
          </div>
          <AiBadge />
        </div>
      </div>
      <div className="flex items-baseline gap-1 mb-2 relative">
        {k.prefix && <span className="text-base font-semibold text-foreground">{k.prefix}</span>}
        <span className="text-3xl font-bold tracking-tight bg-gradient-primary bg-clip-text text-transparent">{k.value}</span>
        {k.unit && <span className="text-sm text-muted-foreground">{k.unit}</span>}
      </div>
      <div className="flex items-center gap-2 text-[11px] relative">
        <span className={`flex items-center gap-0.5 font-medium ${k.up ? "text-success" : "text-destructive"}`}>
          {k.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {k.delta}
        </span>
        <span className="text-muted-foreground">{k.prev}</span>
      </div>
    </div>
  );
};

const SecondaryKpi = ({ k }: { k: any }) => {
  const Icon = k.icon;
  return (
    <div className="rounded-xl border border-border/60 bg-card/80 p-3.5 hover:border-primary/30 hover:shadow-soft transition-all">
      <div className="flex items-center justify-between mb-2">
        <div className="text-xs text-muted-foreground">{k.label}</div>
        <div className="flex items-center gap-1">
          <div className="w-6 h-6 rounded-md bg-accent flex items-center justify-center">
            <Icon className="w-3 h-3 text-primary" />
          </div>
          <AiBadge />
        </div>
      </div>
      <div className="flex items-baseline gap-1 mb-1.5">
        {k.prefix && <span className="text-xs font-medium text-foreground">{k.prefix}</span>}
        <span className="text-xl font-bold text-foreground tracking-tight">{k.value}</span>
        {k.unit && <span className="text-[11px] text-muted-foreground">{k.unit}</span>}
      </div>
      <div className="flex items-center gap-1.5 text-[10px]">
        <span className={`flex items-center gap-0.5 font-medium ${k.up ? "text-success" : "text-destructive"}`}>
          {k.up ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
          {k.delta}
        </span>
        <span className="text-muted-foreground truncate">{k.prev}</span>
      </div>
    </div>
  );
};

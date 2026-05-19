import { TrendingUp, TrendingDown, ShoppingBag, Users, Target, DollarSign, AlertTriangle } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, BarChart, Bar } from "recharts";

const kpis = [
  { label: "成交额", value: "¥ 1,284,560", delta: "+12.4%", up: true, icon: DollarSign, gradient: "bg-gradient-kpi-1" },
  { label: "订单数", value: "8,642", delta: "+5.8%", up: true, icon: ShoppingBag, gradient: "bg-gradient-kpi-2" },
  { label: "访客数", value: "42,318", delta: "+9.1%", up: true, icon: Users, gradient: "bg-gradient-kpi-3" },
  { label: "转化率", value: "3.42%", delta: "-0.4%", up: false, icon: Target, gradient: "bg-gradient-kpi-4" },
];

const trendData = Array.from({ length: 14 }, (_, i) => ({
  day: `${i + 1}日`,
  成交额: Math.round(60000 + Math.sin(i / 2) * 25000 + Math.random() * 20000),
  订单数: Math.round(300 + Math.cos(i / 2) * 120 + Math.random() * 80),
}));

const topProducts = [
  { name: "智能降噪耳机 Pro", sales: 1842, revenue: "¥ 368,400", pct: 92 },
  { name: "便携咖啡机 Mini", sales: 1520, revenue: "¥ 228,000", pct: 76 },
  { name: "人体工学椅 V2", sales: 980, revenue: "¥ 294,000", pct: 58 },
  { name: "无线充电器 15W", sales: 864, revenue: "¥ 86,400", pct: 43 },
  { name: "全自动扫地机器人", sales: 612, revenue: "¥ 244,800", pct: 31 },
];

const anomalies = [
  { type: "退款激增", count: 24, level: "high" },
  { type: "物流延迟", count: 18, level: "mid" },
  { type: "支付失败", count: 9, level: "mid" },
  { type: "库存预警", count: 6, level: "low" },
];

export const Dashboard = () => {
  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground tracking-tight">运营仪表盘</h1>
          <p className="text-sm text-muted-foreground mt-1">AI 数字员工 · 实时为您监控店铺核心指标</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
          数据更新于 2 分钟前
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        {kpis.map((k) => (
          <div key={k.label} className="glass-card p-4 relative overflow-hidden group hover:shadow-glow transition-shadow">
            <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full ${k.gradient} opacity-10 blur-xl`} />
            <div className="flex items-center justify-between mb-3">
              <div className={`w-9 h-9 rounded-xl ${k.gradient} flex items-center justify-center shadow-soft`}>
                <k.icon className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className={`text-xs flex items-center gap-0.5 font-medium ${k.up ? "text-success" : "text-destructive"}`}>
                {k.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {k.delta}
              </span>
            </div>
            <div className="text-xs text-muted-foreground mb-1">{k.label}</div>
            <div className="text-xl font-semibold text-foreground tracking-tight">{k.value}</div>
          </div>
        ))}
      </div>

      {/* Trend chart */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-semibold text-foreground">销售趋势</h2>
            <p className="text-xs text-muted-foreground">最近 14 天 · 成交额与订单数</p>
          </div>
          <div className="flex gap-2 text-xs">
            {["日", "周", "月"].map((t, i) => (
              <button key={t} className={`px-3 py-1 rounded-md transition-colors ${i === 1 ? "bg-accent text-accent-foreground font-medium" : "text-muted-foreground hover:bg-muted/60"}`}>{t}</button>
            ))}
          </div>
        </div>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="grad1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="grad2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--primary-glow))" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="hsl(var(--primary-glow))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 12, fontSize: 12 }} />
              <Area type="monotone" dataKey="成交额" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#grad1)" />
              <Area type="monotone" dataKey="订单数" stroke="hsl(var(--primary-glow))" strokeWidth={2} fill="url(#grad2)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* TOP 5 Products */}
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-foreground">TOP 5 商品销售</h2>
              <p className="text-xs text-muted-foreground">按销量排序</p>
            </div>
            <button className="text-xs text-primary hover:underline">查看全部</button>
          </div>
          <div className="space-y-3">
            {topProducts.map((p, i) => (
              <div key={p.name} className="group">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold ${
                      i < 3 ? "bg-gradient-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    }`}>{i + 1}</span>
                    <span className="font-medium text-foreground">{p.name}</span>
                  </div>
                  <span className="text-muted-foreground">{p.sales} 件 · <span className="text-foreground font-medium">{p.revenue}</span></span>
                </div>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-primary rounded-full transition-all" style={{ width: `${p.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Anomalies */}
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-destructive/10 flex items-center justify-center">
                <AlertTriangle className="w-4 h-4 text-destructive" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-foreground">异常订单统计</h2>
                <p className="text-xs text-muted-foreground">今日发现 57 起异常</p>
              </div>
            </div>
            <button className="text-xs text-primary hover:underline">处理</button>
          </div>
          <div className="h-32 -mx-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={anomalies} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="type" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 12, fontSize: 12 }} cursor={{ fill: "hsl(var(--accent))" }} />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-4 gap-2 mt-3 pt-3 border-t border-border/60">
            {anomalies.map((a) => (
              <div key={a.type} className="text-center">
                <div className="text-base font-semibold text-foreground">{a.count}</div>
                <div className="text-[10px] text-muted-foreground">{a.type}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

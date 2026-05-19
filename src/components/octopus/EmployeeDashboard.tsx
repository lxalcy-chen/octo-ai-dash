import { TrendingUp, TrendingDown, DollarSign, ShoppingBag, Users, Percent, AlertTriangle } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts";

const kpis = [
  { label: "今日成交额", value: "¥ 1,284,650", delta: "+12.4%", up: true, icon: DollarSign, grad: "bg-gradient-kpi-1" },
  { label: "订单数", value: "8,247", delta: "+8.1%", up: true, icon: ShoppingBag, grad: "bg-gradient-kpi-2" },
  { label: "访客数", value: "62,830", delta: "+3.6%", up: true, icon: Users, grad: "bg-gradient-kpi-3" },
  { label: "转化率", value: "13.12%", delta: "-0.8%", up: false, icon: Percent, grad: "bg-gradient-kpi-4" },
];

const trend = Array.from({ length: 14 }, (_, i) => ({
  d: `${i + 1}日`,
  v: 60 + Math.round(Math.sin(i / 2) * 20 + Math.random() * 30 + i * 4),
}));

const top5 = [
  { name: "无线降噪耳机 Pro", sales: 1284 },
  { name: "智能手表 S9", sales: 1102 },
  { name: "便携蓝牙音箱", sales: 924 },
  { name: "高速氮化镓充电器", sales: 812 },
  { name: "人体工学键盘", sales: 654 },
];

const anomalies = [
  { t: "退款激增", n: 24, c: "text-destructive" },
  { t: "物流延迟", n: 18, c: "text-warning" },
  { t: "支付失败", n: 9, c: "text-warning" },
  { t: "库存预警", n: 6, c: "text-primary" },
];

export const EmployeeDashboard = () => {
  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">运营仪表盘</h1>
          <p className="text-xs text-muted-foreground mt-1">实时洞察 · AI 数字员工已为你监控 12 项指标</p>
        </div>
        <div className="flex gap-2">
          {["今日", "近 7 天", "近 30 天"].map((t, i) => (
            <button key={t} className={`px-3 py-1.5 text-xs rounded-lg border ${i === 0 ? "bg-gradient-primary text-primary-foreground border-transparent shadow-soft" : "bg-card border-border text-muted-foreground hover:text-foreground"}`}>{t}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="glass-card p-5 relative overflow-hidden">
              <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full ${k.grad} opacity-10`} />
              <div className="flex items-center justify-between mb-3">
                <div className={`w-9 h-9 rounded-xl ${k.grad} flex items-center justify-center shadow-soft`}>
                  <Icon className="w-4 h-4 text-primary-foreground" />
                </div>
                <span className={`text-xs flex items-center gap-0.5 font-medium ${k.up ? "text-success" : "text-destructive"}`}>
                  {k.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />} {k.delta}
                </span>
              </div>
              <div className="text-xs text-muted-foreground">{k.label}</div>
              <div className="text-2xl font-bold text-foreground mt-1 tracking-tight">{k.value}</div>
            </div>
          );
        })}
      </div>

      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-sm font-semibold text-foreground">成交趋势</div>
            <div className="text-[11px] text-muted-foreground">近 14 日 GMV 走势</div>
          </div>
        </div>
        <div className="h-56">
          <ResponsiveContainer>
            <AreaChart data={trend}>
              <defs>
                <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(217 91% 60%)" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="hsl(217 91% 60%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(214 32% 91%)" />
              <XAxis dataKey="d" tick={{ fontSize: 11, fill: "hsl(215 16% 47%)" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "hsl(215 16% 47%)" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid hsl(214 32% 91%)", fontSize: 12 }} />
              <Area type="monotone" dataKey="v" stroke="hsl(217 91% 60%)" strokeWidth={2.5} fill="url(#g)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="glass-card p-5">
          <div className="text-sm font-semibold text-foreground mb-1">TOP 5 商品销售</div>
          <div className="text-[11px] text-muted-foreground mb-3">按销量排序</div>
          <div className="h-56">
            <ResponsiveContainer>
              <BarChart data={top5} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214 32% 91%)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: "hsl(215 16% 47%)" }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: "hsl(215 16% 47%)" }} axisLine={false} tickLine={false} width={110} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid hsl(214 32% 91%)", fontSize: 12 }} />
                <Bar dataKey="sales" fill="hsl(217 91% 60%)" radius={[0, 6, 6, 0]} barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="text-sm font-semibold text-foreground">异常订单统计</div>
              <div className="text-[11px] text-muted-foreground">今日共 57 起 · AI 已自动分类</div>
            </div>
            <AlertTriangle className="w-4 h-4 text-warning" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {anomalies.map((a) => (
              <div key={a.t} className="p-3 rounded-xl bg-muted/40 border border-border/60">
                <div className="text-[11px] text-muted-foreground">{a.t}</div>
                <div className={`text-2xl font-bold mt-1 ${a.c}`}>{a.n}</div>
              </div>
            ))}
          </div>
          <div className="mt-3 text-[11px] text-muted-foreground p-2.5 rounded-lg bg-accent/40 border border-primary/10">
            💡 建议优先处理"退款激增"，AI 已生成解决方案
          </div>
        </div>
      </div>
    </div>
  );
};

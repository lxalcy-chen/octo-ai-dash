import { Send, Sparkles, Paperclip, Mic, Bot } from "lucide-react";
import { useState } from "react";

const suggestions = [
  "昨日成交额最高的 5 个商品？",
  "分析本周转化率下降原因",
  "生成下个月运营增长方案",
];

const history = [
  { role: "user", text: "帮我看下今天的异常订单都有哪些类型？" },
  { role: "ai", text: "为您整理今日 57 起异常订单：退款激增 24 起（主要集中在 3C 品类）、物流延迟 18 起、支付失败 9 起、库存预警 6 起。建议优先处理退款问题，我已生成详细报告 ✅" },
  { role: "user", text: "退款的主要原因是什么？" },
  { role: "ai", text: "分析退款工单后，主要原因为：① 商品描述与实物不符 42%；② 物流破损 28%；③ 尺寸不合适 18%；④ 其他 12%。建议优化商品详情页图文。" },
];

export const ChatPanel = () => {
  const [input, setInput] = useState("");

  return (
    <>
      <div className="px-5 py-4 border-b border-border/60 flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow">
          <Bot className="w-4 h-4 text-primary-foreground" />
        </div>
        <div className="flex-1 leading-tight">
          <div className="text-sm font-semibold text-foreground">小八 · 运营分析师</div>
          <div className="text-[10px] text-muted-foreground flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-success" />
            在线 · 数字员工已接管 12 个任务
          </div>
        </div>
        <Sparkles className="w-4 h-4 text-primary" />
      </div>

      <div className="px-5 py-3 border-b border-border/60">
        <div className="text-[11px] text-muted-foreground mb-2 flex items-center gap-1">
          <Sparkles className="w-3 h-3" /> 试试这样问
        </div>
        <div className="flex flex-col gap-1.5">
          {suggestions.map((s) => (
            <button key={s} className="text-xs text-left px-3 py-2 rounded-lg bg-accent/60 hover:bg-accent text-accent-foreground transition-colors border border-primary/10">
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin px-5 py-4 space-y-4">
        {history.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            {m.role === "ai" && (
              <div className="w-7 h-7 rounded-lg bg-gradient-primary flex-shrink-0 mr-2 flex items-center justify-center">
                <Bot className="w-3.5 h-3.5 text-primary-foreground" />
              </div>
            )}
            <div className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
              m.role === "user"
                ? "bg-gradient-primary text-primary-foreground rounded-tr-sm shadow-soft"
                : "bg-card text-foreground rounded-tl-sm border border-border/60 shadow-soft"
            }`}>
              {m.text}
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-border/60 bg-card/80">
        <div className="flex items-end gap-2 p-2 rounded-2xl border border-border bg-background shadow-soft focus-within:border-primary/40 focus-within:shadow-glow transition-all">
          <button className="w-7 h-7 rounded-lg hover:bg-muted flex items-center justify-center text-muted-foreground">
            <Paperclip className="w-3.5 h-3.5" />
          </button>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="向小八提问，或下达任务…"
            className="flex-1 bg-transparent text-xs outline-none placeholder:text-muted-foreground py-1.5"
          />
          <button className="w-7 h-7 rounded-lg hover:bg-muted flex items-center justify-center text-muted-foreground">
            <Mic className="w-3.5 h-3.5" />
          </button>
          <button className="w-8 h-8 rounded-lg bg-gradient-primary text-primary-foreground flex items-center justify-center shadow-glow hover:opacity-95 transition-opacity">
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="text-[10px] text-muted-foreground mt-2 text-center">
          AI 回答仅供参考 · 由 八爪鱼 AI 数字大脑 驱动
        </div>
      </div>
    </>
  );
};

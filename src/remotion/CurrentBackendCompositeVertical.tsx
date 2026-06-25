import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useDelayRender,
  useVideoConfig,
} from "remotion";

const FPS = 30;
const W = 1080;
const H = 1920;
const END_SECONDS = 69.866;
export const CURRENT_BACKEND_COMPOSITE_FRAMES = Math.ceil(END_SECONDS * FPS);

type Caption = { start: number; end: number; text: string };
type Rect = { x: number; y: number; width: number; height: number; selector?: string; fallback?: boolean };
type Rects = {
  viewport?: { width: number; height: number };
  captures?: Record<string, { x: number; y: number; width: number; height: number }>;
  mainContentRect?: Rect | null;
  aiInsightRect?: Rect | null;
  profitMetricRect?: Rect | null;
  detailButtonRect?: Rect | null;
  aiInputRect?: Rect | null;
  feeOrRiskCardRects?: Rect[];
};

const sec = (frame: number) => frame / FPS;
const fr = (seconds: number) => seconds * FPS;
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const interp = (frame: number, input: number[], output: number[]) =>
  interpolate(frame, input, output, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const is = (time: number, start: number, end: number) => time >= start && time < end;
const fade = (frame: number, start: number, end: number, edge = 10) =>
  Math.min(interp(frame, [fr(start), fr(start) + edge], [0, 1]), interp(frame, [fr(end) - edge, fr(end)], [1, 0]));
const capture = (name: string) => staticFile(`demo-captures/${name}`);

const parseTime = (raw: string) => {
  const [hms, ms = "0"] = raw.split(",");
  const [h, m, s] = hms.split(":").map(Number);
  return h * 3600 + m * 60 + s + Number(ms) / 1000;
};

const parseSrt = (input: string): Caption[] =>
  input
    .trim()
    .split(/\r?\n\r?\n/)
    .map((block) => {
      const lines = block.split(/\r?\n/).filter(Boolean);
      const timing = lines.find((line) => line.includes("-->"));
      if (!timing) return null;
      const [start, end] = timing.split("-->").map((part) => part.trim());
      return { start: parseTime(start), end: parseTime(end), text: lines.slice(lines.indexOf(timing) + 1).join("") };
    })
    .filter(Boolean) as Caption[];

const useDemoData = () => {
  const [captions, setCaptions] = useState<Caption[] | null>(null);
  const [rects, setRects] = useState<Rects | null>(null);
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Loading current backend captures and SRT"));

  const load = useCallback(async () => {
    try {
      const [srtResponse, rectResponse] = await Promise.all([
        fetch(staticFile("6月25日(2).srt")),
        fetch(staticFile("demo-captures/rects.json")),
      ]);
      setCaptions(parseSrt(await srtResponse.text()));
      setRects(rectResponse.ok ? await rectResponse.json() : {});
      continueRender(handle);
    } catch (error) {
      cancelRender(error);
    }
  }, [cancelRender, continueRender, handle]);

  useEffect(() => {
    load();
  }, [load]);

  return { captions, rects };
};

const GlassLabel = ({ x, y, text, show = 1, tone = "blue" }: { x: number; y: number; text: string; show?: number; tone?: "blue" | "orange" | "cyan" }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      opacity: show,
      padding: "10px 16px",
      borderRadius: 999,
      background: "rgba(255,255,255,.78)",
      border: `1px solid ${tone === "orange" ? "rgba(255,138,31,.34)" : "rgba(22,119,255,.28)"}`,
      color: tone === "orange" ? "#B45309" : "#1254B8",
      fontSize: 22,
      fontWeight: 850,
      boxShadow: "0 16px 38px rgba(15,71,170,.12)",
      whiteSpace: "nowrap",
      backdropFilter: "blur(14px)",
    }}
  >
    {text}
  </div>
);

const SafeBackground = () => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#EAF5FF 0%,#F8FBFF 42%,#EDF6FF 100%)" }} />
    <div
      style={{
        position: "absolute",
        inset: 0,
        background:
          "linear-gradient(90deg,rgba(22,119,255,.05) 1px,transparent 1px),linear-gradient(180deg,rgba(22,119,255,.04) 1px,transparent 1px)",
        backgroundSize: "48px 48px",
        maskImage: "linear-gradient(to bottom, transparent 0, black 230px, black 1540px, transparent 1840px)",
      }}
    />
  </>
);

const FocusFrame = ({
  rect,
  show,
  pad = 12,
  color = "#1677FF",
  label,
}: {
  rect?: Rect | null;
  show: number;
  pad?: number;
  color?: string;
  label?: string;
}) => {
  const frame = useCurrentFrame();
  const r = rect ?? { x: 245, y: 150, width: 980, height: 560 };
  const draw = interp(frame, [frame - 1, frame + 14], [0, 1]);
  const x = r.x - pad;
  const y = r.y - pad;
  const width = r.width + pad * 2;
  const height = r.height + pad * 2;
  const dash = (width + height) * 2;

  return (
    <div style={{ position: "absolute", left: x, top: y, width, height, opacity: show, pointerEvents: "none" }}>
      <svg width={width} height={height} style={{ overflow: "visible" }}>
        <rect
          x={0}
          y={0}
          width={width}
          height={height}
          rx={18}
          fill="rgba(22,119,255,.035)"
          stroke={color}
          strokeWidth={3}
          strokeDasharray={dash}
          strokeDashoffset={dash * (1 - draw)}
          filter="drop-shadow(0 0 10px rgba(22,119,255,.28))"
        />
      </svg>
      {label ? (
        <div
          style={{
            position: "absolute",
            left: 12,
            top: -38,
            padding: "7px 12px",
            borderRadius: 12,
            background: "rgba(255,255,255,.88)",
            border: `1px solid ${color}44`,
            color,
            fontSize: 18,
            fontWeight: 850,
            whiteSpace: "nowrap",
          }}
        >
          {label}
        </div>
      ) : null}
    </div>
  );
};

const BrowserCaptureStage = ({
  src,
  rects,
  captureKey = "full",
  show = 1,
  dim = 0,
  zoom = 1,
  panX = 0,
  panY = 0,
  top = 270,
  fit = "cover",
  position = "center center",
  children,
}: {
  src: string;
  rects: Rects | null;
  captureKey?: string;
  show?: number;
  dim?: number;
  zoom?: number;
  panX?: number;
  panY?: number;
  top?: number;
  fit?: "cover" | "contain";
  position?: string;
  children?: React.ReactNode;
}) => {
  const displayW = 1000;
  const contentH = 850;
  const browserH = 900;
  const clip = rects?.captures?.[captureKey] ?? { x: 0, y: 0, width: rects?.viewport?.width ?? 1920, height: rects?.viewport?.height ?? 1080 };
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        top,
        width: displayW,
        height: browserH,
        opacity: show,
        borderRadius: 28,
        overflow: "hidden",
        border: "1px solid rgba(62,139,255,.42)",
        boxShadow: "0 34px 90px rgba(28,82,160,.22)",
        background: "rgba(255,255,255,.78)",
      }}
    >
      <div
        style={{
          height: 50,
          display: "flex",
          alignItems: "center",
          gap: 10,
          paddingLeft: 24,
          background: "linear-gradient(180deg,rgba(255,255,255,.96),rgba(244,249,255,.86))",
          borderBottom: "1px solid rgba(148,163,184,.20)",
        }}
      >
        {["#fb7185", "#fbbf24", "#34d399"].map((color) => (
          <span key={color} style={{ width: 12, height: 12, borderRadius: 99, background: color }} />
        ))}
      </div>
      <div style={{ position: "relative", height: contentH, overflow: "hidden", background: "#EAF4FF" }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: displayW,
            height: contentH,
            transform: `translate(${panX}px,${panY}px) scale(${zoom})`,
            transformOrigin: "50% 45%",
          }}
        >
          <Img
            src={capture(src)}
            style={{
              width: displayW,
              height: contentH,
              display: "block",
              objectFit: fit,
              objectPosition: position,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: displayW,
              height: contentH,
            }}
          >
            {children}
          </div>
        </div>
        <div style={{ position: "absolute", inset: 0, background: `rgba(5,22,48,${dim})` }} />
      </div>
    </div>
  );
};

const CaptureFocusFrame = ({
  rect,
  clip,
  show,
  label,
  color = "#1677FF",
}: {
  rect?: Rect | null;
  clip?: { x: number; y: number; width: number; height: number };
  show: number;
  label?: string;
  color?: string;
}) => {
  if (!rect || !clip) return null;
  const stageW = 1000;
  const stageH = 850;
  const scale = Math.max(stageW / clip.width, stageH / clip.height);
  const offsetX = (stageW - clip.width * scale) / 2;
  const offsetY = (stageH - clip.height * scale) / 2;
  return (
    <FocusFrame
      rect={{
        x: (rect.x - clip.x) * scale + offsetX,
        y: (rect.y - clip.y) * scale + offsetY,
        width: rect.width * scale,
        height: rect.height * scale,
      }}
      show={show}
      label={label}
      color={color}
    />
  );
};

const SrtSubtitle = ({ captions }: { captions: Caption[] }) => {
  const frame = useCurrentFrame();
  const t = sec(frame);
  const current = captions.find((item) => is(t, item.start, item.end));
  if (!current) return null;
  const opacity = fade(frame, current.start, current.end, 5);
  const fontSize = clamp(54 - Math.max(0, current.text.length - 10) * 1.15, 36, 54);

  return (
    <div
      style={{
        position: "absolute",
        left: 90,
        top: 1360,
        width: 900,
        height: 116,
        opacity,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 28,
        background: "rgba(255,255,255,.76)",
        border: "1px solid rgba(145,183,226,.38)",
        boxShadow: "0 18px 55px rgba(30,64,175,.14)",
        backdropFilter: "blur(18px)",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          maxWidth: 830,
          color: "#102844",
          fontSize,
          lineHeight: "62px",
          fontWeight: 900,
          whiteSpace: "nowrap",
          overflow: "visible",
          letterSpacing: 0,
        }}
      >
        {current.text}
      </div>
    </div>
  );
};

const AbstractDataChaos = () => {
  const frame = useCurrentFrame();
  const t = sec(frame);
  const labels = ["店铺A", "店铺B", "投流后台", "订单后台", "退款后台", "佣金后台", "物流后台", "财务表"];
  const positions = [
    [148, 360],
    [420, 314],
    [708, 362],
    [192, 605],
    [728, 608],
    [132, 850],
    [446, 900],
    [760, 842],
  ];
  const pull = interp(frame, [fr(0.2), fr(3.3)], [1.18, 1]);
  const gridShow = fade(frame, 5.7, 11.4);
  const mismatch = interp(frame, [fr(8.733), fr(10.7)], [0, 1]);

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fade(frame, 0, 11.75, 16), transform: `scale(${pull})`, transformOrigin: "50% 44%" }}>
      <svg style={{ position: "absolute", inset: 0 }} width={W} height={H}>
        {positions.map(([x, y], i) => {
          const p = interp(frame, [fr(4.7) + i * 3, fr(8.7) + i * 3], [0, 1]);
          return (
            <g key={i} opacity={0.18 + p * 0.8}>
              <path
                d={`M${x + 70} ${y + 42} C ${360 + i * 8} ${640 - i * 12}, ${440 + i * 10} ${780 + i * 5}, 540 ${826}`}
                stroke={i % 2 ? "#20C6D7" : "#1677FF"}
                strokeWidth={2}
                fill="none"
                strokeDasharray="7 10"
                strokeDashoffset={-frame * (1.4 + i * 0.18)}
              />
            </g>
          );
        })}
      </svg>
      {positions.map(([x, y], i) => (
        <div
          key={labels[i]}
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: 158,
            height: 82,
            borderRadius: 18,
            background: "rgba(255,255,255,.84)",
            border: "1px solid rgba(74,144,255,.22)",
            boxShadow: "0 18px 46px rgba(30,87,170,.13)",
            display: "grid",
            placeItems: "center",
            color: "#14345D",
            fontSize: 25,
            fontWeight: 900,
            opacity: interp(frame, [i * 5, i * 5 + 14], [0, 1]),
          }}
        >
          {labels[i]}
          <span style={{ position: "absolute", right: 14, bottom: 12, width: 32, height: 4, borderRadius: 8, background: "#1677FF", opacity: 0.45 }} />
        </div>
      ))}
      <div
        style={{
          position: "absolute",
          left: 162,
          top: 764,
          width: 756,
          height: 318,
          opacity: gridShow,
          borderRadius: 24,
          background:
            "linear-gradient(rgba(22,119,255,.18) 1px,transparent 1px),linear-gradient(90deg,rgba(22,119,255,.18) 1px,transparent 1px),rgba(255,255,255,.72)",
          backgroundSize: `${70 + mismatch * 18}px ${42 - mismatch * 8}px`,
          border: "1px solid rgba(22,119,255,.22)",
          transform: `translate(${Math.sin(t * 5) * mismatch * 4}px,${Math.cos(t * 3) * mismatch * 3}px) skewX(${mismatch * -3}deg)`,
          boxShadow: "0 26px 70px rgba(30,87,170,.16)",
        }}
      />
      <GlassLabel x={332} y={714} text="人工拼表格" show={gridShow} />
      <GlassLabel x={324} y={1122} text="口径断裂 / 利润失真" show={mismatch} tone="orange" />
      {mismatch > 0 ? (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: mismatch }}>
          <path d="M300 1110 L790 1110" stroke="#FF8A1F" strokeWidth={4} strokeDasharray="22 14" />
          <path d="M315 1152 L770 1136" stroke="#1677FF" strokeWidth={4} strokeDasharray="22 14" />
        </svg>
      ) : null}
      <div
        style={{
          position: "absolute",
          left: 140,
          top: 1180,
          width: 800,
          height: 8,
          opacity: interp(frame, [fr(10.8), fr(11.56)], [0, 1]),
          borderRadius: 99,
          background: "linear-gradient(90deg,transparent,#1677FF,#22D3EE,transparent)",
          filter: "blur(.2px)",
        }}
      />
    </div>
  );
};

const DataToDashboardFlow = ({ show, rects }: { show: number; rects: Rects | null }) => {
  const frame = useCurrentFrame();
  const labels = ["订单", "退款", "佣金", "投流费", "物流费", "店铺A", "店铺B", "店铺H"];
  return (
    <div style={{ position: "absolute", inset: 0, opacity: show }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {labels.map((_, i) => {
          const sideX = i % 2 ? 1000 : 70;
          const sideY = 345 + i * 92;
          const p = interp(frame, [fr(11.7) + i * 5, fr(16.2) + i * 5], [0, 1]);
          const cx = sideX + (540 - sideX) * p;
          const cy = sideY + (620 - sideY) * p;
          return (
            <g key={i}>
              <path d={`M${sideX} ${sideY} C 330 ${sideY - 60}, 670 ${620 + i * 8}, 540 620`} stroke="#1677FF" strokeWidth={2} fill="none" opacity={0.38} />
              <circle cx={cx} cy={cy} r={5} fill="#22D3EE" opacity={0.9} />
            </g>
          );
        })}
      </svg>
      {labels.map((label, i) => (
        <GlassLabel key={label} x={i % 2 ? 866 : 52} y={318 + i * 88} text={label} show={fade(frame, 11.6 + i * 0.08, 18.1, 8)} />
      ))}
      <BrowserCaptureStage src="dashboard-full.png" rects={rects} show={0} />
    </div>
  );
};

const AccountingAlignmentLayer = ({ show, rects }: { show: number; rects: Rects | null }) => {
  const frame = useCurrentFrame();
  const rows = ["收入确认时点", "费用归属期", "佣金扣除方式"];
  const align = interp(frame, [fr(25.76), fr(30.36)], [0, 1]);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: show }}>
      <div style={{ position: "absolute", left: 112, top: 880, width: 856, height: 292, borderRadius: 28, background: "rgba(255,255,255,.70)", border: "1px solid rgba(22,119,255,.20)", backdropFilter: "blur(16px)" }}>
        {rows.map((row, i) => {
          const offset = (i - 1) * (108 - align * 108);
          return (
            <div key={row} style={{ position: "absolute", left: 46, top: 42 + i * 74, width: 760, height: 44 }}>
              <div style={{ position: "absolute", left: 0, top: 18, width: 760, height: 4, borderRadius: 99, background: "rgba(22,119,255,.16)" }} />
              <div style={{ position: "absolute", left: 260 + offset, top: 0, width: 154, height: 44, borderRadius: 14, background: i === 1 ? "#1677FF" : "#22C6D7", boxShadow: "0 10px 28px rgba(22,119,255,.20)" }} />
              <span style={{ position: "absolute", left: 0, top: 8, color: "#12365F", fontSize: 22, fontWeight: 900 }}>{row}</span>
            </div>
          );
        })}
      </div>
      <GlassLabel x={354} y={814} text={align > 0.96 ? "全部对齐" : "统一财务口径校准"} show={show} tone="cyan" />
    </div>
  );
};

const PlatformFeeAdjustmentLayer = ({ show }: { show: number }) => {
  const frame = useCurrentFrame();
  const items = [
    { name: "淘宝", logo: "taobao.png", body: "补扣运费险 / 支付手续费", type: "deduct" },
    { name: "抖音", logo: "douyin.png", body: "补扣达人佣金 / 分摊", type: "split" },
    { name: "拼多多", logo: "pdd.png", body: "预提跨月推广佣金", type: "future" },
    { name: "京东", logo: "jd.png", body: "分摊季度仓储物流费", type: "split" },
  ];
  return (
    <div style={{ position: "absolute", inset: 0, opacity: show }}>
      {items.map((item, i) => {
        const x = i % 2 ? 566 : 86;
        const y = i < 2 ? 424 : 760;
        const appear = fade(frame, 30.36 + i * 2.5, 42.1, 10);
        const bar = interp(frame, [fr(30.8 + i * 2.5), fr(32.1 + i * 2.5)], [0.25, item.type === "deduct" ? 0.62 : 0.84]);
        return (
          <div key={item.name} style={{ position: "absolute", left: x, top: y, width: 428, height: 248, opacity: appear, borderRadius: 24, background: "rgba(255,255,255,.86)", border: "1px solid rgba(22,119,255,.20)", boxShadow: "0 28px 70px rgba(31,94,180,.14)", padding: 26 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <Img src={staticFile(`pingtai/${item.logo}`)} style={{ width: 82, height: 82, objectFit: "contain" }} />
              <div>
                <div style={{ fontSize: 31, fontWeight: 950, color: "#102844" }}>{item.name}</div>
                <div style={{ marginTop: 6, fontSize: 18, fontWeight: 850, color: "#48708F" }}>{item.body}</div>
              </div>
            </div>
            <div style={{ position: "absolute", left: 28, right: 28, bottom: 38, height: 18, borderRadius: 99, background: "rgba(22,119,255,.10)" }}>
              <div style={{ width: `${bar * 100}%`, height: "100%", borderRadius: 99, background: item.type === "deduct" ? "#FF8A1F" : "#1677FF", boxShadow: "0 0 18px rgba(22,119,255,.22)" }} />
            </div>
            {item.type === "future" ? <div style={{ position: "absolute", left: 58, bottom: 78, width: 300, borderTop: "3px dashed #1677FF", opacity: 0.62 }} /> : null}
          </div>
        );
      })}
    </div>
  );
};

const ProfitRecalculateOverlay = ({ show }: { show: number }) => {
  const frame = useCurrentFrame();
  const progress = interp(frame, [fr(45.466), fr(47.133)], [0, 1]);
  return (
    <div style={{ position: "absolute", left: 128, top: 850, width: 824, height: 230, opacity: show, borderRadius: 32, background: "rgba(255,255,255,.82)", border: "1px solid rgba(22,119,255,.24)", boxShadow: "0 32px 82px rgba(30,87,170,.16)", backdropFilter: "blur(18px)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <span style={{ color: "#FF8A1F", fontSize: 70 - progress * 18, fontWeight: 950, opacity: 1 - progress * 0.55 }}>¥650,000</span>
      <span style={{ margin: "0 28px", color: "#1677FF", fontSize: 62, fontWeight: 950 }}>→</span>
      <span style={{ color: "#0F5FB8", fontSize: 54 + progress * 16, fontWeight: 950, textShadow: progress > 0.9 ? "0 0 18px rgba(34,211,238,.28)" : "none" }}>¥200,000</span>
      <GlassLabel x={242} y={176} text="统一口径后真实利润" show={interp(frame, [fr(48.1), fr(48.6)], [0, 1])} tone="cyan" />
    </div>
  );
};

const FeeTraceLayer = ({ show, rects }: { show: number; rects: Rects | null }) => {
  const frame = useCurrentFrame();
  const paths = [
    ["运费险 8万", "淘宝店铺", 52, 586, 490, 606],
    ["达人佣金 12万", "抖音店铺", 790, 668, 524, 700],
    ["最低利润率店铺", "经营指标", 94, 844, 486, 758],
    ["吃掉利润的 SKU", "SKU 区域", 748, 920, 516, 820],
  ] as const;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: show }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {paths.map((p, i) => {
          const active = fade(frame, 51.75 + i * 1.4, 61.2, 8);
          return (
            <path
              key={p[0]}
              d={`M${p[2]} ${p[3]} C ${p[2] + (p[4] - p[2]) * 0.45} ${p[3] - 120}, ${p[4] - 80} ${p[5] + 80}, ${p[4]} ${p[5]}`}
              stroke={i < 2 ? "#FF8A1F" : "#1677FF"}
              strokeWidth={3}
              fill="none"
              opacity={active}
              strokeDasharray="12 10"
              strokeDashoffset={-frame * 1.8}
            />
          );
        })}
      </svg>
      {paths.map((p, i) => (
        <React.Fragment key={p[0]}>
          <GlassLabel x={p[2] - 4} y={p[3] - 44} text={p[0]} show={fade(frame, 51.7 + i * 1.4, 61.1, 8)} tone={i < 2 ? "orange" : "blue"} />
          <GlassLabel x={p[4] - 70} y={p[5] + 18} text={p[1]} show={fade(frame, 52.4 + i * 1.4, 61.2, 8)} tone="cyan" />
        </React.Fragment>
      ))}
    </div>
  );
};

const AiAskDataDemo = ({ show, rects }: { show: number; rects: Rects | null }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", inset: 0, opacity: show }}>
      <div style={{ position: "absolute", left: 102, top: 1110, width: 876, height: 86, borderRadius: 28, background: "rgba(255,255,255,.82)", border: "1px solid rgba(22,119,255,.22)", opacity: fade(frame, 68.1, 69.86), display: "grid", placeItems: "center", color: "#0F5FB8", fontSize: 28, fontWeight: 900, boxShadow: "0 24px 64px rgba(30,87,170,.14)" }}>
        AI 返回精确数字：店铺 / 平台佣金 / 利润率可继续穿透
      </div>
    </div>
  );
};

export const CurrentBackendCompositeVertical: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { captions, rects } = useDemoData();
  const t = frame / fps;
  const entry = spring({ frame, fps, config: { damping: 28, stiffness: 70 } });

  const dashboardShot =
    t >= 65.23
      ? { src: "dashboard-question-2.png", key: "aiTyped2", fit: "cover" as const, position: "center bottom" }
      : t >= 63.26
        ? { src: "dashboard-question-1.png", key: "aiTyped1", fit: "cover" as const, position: "center bottom" }
        : t >= 61.43
          ? { src: "dashboard-ai-panel.png", key: "ai", fit: "cover" as const, position: "center center" }
          : t >= 42.33
            ? { src: "dashboard-profit-area.png", key: "profit", fit: "cover" as const, position: "center center" }
            : t >= 12.35
              ? { src: "dashboard-main-content.png", key: "main", fit: "cover" as const, position: "center top" }
              : { src: "dashboard-full.png", key: "full", fit: "cover" as const, position: "center top" };
  const dashShow = Math.max(fade(frame, 11.56, 30.4), fade(frame, 30.36, 69.86));
  const dashDim = is(t, 30.36, 42.33) ? 0.5 : is(t, 19.06, 30.36) ? 0.18 : is(t, 49.3, 61.43) ? 0.15 : 0;
  const zoom =
    is(t, 11.56, 12.35)
      ? 0.96
      : is(t, 12.35, 19.06)
        ? 1.08
        : is(t, 19.06, 30.36)
          ? 1.05 + interp(frame, [fr(19.06), fr(30.36)], [0, 0.12])
          : is(t, 30.36, 42.33)
            ? 1.04
            : is(t, 42.33, 49.3)
              ? 1.18
              : is(t, 61.43, 69.86)
                ? 1.1
                : 1 + entry * 0.02;
  const panX = is(t, 61.43, 69.86) ? 0 : 0;
  const panY = is(t, 61.43, 69.86) ? -18 : is(t, 42.33, 49.3) ? -18 : 0;

  if (!captions) return null;

  return (
    <AbsoluteFill style={{ fontFamily: "'OPPO Sans','Microsoft YaHei',Arial,sans-serif", overflow: "hidden" }}>
      <SafeBackground />
      <AbstractDataChaos />
      <BrowserCaptureStage
        src={dashboardShot.src}
        captureKey={dashboardShot.key}
        fit={dashboardShot.fit}
        position={dashboardShot.position}
        rects={rects}
        show={dashShow}
        dim={dashDim}
        zoom={zoom}
        panX={panX}
        panY={panY}
        top={250}
      >
        {dashboardShot.key === "main" ? (
          <CaptureFocusFrame rect={rects?.mainContentRect} clip={rects?.captures?.main} show={fade(frame, 15.1, 19.06)} label={t > 18.2 ? "数据已归集" : "统一经营界面"} />
        ) : null}
        {dashboardShot.key === "profit" ? (
          <CaptureFocusFrame rect={rects?.profitMetricRect} clip={rects?.captures?.profit} show={fade(frame, 42.33, 49.2)} label="真实利润区域" />
        ) : null}
        {dashboardShot.key === "ai" || dashboardShot.key === "aiTyped1" || dashboardShot.key === "aiTyped2" ? (
          <CaptureFocusFrame rect={rects?.aiInputRect} clip={rects?.captures?.[dashboardShot.key]} show={fade(frame, 61.43, 67.9)} label="AI 问数入口" />
        ) : null}
      </BrowserCaptureStage>

      <DataToDashboardFlow show={fade(frame, 11.56, 19.06)} rects={rects} />
      <AccountingAlignmentLayer show={fade(frame, 19.06, 30.36)} rects={rects} />
      <PlatformFeeAdjustmentLayer show={fade(frame, 30.36, 42.33)} />
      <ProfitRecalculateOverlay show={fade(frame, 42.33, 49.3)} />
      <FeeTraceLayer show={fade(frame, 49.3, 61.43)} rects={rects} />
      <AiAskDataDemo show={fade(frame, 61.43, 69.86)} rects={rects} />

      <SrtSubtitle captions={captions} />
    </AbsoluteFill>
  );
};

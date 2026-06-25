import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";

const FPS = 30;
const fr = (seconds: number) => seconds * FPS;
const interp = (frame: number, input: number[], output: number[]) =>
  interpolate(frame, input, output, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const fade = (frame: number, start: number, end: number, edge = 10) =>
  Math.min(interp(frame, [fr(start), fr(start) + edge], [0, 1]), interp(frame, [fr(end) - edge, fr(end)], [1, 0]));

const shops = [
  "淘宝店铺A",
  "淘宝店铺B",
  "抖音店铺A",
  "抖音店铺B",
  "拼多多店铺A",
  "拼多多店铺B",
  "京东店铺A",
  "京东店铺B",
];

const nodePositions = [
  [92, 250],
  [338, 226],
  [610, 252],
  [842, 312],
  [124, 542],
  [362, 592],
  [624, 560],
  [828, 650],
];

const reportLabels = ["CSV", "Excel", "订单报表", "退款报表", "佣金表", "物流表", "投流表", "利润表"];
const mismatchRows = ["日期列错位", "费用列缺失", "退款列重复", "佣金口径不同", "利润对不上"];

const ease = (frame: number, start: number, duration: number) =>
  spring({ frame: frame - fr(start), fps: FPS, config: { damping: 22, stiffness: 90, mass: 0.8 }, durationInFrames: duration });

const MiniTable: React.FC<{ label: string; x: number; y: number; opacity: number; rotate?: number; scale?: number }> = ({
  label,
  x,
  y,
  opacity,
  rotate = 0,
  scale = 1,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: 112,
      height: 78,
      borderRadius: 14,
      background: "rgba(255,255,255,.88)",
      border: "1px solid rgba(22,119,255,.28)",
      boxShadow: "0 16px 40px rgba(28,82,160,.14)",
      opacity,
      transform: `rotate(${rotate}deg) scale(${scale})`,
      overflow: "hidden",
    }}
  >
    <div style={{ height: 24, background: "rgba(22,119,255,.12)", color: "#1254B8", fontSize: 15, fontWeight: 900, display: "grid", placeItems: "center" }}>
      {label}
    </div>
    {[0, 1, 2].map((row) => (
      <div key={row} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", height: 17, borderTop: "1px solid rgba(22,119,255,.10)" }}>
        {[0, 1, 2].map((col) => (
          <div key={col} style={{ borderLeft: col ? "1px solid rgba(22,119,255,.08)" : "none" }} />
        ))}
      </div>
    ))}
  </div>
);

export const AbstractDataFlow: React.FC = () => {
  const frame = useCurrentFrame();
  const out = fade(frame, 0, 11.566, 12);
  const pullBack = ease(frame, 0.2, 42);
  const exportProgress = interp(frame, [fr(3), fr(6)], [0, 1]);
  const stackProgress = interp(frame, [fr(5.9), fr(8.7)], [0, 1]);
  const mismatch = interp(frame, [fr(8.733), fr(11.2)], [0, 1]);
  const absorb = interp(frame, [fr(10.7), fr(11.566)], [0, 1]);

  return (
    <div style={{ position: "absolute", inset: 0, opacity: out, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 48,
          top: 184,
          width: 984,
          height: 1042,
          borderRadius: 32,
          background: "linear-gradient(180deg,rgba(255,255,255,.48),rgba(224,243,255,.30))",
          border: "1px solid rgba(22,119,255,.12)",
          overflow: "hidden",
        }}
      />

      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {nodePositions.map(([x, y], i) => {
          const p = exportProgress;
          const endX = 540 + (i - 3.5) * 8;
          const endY = 760 + (i % 3) * 18;
          const dotX = x + 86 + (endX - x - 86) * p;
          const dotY = y + 44 + (endY - y - 44) * p;
          return (
            <g key={shops[i]}>
              <path
                d={`M${x + 86} ${y + 44} C ${x + 170} ${y + 130}, ${470 + i * 18} ${650 - i * 5}, ${endX} ${endY}`}
                stroke={i % 2 ? "#22C6D7" : "#1677FF"}
                strokeWidth={2.2}
                fill="none"
                opacity={0.12 + p * 0.56}
                strokeDasharray="8 10"
                strokeDashoffset={-frame * (1.4 + i * 0.12)}
              />
              <circle cx={dotX} cy={dotY} r={4.5} fill={i % 2 ? "#22C6D7" : "#1677FF"} opacity={p} />
            </g>
          );
        })}
        {[0, 1, 2].map((line) => {
          const y = 974 + line * 48 + (line - 1) * mismatch * 24;
          return (
            <g key={line} opacity={mismatch}>
              <line x1={198} y1={y} x2={882} y2={y + (line - 1) * mismatch * 18} stroke={line === 1 ? "#1677FF" : "#22C6D7"} strokeWidth={4} strokeLinecap="round" />
              {[0, 1, 2, 3, 4, 5].map((tick) => (
                <line key={tick} x1={236 + tick * 112} y1={y - 12} x2={236 + tick * 112} y2={y + 12} stroke="#1677FF" strokeWidth={2} opacity={0.55} />
              ))}
            </g>
          );
        })}
      </svg>

      {nodePositions.map(([x, y], i) => {
        const appear = interp(frame, [i * 3, i * 3 + 14], [0, 1]);
        const scale = 0.82 + pullBack * 0.18;
        const dx = (x - 540) * (1 - pullBack) * 0.24;
        const dy = (y - 420) * (1 - pullBack) * 0.2;
        return (
          <div
            key={shops[i]}
            style={{
              position: "absolute",
              left: x + dx,
              top: y + dy,
              width: 174,
              height: 96,
              borderRadius: 20,
              background: "rgba(255,255,255,.90)",
              border: "1px solid rgba(22,119,255,.26)",
              boxShadow: "0 18px 46px rgba(30,87,170,.14)",
              opacity: appear,
              transform: `scale(${scale})`,
              transformOrigin: "center",
              display: "grid",
              placeItems: "center",
              color: "#102844",
              fontSize: 23,
              fontWeight: 950,
            }}
          >
            <div style={{ position: "absolute", left: 16, top: 16, width: 16, height: 16, borderRadius: 999, background: i % 2 ? "#22C6D7" : "#1677FF" }} />
            {shops[i]}
          </div>
        );
      })}

      {nodePositions.map(([x, y], i) => {
        const p = interp(frame, [fr(3.1) + i * 2, fr(6.2) + i * 2], [0, 1]);
        const targetX = 456 + (i % 4) * 44;
        const targetY = 704 + Math.floor(i / 4) * 48;
        const flyX = x + 42 + (targetX - x - 42) * p;
        const flyY = y + 90 + (targetY - y - 90) * p;
        return (
          <MiniTable
            key={reportLabels[i]}
            label={reportLabels[i]}
            x={flyX}
            y={flyY}
            opacity={fade(frame, 3 + i * 0.05, 8.4)}
            rotate={(i - 3.5) * 2.2 * (1 - stackProgress)}
            scale={0.84 + stackProgress * 0.12}
          />
        );
      })}

      <div
        style={{
          position: "absolute",
          left: 220,
          top: 690,
          width: 640,
          height: 218,
          opacity: fade(frame, 5.933, 9.2),
        }}
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 54 + i * 62 + Math.sin(i) * 12,
              top: 20 + i * 18,
              width: 430,
              height: 126,
              borderRadius: 18,
              background: "rgba(255,255,255,.82)",
              border: "1px solid rgba(22,119,255,.22)",
              boxShadow: "0 18px 46px rgba(28,82,160,.12)",
              transform: `rotate(${(i - 2) * 3}deg)`,
            }}
          >
            <div style={{ height: 28, background: "rgba(22,119,255,.10)", color: "#1254B8", fontSize: 16, fontWeight: 900, display: "flex", alignItems: "center", paddingLeft: 14 }}>
              {["订单报表", "退款报表", "佣金报表", "投流报表", "物流报表"][i]}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: i % 2 ? "1fr 1.2fr .8fr 1fr" : "1fr .8fr 1.3fr .7fr", height: 96 }}>
              {["日期", "费用", "退款", "利润"].map((col) => (
                <div key={col} style={{ borderLeft: "1px solid rgba(22,119,255,.10)", padding: "9px 8px", color: "#6B85A2", fontSize: 13, fontWeight: 800 }}>
                  {col}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          position: "absolute",
          left: 148,
          top: 810,
          width: 784,
          height: 244,
          borderRadius: 26,
          opacity: fade(frame, 7.0, 11.4),
          background:
            "linear-gradient(rgba(22,119,255,.18) 1px,transparent 1px),linear-gradient(90deg,rgba(22,119,255,.18) 1px,transparent 1px),rgba(255,255,255,.78)",
          backgroundSize: `${82 + mismatch * 18}px ${40 - mismatch * 7}px`,
          border: "1px solid rgba(22,119,255,.24)",
          boxShadow: "0 30px 78px rgba(30,87,170,.16)",
          transform: `skewX(${-mismatch * 3}deg) translateX(${absorb * 70}px) scale(${1 - absorb * 0.08})`,
        }}
      >
        {mismatchRows.map((row, i) => (
          <div
            key={row}
            style={{
              position: "absolute",
              left: 30 + (i % 2) * mismatch * 30,
              top: 30 + i * 38,
              padding: "7px 12px",
              borderRadius: 12,
              background: i === 4 ? "rgba(255,138,31,.14)" : "rgba(22,119,255,.10)",
              color: i === 4 ? "#B45309" : "#1254B8",
              fontSize: 18,
              fontWeight: 900,
              opacity: interp(frame, [fr(8.0) + i * 4, fr(8.4) + i * 4], [0, 1]),
            }}
          >
            {row}
          </div>
        ))}
      </div>

      <div
        style={{
          position: "absolute",
          left: 300,
          top: 1080,
          width: 480,
          height: 76,
          opacity: fade(frame, 9.5, 11.566),
          display: "grid",
          placeItems: "center",
          color: "#0F5FB8",
          fontSize: 48,
          fontWeight: 950,
          letterSpacing: 0,
          filter: `blur(${mismatch * 1.4}px)`,
          transform: `translateX(${Math.sin(frame * 0.7) * mismatch * 5}px)`,
        }}
      >
        利润 ¥650,000
        <span
          style={{
            position: "absolute",
            color: "#FF8A1F",
            opacity: mismatch * 0.55,
            transform: `translate(${mismatch * 18}px, ${mismatch * 8}px)`,
          }}
        >
          利润 ¥412,980
        </span>
      </div>

      <div
        style={{
          position: "absolute",
          left: 484,
          top: 1134,
          width: 112,
          height: 112,
          borderRadius: 999,
          background: "radial-gradient(circle,rgba(34,211,238,.38),rgba(22,119,255,.06) 58%,transparent 70%)",
          opacity: absorb,
          transform: `scale(${0.4 + absorb * 2.2})`,
        }}
      />
    </div>
  );
};

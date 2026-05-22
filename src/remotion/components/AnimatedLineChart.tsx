import { Easing, interpolate, useCurrentFrame } from "remotion";

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const points = [
  [22, 178],
  [116, 160],
  [210, 132],
  [304, 146],
  [398, 92],
  [492, 66],
  [586, 82],
];

const path = `M ${points.map(([x, y]) => `${x} ${y}`).join(" L ")}`;
const area = `${path} L 586 214 L 22 214 Z`;
const labels = ["30分钟前", "25分钟前", "20分钟前", "15分钟前", "10分钟前", "5分钟前", "当前"];

export const AnimatedLineChart = ({ startFrame }: { startFrame: number }) => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame, [startFrame, startFrame + 62], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const areaOpacity = interpolate(frame, [startFrame + 24, startFrame + 70], [0, 0.72], clamp);

  return (
    <svg viewBox="0 0 620 250" style={{ width: "100%", height: "100%", overflow: "visible" }}>
      <defs>
        <linearGradient id="revenueLine" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#2563eb" />
          <stop offset="58%" stopColor="#22a8ff" />
          <stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>
        <linearGradient id="revenueArea" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="rgba(37,99,235,0.28)" />
          <stop offset="100%" stopColor="rgba(34,211,238,0)" />
        </linearGradient>
        <filter id="lineGlow">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1={22} x2={586} y1={42 + i * 52} y2={42 + i * 52} stroke="rgba(94,126,178,0.14)" strokeWidth={1} />
      ))}
      <path d={area} fill="url(#revenueArea)" opacity={areaOpacity} />
      <path
        d={path}
        fill="none"
        stroke="rgba(37,99,235,0.12)"
        strokeWidth={10}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={path}
        fill="none"
        stroke="url(#revenueLine)"
        strokeWidth={6}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={900}
        strokeDashoffset={(1 - draw) * 900}
        filter="url(#lineGlow)"
      />
      {points.map(([x, y], index) => {
        const p = interpolate(frame, [startFrame + 16 + index * 6, startFrame + 28 + index * 6], [0, 1], clamp);
        return (
          <g key={index} opacity={p} transform={`translate(${x} ${y}) scale(${0.55 + p * 0.45})`}>
            <circle r={13} fill="rgba(37,99,235,0.14)" />
            <circle r={6} fill="#ffffff" stroke="#2563eb" strokeWidth={3} />
          </g>
        );
      })}
      {labels.map((label, index) => (
        <text key={label} x={points[index][0]} y={240} textAnchor="middle" fill="rgba(44,75,118,0.48)" fontSize={12} fontWeight={700}>
          {label}
        </text>
      ))}
    </svg>
  );
};

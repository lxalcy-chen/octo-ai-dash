import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

export type Rect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export const FocusFrame: React.FC<{
  rect?: Rect | null;
  opacity: number;
  label?: string;
  color?: string;
}> = ({ rect, opacity, label, color = "#1677FF" }) => {
  const frame = useCurrentFrame();
  if (!rect) return null;
  const draw = interpolate(frame % 240, [0, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const dash = (rect.width + rect.height) * 2;

  return (
    <div style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.width, height: rect.height, opacity, pointerEvents: "none" }}>
      <svg width={rect.width} height={rect.height} style={{ overflow: "visible" }}>
        <rect
          x={0}
          y={0}
          width={rect.width}
          height={rect.height}
          rx={18}
          fill={`${color}10`}
          stroke={color}
          strokeWidth={3}
          strokeDasharray={dash}
          strokeDashoffset={dash * (1 - draw)}
          filter={`drop-shadow(0 0 10px ${color}55)`}
        />
      </svg>
      {label ? (
        <div
          style={{
            position: "absolute",
            left: 10,
            top: -38,
            padding: "7px 12px",
            borderRadius: 12,
            background: "rgba(255,255,255,.9)",
            border: `1px solid ${color}55`,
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

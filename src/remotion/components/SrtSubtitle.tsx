import React, { useCallback, useEffect, useState } from "react";
import { staticFile, useCurrentFrame, useDelayRender } from "remotion";

export type SrtCaption = {
  start: number;
  end: number;
  text: string;
};

const parseTime = (raw: string) => {
  const [hms, ms = "0"] = raw.split(",");
  const [h, m, s] = hms.split(":").map(Number);
  return h * 3600 + m * 60 + s + Number(ms) / 1000;
};

const parseSrt = (input: string): SrtCaption[] =>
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
    .filter(Boolean) as SrtCaption[];

export const useSrtCaptions = (fileName = "6月25日(2).srt") => {
  const [captions, setCaptions] = useState<SrtCaption[] | null>(null);
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Loading SRT captions"));

  const load = useCallback(async () => {
    try {
      const response = await fetch(staticFile(fileName));
      const srt = await response.text();
      setCaptions(parseSrt(srt));
      continueRender(handle);
    } catch (error) {
      cancelRender(error);
    }
  }, [cancelRender, continueRender, fileName, handle]);

  useEffect(() => {
    load();
  }, [load]);

  return captions;
};

export const SrtSubtitle: React.FC<{ captions: SrtCaption[] }> = ({ captions }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const current = captions.find((item) => t >= item.start && t < item.end);
  if (!current) return null;

  const fontSize = Math.max(36, Math.min(54, 54 - Math.max(0, current.text.length - 10) * 1.12));

  return (
    <div
      style={{
        position: "absolute",
        left: 90,
        top: 1304,
        width: 900,
        height: 116,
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
          overflow: "hidden",
          textOverflow: "clip",
          letterSpacing: 0,
        }}
      >
        {current.text}
      </div>
    </div>
  );
};

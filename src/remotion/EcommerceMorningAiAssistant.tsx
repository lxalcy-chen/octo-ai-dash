import {
  AlertTriangle,
  BarChart3,
  Bell,
  Check,
  Clock3,
  FileSpreadsheet,
  ListChecks,
  MessageCircle,
  Sparkles,
  Zap,
} from "lucide-react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const easeInOut = Easing.bezier(0.45, 0, 0.55, 1);
const snapEase = Easing.bezier(0.2, 1.18, 0.32, 1);

const progress = (frame: number, from: number, to: number, easing = easeOut) =>
  interpolate(frame, [from, to], [0, 1], { ...clamp, easing });

const second = (s: number) => Math.round(s * 30);

const safeText: React.CSSProperties = {
  fontFamily:
    '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", Inter, system-ui, sans-serif',
  letterSpacing: 0,
};

const glass: React.CSSProperties = {
  background: "rgba(255,255,255,0.72)",
  border: "1px solid rgba(255,255,255,0.78)",
  boxShadow:
    "0 28px 76px rgba(15,60,110,0.16), inset 0 1px 0 rgba(255,255,255,0.8)",
  backdropFilter: "blur(18px)",
};

const notifications = [
  {
    text: "老板：昨天 ROI 怎么样？",
    x: 104,
    y: 340,
    fromX: -330,
    fromY: -80,
    start: second(1.25),
    rotate: -5,
    tone: "red",
  },
  {
    text: "运营群：活动数据发一下",
    x: 350,
    y: 440,
    fromX: 390,
    fromY: -40,
    start: second(1.45),
    rotate: 4,
    tone: "orange",
  },
  {
    text: "财务：退款明细还没对",
    x: 132,
    y: 585,
    fromX: -400,
    fromY: 50,
    start: second(1.65),
    rotate: 3,
    tone: "red",
  },
  {
    text: "客服：售后异常增加",
    x: 370,
    y: 694,
    fromX: 410,
    fromY: 90,
    start: second(1.88),
    rotate: -4,
    tone: "orange",
  },
  {
    text: "群消息 99+",
    x: 196,
    y: 790,
    fromX: -260,
    fromY: 90,
    start: second(2.12),
    rotate: -2,
    tone: "blue",
  },
];

const reportTags = [
  "订单表",
  "退款表",
  "投放表",
  "库存表",
  "利润表",
  "达人佣金",
  "平台服务费",
];

const todoItems = [
  "核对退款",
  "整理日报",
  "同步投放数据",
  "检查库存",
  "回复老板",
  "更新活动表",
];

const painCards = [
  { text: "机械重复", start: second(6.0), x: 150, y: 520, color: "#1e40af" },
  { text: "容易遗漏", start: second(6.48), x: 430, y: 690, color: "#dc2626" },
  { text: "随时被催", start: second(6.95), x: 190, y: 875, color: "#ea580c" },
];

export const EcommerceMorningAiAssistant = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pressure = progress(frame, second(1.2), second(8.8), Easing.in(Easing.cubic));
  const peak = progress(frame, second(7.5), second(9.0), easeInOut);
  const aiWake = progress(frame, second(9.0), second(10.5), easeInOut);
  const organize = progress(frame, second(10.5), second(12.5), snapEase);
  const clean = progress(frame, second(12.5), second(14.2), easeInOut);
  const final = progress(frame, second(14.2), second(15), easeOut);
  const calm = Math.max(aiWake * 0.55, organize * 0.85, clean, final);
  const shake =
    (1 - calm) *
    peak *
    (Math.sin(frame * 1.5) * 8 + Math.sin(frame * 3.4) * 2.5);
  const cameraScale =
    1 +
    progress(frame, 0, second(4.5), easeInOut) * 0.035 -
    progress(frame, second(7.5), second(9), easeInOut) * 0.055 +
    final * 0.035;

  return (
    <AbsoluteFill style={stageStyle}>
      <MorningBackground frame={frame} pressure={pressure} calm={calm} />
      <DataStreams frame={frame} calm={calm} pressure={pressure} />

      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: Math.max(0, 1 - organize * 0.32 - clean * 0.86 - final * 0.2),
          transform: `translate3d(${shake}px, ${shake * 0.45}px, 0) scale(${cameraScale})`,
          transformOrigin: "50% 46%",
          filter: `saturate(${1 + pressure * 0.15 - calm * 0.08})`,
        }}
      >
        <DeskScene frame={frame} calm={calm} />
        <IntroTitle frame={frame} />
        <NotificationStorm frame={frame} calm={calm} />
        <ReportStack frame={frame} calm={calm} />
        <TodoPanel frame={frame} calm={calm} />
        <PressureLayer frame={frame} calm={calm} pressure={pressure} />
      </div>

      <AiIntervention frame={frame} aiWake={aiWake} organize={organize} clean={clean} />
      <CleanWash clean={clean} final={final} />
      <CleanDashboard frame={frame} clean={clean} final={final} fps={fps} />
      <FinalMessageLayer frame={frame} organize={organize} clean={clean} final={final} />
      <FinalBrand frame={frame} final={final} />
      <SafeVignette pressure={pressure} calm={calm} />
    </AbsoluteFill>
  );
};

const MorningBackground = ({
  frame,
  pressure,
  calm,
}: {
  frame: number;
  pressure: number;
  calm: number;
}) => {
  const warm = progress(frame, 0, second(1.2), easeInOut);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#eef8ff" }}>
      <div
        style={{
          position: "absolute",
          inset: "-12%",
          background: `linear-gradient(180deg,
            rgb(${Math.round(236 - pressure * 32 + calm * 18)}, ${Math.round(
              247 - pressure * 46 + calm * 7,
            )}, ${Math.round(255 - pressure * 45)}) 0%,
            rgb(${Math.round(218 - pressure * 44 + calm * 28)}, ${Math.round(
              239 - pressure * 58 + calm * 15,
            )}, ${Math.round(255 - pressure * 58 + calm * 4)}) 44%,
            rgb(${Math.round(244 - pressure * 52 + calm * 10)}, ${Math.round(
              249 - pressure * 60 + calm * 4,
            )}, ${Math.round(255 - pressure * 62)}) 100%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: -90,
          top: 36,
          width: 690,
          height: 550,
          borderRadius: 999,
          background:
            "radial-gradient(circle, rgba(255,255,255,0.74), rgba(125,211,252,0.28) 42%, transparent 70%)",
          opacity: 0.68 + warm * 0.22,
          filter: "blur(8px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: -180,
          top: 220,
          width: 690,
          height: 720,
          borderRadius: 999,
          background:
            "radial-gradient(circle, rgba(56,189,248,0.26), rgba(29,78,216,0.14) 44%, transparent 72%)",
          opacity: 0.5 + pressure * 0.35 - calm * 0.2,
          filter: "blur(24px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(59,130,246,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.10) 1px, transparent 1px)",
          backgroundSize: "58px 58px",
          maskImage: "linear-gradient(180deg, transparent 0%, black 12%, black 80%, transparent 100%)",
          opacity: 0.25 + pressure * 0.18 - calm * 0.16,
          transform: `translateY(${-frame * (0.08 + pressure * 0.1)}px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.36) 46%, transparent 72%)",
          transform: `translateX(${-620 + ((frame * 3) % 1780)}px) rotate(-8deg)`,
          opacity: (0.08 + calm * 0.08) * (1 - pressure * 0.28),
        }}
      />
    </AbsoluteFill>
  );
};

const DataStreams = ({
  frame,
  pressure,
  calm,
}: {
  frame: number;
  pressure: number;
  calm: number;
}) => (
  <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
    {Array.from({ length: 18 }).map((_, index) => {
      const x = 74 + ((index * 73) % 850);
      const y = (frame * (0.8 + index * 0.04) + index * 117) % 1460;
      return (
        <div
          key={index}
          style={{
            position: "absolute",
            left: x,
            top: 130 + y,
            width: 2,
            height: 72 + (index % 4) * 28,
            borderRadius: 999,
            background:
              index % 5 === 0
                ? "linear-gradient(180deg, transparent, rgba(249,115,22,0.62), transparent)"
                : "linear-gradient(180deg, transparent, rgba(37,99,235,0.42), transparent)",
            opacity: 0.14 + pressure * 0.28 + calm * 0.18,
            filter: "blur(0.5px)",
          }}
        />
      );
    })}
  </div>
);

const DeskScene = ({ frame, calm }: { frame: number; calm: number }) => {
  const intro = progress(frame, 0, second(1.2), easeInOut);
  const lift = progress(frame, second(9.0), second(10.8), easeInOut);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 98,
          top: 1010,
          width: 820,
          height: 465,
          borderRadius: "42px 42px 92px 92px",
          background:
            "linear-gradient(116deg, rgba(255,255,255,0.56), rgba(219,234,254,0.3) 46%, rgba(148,163,184,0.18))",
          border: "1px solid rgba(255,255,255,0.74)",
          boxShadow: "0 55px 120px rgba(30,64,175,0.17)",
          transform: `perspective(900px) rotateX(62deg) rotateZ(-2deg) translateY(${
            (1 - intro) * 130 + lift * 35
          }px)`,
          transformOrigin: "50% 0%",
          opacity: intro * (1 - calm * 0.36),
          backdropFilter: "blur(20px)",
        }}
      />
      <DeviceFrame frame={frame} calm={calm} />
      <DeskProps frame={frame} calm={calm} />
    </>
  );
};

const DeviceFrame = ({ frame, calm }: { frame: number; calm: number }) => {
  const on = progress(frame, second(0.15), second(1.15), easeInOut);
  const wakeFlash = progress(frame, second(1.2), second(1.42), easeOut);
  return (
    <div
      style={{
        position: "absolute",
        left: 196,
        top: 270,
        width: 650,
        height: 720,
        borderRadius: 42,
        ...glass,
        background:
          "linear-gradient(160deg, rgba(255,255,255,0.7), rgba(219,234,254,0.5) 48%, rgba(147,197,253,0.24))",
        transform: `perspective(1100px) rotateX(7deg) rotateY(-6deg) translateY(${
          (1 - on) * 65 - calm * 34
        }px)`,
        opacity: on * (1 - calm * 0.18),
      }}
    >
      <div style={topBarStyle}>
        <span style={{ ...safeText, fontWeight: 700, fontSize: 25, color: "#2563eb" }}>
          07:46 工作台
        </span>
        <span style={statusDotStyle} />
      </div>
      <div style={screenGridStyle}>
        <MiniChart frame={frame} />
        <div style={miniPanelStyle}>
          <Clock3 size={30} color="#2563eb" />
          <span style={{ ...safeText, color: "#315477", fontSize: 24, fontWeight: 700 }}>
            晨间待处理
          </span>
          <strong style={{ ...safeText, color: "#0f172a", fontSize: 54 }}>42</strong>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 42,
          background: "rgba(255,255,255,0.92)",
          opacity: wakeFlash * (1 - wakeFlash) * 0.9,
          mixBlendMode: "screen",
        }}
      />
    </div>
  );
};

const DeskProps = ({ frame, calm }: { frame: number; calm: number }) => {
  const inView = progress(frame, 0, second(1.1), easeInOut);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 94,
          top: 1170,
          width: 210,
          height: 190,
          borderRadius: 34,
          background: "linear-gradient(145deg, rgba(255,255,255,0.68), rgba(191,219,254,0.44))",
          border: "1px solid rgba(255,255,255,0.72)",
          transform: `rotate(-8deg) translateY(${(1 - inView) * 90}px)`,
          opacity: inView * (1 - calm * 0.3),
          boxShadow: "0 30px 68px rgba(30,64,175,0.12)",
        }}
      >
        {["ROI", "退款", "库存"].map((label, index) => (
          <span
            key={label}
            style={{
              ...safeText,
              position: "absolute",
              left: 28,
              top: 34 + index * 50,
              color: "#335a80",
              fontWeight: 700,
              fontSize: 24,
            }}
          >
            {label}
          </span>
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          right: 190,
          top: 1160,
          width: 156,
          height: 156,
          borderRadius: "50%",
          border: "14px solid rgba(255,255,255,0.68)",
          background:
            "radial-gradient(circle at 42% 36%, rgba(255,255,255,0.9), rgba(96,165,250,0.2) 50%, rgba(15,23,42,0.08))",
          transform: `translateY(${(1 - inView) * 100}px) rotate(${frame * 0.05}deg)`,
          opacity: inView * (1 - calm * 0.35),
          boxShadow: "0 26px 58px rgba(30,64,175,0.14)",
        }}
      />
    </>
  );
};

const MiniChart = ({ frame }: { frame: number }) => (
  <div style={chartBoxStyle}>
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <BarChart3 size={30} color="#2563eb" />
      <span style={{ ...safeText, fontSize: 24, color: "#315477", fontWeight: 700 }}>
        店铺晨报
      </span>
    </div>
    <div style={{ display: "flex", gap: 14, alignItems: "flex-end", height: 150 }}>
      {[74, 112, 86, 148, 104, 168].map((height, index) => (
        <div
          key={index}
          style={{
            width: 32,
            height: height * progress(frame, second(0.4) + index * 4, second(1.3) + index * 4),
            borderRadius: 999,
            background:
              index > 3
                ? "linear-gradient(180deg, #38bdf8, #2563eb)"
                : "linear-gradient(180deg, #bfdbfe, #60a5fa)",
            boxShadow: "0 10px 28px rgba(37,99,235,0.18)",
          }}
        />
      ))}
    </div>
  </div>
);

const IntroTitle = ({ frame }: { frame: number }) => {
  const show = progress(frame, second(0.1), second(0.95), easeOut);
  const out = progress(frame, second(1.05), second(1.3), easeInOut);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 110,
        top: 172 - show * 20 - out * 42,
        textAlign: "center",
        opacity: show * (1 - out),
      }}
    >
      <div
        style={{
          ...safeText,
          fontSize: 72,
          lineHeight: 1.08,
          fontWeight: 850,
          color: "#0f2d52",
          textShadow: "0 18px 42px rgba(37,99,235,0.16)",
        }}
      >
        电商人的早晨
      </div>
    </div>
  );
};

const NotificationStorm = ({ frame, calm }: { frame: number; calm: number }) => {
  const main = progress(frame, second(1.25), second(2.0), easeOut);
  const leave = progress(frame, second(10.5), second(12.2), easeInOut);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - calm * 0.28 }}>
      <HeadlineCard
        frame={frame}
        start={second(1.3)}
        end={second(2.8)}
        text="睁眼就是工作群艾特"
        icon={<Bell size={38} />}
        x={126}
        y={214}
        width={710}
        accent="#dc2626"
        scale={main}
      />
      {notifications.map((item, index) => {
        const enter = spring({
          frame: frame - item.start,
          fps: 30,
          config: { damping: 13, stiffness: 115, mass: 0.82 },
        });
        const absorbX = interpolate(leave, [0, 1], [0, 350 - item.x * 0.18], clamp);
        const absorbY = interpolate(leave, [0, 1], [0, 820 - item.y * 0.36], clamp);
        const jitter = Math.sin(frame * 1.3 + index) * 3 * progress(frame, second(2.0), second(8.5));
        return (
          <NotificationCard
            key={item.text}
            text={item.text}
            tone={item.tone}
            style={{
              left: item.x,
              top: item.y,
              opacity: enter * (1 - leave * 0.85),
              transform: `translate3d(${(1 - enter) * item.fromX + absorbX}px, ${
                (1 - enter) * item.fromY + absorbY + jitter
              }px, ${index * 16}px) rotate(${item.rotate * enter + jitter * 0.2}deg) scale(${
                0.78 + enter * 0.22 - leave * 0.25
              })`,
              zIndex: 20 + index,
            }}
          />
        );
      })}
    </div>
  );
};

const NotificationCard = ({
  text,
  tone,
  style,
}: {
  text: string;
  tone: string;
  style: React.CSSProperties;
}) => {
  const accent = tone === "red" ? "#ef4444" : tone === "orange" ? "#f97316" : "#2563eb";
  return (
    <div
      style={{
        position: "absolute",
        width: 520,
        minHeight: 86,
        borderRadius: 28,
        padding: "20px 24px",
        display: "flex",
        alignItems: "center",
        gap: 16,
        ...glass,
        ...style,
      }}
    >
      <MessageCircle size={34} color={accent} />
      <span
        style={{
          ...safeText,
          color: "#16324f",
          fontSize: 28,
          fontWeight: 760,
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </span>
      <span
        style={{
          position: "absolute",
          right: 16,
          top: 14,
          width: 18,
          height: 18,
          borderRadius: 999,
          background: accent,
          boxShadow: `0 0 0 8px ${accent}22`,
        }}
      />
    </div>
  );
};

const ReportStack = ({ frame, calm }: { frame: number; calm: number }) => {
  const show = progress(frame, second(2.8), second(4.5), snapEase);
  const countIndex = Math.min(3, Math.floor(progress(frame, second(2.95), second(3.75)) * 4));
  const values = ["3", "8", "14", "20+"];
  const leave = progress(frame, second(10.6), second(12.1), easeInOut);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: show * (1 - calm * 0.2),
        transform: `translateY(${(1 - show) * 140}px)`,
      }}
    >
      <HeadlineCard
        frame={frame}
        start={second(2.9)}
        end={second(4.5)}
        text={`报表 ${values[countIndex]}`}
        icon={<FileSpreadsheet size={40} />}
        x={142}
        y={846}
        width={500}
        accent="#2563eb"
        scale={show}
      />
      {reportTags.map((tag, index) => {
        const enter = spring({
          frame: frame - (second(2.88) + index * 5),
          fps: 30,
          config: { damping: 15, stiffness: 100 },
        });
        const x = 135 + (index % 3) * 172 + Math.sin(index) * 22;
        const y = 1032 + Math.floor(index / 3) * 118 + Math.cos(index) * 18;
        return (
          <div
            key={tag}
            style={{
              position: "absolute",
              left: x,
              top: y,
              minWidth: 150,
              height: 76,
              borderRadius: 24,
              padding: "0 24px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              ...glass,
              background: "rgba(255,255,255,0.68)",
              opacity: enter * (1 - leave * 0.9),
              transform: `perspective(760px) translate3d(${(1 - enter) * -260 + leave * 200}px, ${
                (1 - enter) * 160 + leave * -260
              }px, ${index * 22}px) rotateX(${5 + index * 1.5}deg) rotateZ(${
                -7 + index * 2.5
              }deg) scale(${0.82 + enter * 0.18 - leave * 0.28})`,
              zIndex: 35 + index,
            }}
          >
            <span style={{ ...safeText, fontSize: 27, color: "#254563", fontWeight: 760 }}>
              {tag}
            </span>
          </div>
        );
      })}
    </div>
  );
};

const TodoPanel = ({ frame, calm }: { frame: number; calm: number }) => {
  const show = progress(frame, second(4.5), second(6.0), easeOut);
  const countIndex = Math.min(3, Math.floor(progress(frame, second(4.65), second(5.45)) * 4));
  const values = ["1", "6", "11", "15"];
  const leave = progress(frame, second(10.7), second(12.15), easeInOut);
  const sink = todoItems.reduce((sum, _, index) => {
    return sum + progress(frame, second(4.75) + index * 5, second(4.95) + index * 5) * 7;
  }, 0);

  return (
    <div
      style={{
        position: "absolute",
        left: 512,
        top: 820 + (1 - show) * 130 + sink,
        width: 372,
        borderRadius: 34,
        padding: 26,
        ...glass,
        opacity: show * (1 - leave * 0.85) * (1 - calm * 0.18),
        transform: `perspective(900px) rotateY(-7deg) rotateZ(2deg) translate3d(${
          (1 - show) * 260 + leave * -290
        }px, ${leave * -260}px, 90px) scale(${0.88 + show * 0.12 - leave * 0.24})`,
        zIndex: 48,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 24 }}>
        <ListChecks size={36} color="#2563eb" />
        <span style={{ ...safeText, color: "#0f2d52", fontSize: 36, fontWeight: 850 }}>
          待办 {values[countIndex]} 项
        </span>
      </div>
      <div style={{ display: "grid", gap: 14 }}>
        {todoItems.map((item, index) => {
          const itemShow = progress(frame, second(4.75) + index * 5, second(5.05) + index * 5);
          return (
            <div
              key={item}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                height: 46,
                opacity: itemShow,
                transform: `translateX(${(1 - itemShow) * 80}px)`,
              }}
            >
              <span
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 8,
                  border: "2px solid rgba(37,99,235,0.48)",
                  background: "rgba(255,255,255,0.58)",
                }}
              />
              <span style={{ ...safeText, fontSize: 25, color: "#315477", fontWeight: 700 }}>
                {item}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const PressureLayer = ({
  frame,
  pressure,
  calm,
}: {
  frame: number;
  pressure: number;
  calm: number;
}) => {
  const peak = progress(frame, second(7.5), second(9.0), easeInOut);
  const leave = progress(frame, second(9.0), second(10.5), easeInOut);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: (1 - calm * 0.35) * (1 - leave * 0.2) }}>
      {painCards.map((card, index) => {
        const enter = spring({
          frame: frame - card.start,
          fps: 30,
          config: { damping: 12, stiffness: 130 },
        });
        const rumble = Math.sin(frame * 2.2 + index) * 5 * enter * (1 - leave);
        return (
          <div
            key={card.text}
            style={{
              position: "absolute",
              left: card.x,
              top: card.y,
              width: 360,
              height: 132,
              borderRadius: 32,
              padding: "0 34px",
              display: "flex",
              alignItems: "center",
              gap: 18,
              ...glass,
              borderColor: `${card.color}44`,
              opacity: enter * (1 - leave * 0.8),
              transform: `translate3d(${rumble}px, ${(1 - enter) * 80}px, 160px) rotate(${
                -3 + index * 2 + rumble * 0.12
              }deg) scale(${0.82 + enter * 0.18 - leave * 0.12})`,
              zIndex: 70 + index,
            }}
          >
            <AlertTriangle size={38} color={card.color} />
            <span style={{ ...safeText, fontSize: 46, color: card.color, fontWeight: 900 }}>
              {card.text}
            </span>
          </div>
        );
      })}
      <PeakWarning
        frame={frame}
        peak={peak}
        label="遗漏风险 ↑"
        x={160}
        y={360}
        color="#dc2626"
        delay={0}
      />
      <PeakWarning
        frame={frame}
        peak={peak}
        label="催办消息 +12"
        x={450}
        y={560}
        color="#f97316"
        delay={8}
      />
      <div
        style={{
          position: "absolute",
          left: 184,
          top: 1040,
          width: 586,
          height: 106,
          borderRadius: 28,
          padding: "0 28px",
          display: "flex",
          alignItems: "center",
          gap: 16,
          ...glass,
          borderColor: "rgba(239,68,68,0.45)",
          opacity: progress(frame, second(8.1), second(8.55)) * (1 - leave),
          transform: `translateY(${(1 - peak) * 90}px) rotate(-2deg)`,
          zIndex: 95,
        }}
      >
        <Bell size={34} color="#dc2626" />
        <span style={{ ...safeText, fontSize: 31, color: "#7f1d1d", fontWeight: 850 }}>
          这个表什么时候能给？
        </span>
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(239,68,68,0.16)",
          opacity: pressure * peak * (0.34 + Math.sin(frame * 0.9) * 0.12),
          mixBlendMode: "multiply",
        }}
      />
    </div>
  );
};

const PeakWarning = ({
  frame,
  peak,
  label,
  x,
  y,
  color,
  delay,
}: {
  frame: number;
  peak: number;
  label: string;
  x: number;
  y: number;
  color: string;
  delay: number;
}) => {
  const show = progress(frame, second(7.55) + delay, second(8.1) + delay, easeOut);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        height: 116,
        minWidth: 330,
        borderRadius: 30,
        padding: "0 30px",
        display: "flex",
        alignItems: "center",
        gap: 16,
        background: `${color}18`,
        border: `1px solid ${color}66`,
        boxShadow: `0 24px 70px ${color}26`,
        backdropFilter: "blur(14px)",
        opacity: show,
        transform: `translateY(${(1 - show) * 80}px) scale(${0.88 + show * 0.12}) rotate(${
          label.includes("催办") ? 4 : -4
        }deg)`,
        zIndex: 92,
      }}
    >
      <Zap size={36} color={color} />
      <span style={{ ...safeText, color, fontSize: 38, fontWeight: 900 }}>{label}</span>
    </div>
  );
};

const HeadlineCard = ({
  frame,
  start,
  end,
  text,
  icon,
  x,
  y,
  width,
  accent,
  scale,
}: {
  frame: number;
  start: number;
  end: number;
  text: string;
  icon: React.ReactNode;
  x: number;
  y: number;
  width: number;
  accent: string;
  scale: number;
}) => {
  const enter = spring({
    frame: frame - start,
    fps: 30,
    config: { damping: 14, stiffness: 105 },
  });
  const fade = 1 - progress(frame, end - 10, end + 16, easeInOut) * 0.12;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        height: 132,
        borderRadius: 34,
        padding: "0 34px",
        display: "flex",
        alignItems: "center",
        gap: 20,
        ...glass,
        borderColor: `${accent}33`,
        opacity: enter * fade,
        transform: `translateY(${(1 - enter) * 60}px) scale(${0.88 + Math.min(1, scale) * 0.12})`,
        zIndex: 64,
      }}
    >
      <div
        style={{
          width: 62,
          height: 62,
          borderRadius: 20,
          display: "grid",
          placeItems: "center",
          color: accent,
          background: `${accent}16`,
        }}
      >
        {icon}
      </div>
      <span
        style={{
          ...safeText,
          color: "#0f2d52",
          fontSize: 46,
          lineHeight: 1.05,
          fontWeight: 900,
        }}
      >
        {text}
      </span>
    </div>
  );
};

const AiIntervention = ({
  frame,
  aiWake,
  organize,
  clean,
}: {
  frame: number;
  aiWake: number;
  organize: number;
  clean: number;
}) => {
  const pulse = 1 + Math.sin(frame * 0.18) * 0.035;
  const quietText = progress(frame, second(9.15), second(10.1), easeOut) * (1 - organize * 0.5);

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 300,
          top: 620,
          width: 300,
          height: 300,
          borderRadius: 999,
          background: "radial-gradient(circle, rgba(96,165,250,0.72), rgba(37,99,235,0.28) 42%, transparent 72%)",
          filter: "blur(12px)",
          opacity: aiWake * (1 - clean * 0.35),
          transform: `scale(${0.2 + aiWake * 2.8})`,
          mixBlendMode: "screen",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 342,
          top: 646,
          width: 268,
          height: 268,
          opacity: aiWake,
          transform: `scale(${(0.45 + aiWake * 0.55) * pulse}) rotate(${organize * 10}deg)`,
          zIndex: 130,
        }}
      >
        <BrandLogo size="core" />
      </div>
      {Array.from({ length: 9 }).map((_, index) => {
        const angle = -130 + index * 32;
        const len = 210 + (index % 3) * 66;
        return (
          <div
            key={index}
            style={{
              position: "absolute",
              left: 472,
              top: 778,
              width: len,
              height: 2,
              borderRadius: 999,
              background:
                "linear-gradient(90deg, rgba(37,99,235,0.85), rgba(125,211,252,0.0))",
              opacity: aiWake * (1 - clean * 0.42),
              transform: `rotate(${angle}deg) scaleX(${aiWake})`,
              transformOrigin: "0% 50%",
              boxShadow: "0 0 18px rgba(59,130,246,0.45)",
            }}
          />
        );
      })}
      <div
        style={{
          position: "absolute",
          left: 110,
          right: 150,
          top: 390,
          textAlign: "center",
          opacity: quietText,
          transform: `translateY(${(1 - quietText) * 30}px)`,
          zIndex: 150,
        }}
      >
        <span
          style={{
            ...safeText,
            fontSize: 70,
            color: "#0f2d52",
            fontWeight: 900,
            textShadow: "0 20px 48px rgba(37,99,235,0.18)",
          }}
        >
          不是记性差
        </span>
      </div>
      <OrganizedModules frame={frame} organize={organize} clean={clean} />
    </div>
  );
};

const OctopusAiIcon = ({ organize }: { organize: number }) => (
  <div
    style={{
      position: "relative",
      width: "100%",
      height: "100%",
      borderRadius: 999,
      background:
        "radial-gradient(circle at 42% 36%, rgba(255,255,255,0.95), rgba(125,211,252,0.8) 32%, rgba(37,99,235,0.9) 70%)",
      boxShadow:
        "0 0 54px rgba(59,130,246,0.55), 0 28px 70px rgba(29,78,216,0.22), inset 0 1px 0 rgba(255,255,255,0.8)",
      border: "1px solid rgba(255,255,255,0.78)",
    }}
  >
    <Sparkles
      size={72}
      color="#ffffff"
      style={{ position: "absolute", left: 61, top: 56, filter: "drop-shadow(0 8px 18px rgba(37,99,235,0.28))" }}
    />
    {[-72, -42, -16, 16, 42, 72].map((deg, index) => (
      <span
        key={deg}
        style={{
          position: "absolute",
          left: 106,
          top: 154,
          width: 92,
          height: 16,
          borderRadius: 999,
          background: "linear-gradient(90deg, rgba(37,99,235,0.84), rgba(125,211,252,0.16))",
          transform: `rotate(${deg}deg) translateX(${30 + organize * 14}px) scaleX(${0.75 + organize * 0.25})`,
          transformOrigin: "0% 50%",
          boxShadow: "0 0 18px rgba(37,99,235,0.24)",
          opacity: 0.72 + index * 0.03,
        }}
      />
    ))}
    {[0, 1, 2].map((dot) => (
      <span
        key={dot}
        style={{
          position: "absolute",
          left: 70 + dot * 38,
          top: 156 + Math.sin(dot) * 8,
          width: 14,
          height: 14,
          borderRadius: 999,
          background: "#eff6ff",
          boxShadow: "0 0 18px rgba(255,255,255,0.9)",
        }}
      />
    ))}
  </div>
);

const OrganizedModules = ({
  frame,
  organize,
  clean,
}: {
  frame: number;
  organize: number;
  clean: number;
}) => {
  const groups = [
    { title: "消息归纳", icon: MessageCircle, x: 96, y: 1060, color: "#2563eb" },
    { title: "报表整理", icon: FileSpreadsheet, x: 356, y: 1158, color: "#0284c7" },
    { title: "待办提醒", icon: ListChecks, x: 615, y: 1060, color: "#0f766e" },
  ];
  return (
    <>
      {groups.map((group, index) => {
        const Icon = group.icon;
        const show = spring({
          frame: frame - (second(10.85) + index * 8),
          fps: 30,
          config: { damping: 16, stiffness: 105 },
        });
        return (
          <div
            key={group.title}
            style={{
              position: "absolute",
              left: group.x,
              top: group.y,
              width: 250,
              height: 190,
              borderRadius: 30,
              padding: 24,
              ...glass,
              opacity: show * organize * (1 - clean * 0.8),
              transform: `translateY(${(1 - show) * 120 - clean * 130}px) scale(${
                0.76 + show * 0.24
              })`,
              zIndex: 128,
            }}
          >
            <Icon size={38} color={group.color} />
            <div
              style={{
                ...safeText,
                marginTop: 24,
                fontSize: 30,
                color: "#0f2d52",
                fontWeight: 850,
              }}
            >
              {group.title}
            </div>
            <div
              style={{
                marginTop: 16,
                height: 8,
                width: 138 + index * 18,
                borderRadius: 999,
                background: `${group.color}33`,
              }}
            />
          </div>
        );
      })}
    </>
  );
};

const CleanDashboard = ({
  frame,
  clean,
  final,
}: {
  frame: number;
  clean: number;
  final: number;
  fps: number;
}) => {
  const show = progress(frame, second(12.5), second(13.0), easeOut);
  const doneItems = ["报表汇总", "待办排序", "异常提醒", "催办消息"];
  return (
    <div
      style={{
        position: "absolute",
        left: 106,
        top: 355,
        width: 740,
        minHeight: 770,
        borderRadius: 42,
        padding: "48px 52px",
        ...glass,
        background:
          "linear-gradient(145deg, rgba(255,255,255,0.84), rgba(219,234,254,0.62) 58%, rgba(191,219,254,0.38))",
        opacity: clean * (1 - final * 0.86),
        transform: `perspective(1000px) rotateX(${3 - clean * 3}deg) translateY(${
          (1 - show) * 120 - final * 80
        }px) scale(${0.92 + clean * 0.08 - final * 0.08})`,
        zIndex: 180,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 42,
        }}
      >
        <div>
          <div style={{ ...safeText, fontSize: 50, color: "#0f2d52", fontWeight: 900 }}>
            今日重点已整理
          </div>
          <div
            style={{
              ...safeText,
              marginTop: 12,
              fontSize: 26,
              color: "#54708d",
              fontWeight: 700,
            }}
          >
            AI 工作台已完成晨间归类
          </div>
        </div>
        <div
          style={{
            width: 96,
            height: 96,
            borderRadius: 30,
            display: "grid",
            placeItems: "center",
            background: "linear-gradient(145deg, #dbeafe, #ffffff)",
            boxShadow: "0 18px 38px rgba(37,99,235,0.15)",
          }}
        >
          <Sparkles size={48} color="#2563eb" />
        </div>
      </div>
      <div style={{ display: "grid", gap: 22 }}>
        {doneItems.map((item, index) => {
          const line = spring({
            frame: frame - (second(12.85) + index * 9),
            fps: 30,
            config: { damping: 14, stiffness: 120 },
          });
          const check = progress(frame, second(13.0) + index * 9, second(13.22) + index * 9);
          return (
            <div
              key={item}
              style={{
                height: 92,
                borderRadius: 28,
                padding: "0 26px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                background: "rgba(255,255,255,0.72)",
                border: "1px solid rgba(255,255,255,0.82)",
                opacity: line,
                transform: `translateX(${(1 - line) * 110}px)`,
                boxShadow: "0 16px 42px rgba(37,99,235,0.09)",
              }}
            >
              <span style={{ ...safeText, fontSize: 32, color: "#173657", fontWeight: 780 }}>
                {item}
              </span>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ ...safeText, fontSize: 26, color: "#16a34a", fontWeight: 900 }}>
                  DONE
                </span>
                <span
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 999,
                    display: "grid",
                    placeItems: "center",
                    background: "#16a34a",
                    transform: `scale(${check})`,
                  }}
                >
                  <Check size={25} color="#fff" strokeWidth={4} />
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const CleanWash = ({ clean, final }: { clean: number; final: number }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background:
        "radial-gradient(circle at 48% 38%, rgba(255,255,255,0.9), rgba(239,248,255,0.82) 44%, rgba(219,234,254,0.72) 100%)",
      opacity: clean * 0.92 + final * 0.2,
      backdropFilter: `blur(${10 + clean * 12}px)`,
      zIndex: 165,
      pointerEvents: "none",
    }}
  />
);

const FinalMessageLayer = ({
  frame,
  organize,
  clean,
  final,
}: {
  frame: number;
  organize: number;
  clean: number;
  final: number;
}) => {
  const assistantText = progress(frame, second(10.55), second(11.35), easeOut);
  const readableWindow = assistantText * (1 - clean * 0.92) * (1 - final);
  return (
    <div
      style={{
        position: "absolute",
        left: 86,
        right: 168,
        top: 318,
        textAlign: "center",
        opacity: readableWindow,
        transform: `translateY(${(1 - assistantText) * 34 - organize * 8}px)`,
        zIndex: 220,
        pointerEvents: "none",
      }}
    >
      <span
        style={{
          ...safeText,
          display: "inline-block",
          padding: "18px 34px 22px",
          borderRadius: 30,
          fontSize: 68,
          lineHeight: 1.08,
          color: "#082f55",
          fontWeight: 950,
          background: "rgba(255,255,255,0.88)",
          boxShadow: "0 24px 68px rgba(37,99,235,0.18), inset 0 1px 0 rgba(255,255,255,0.9)",
          backdropFilter: "blur(18px)",
          textShadow: "0 2px 0 rgba(255,255,255,0.9)",
        }}
      >
        是缺少智能助手
      </span>
    </div>
  );
};

const FinalBrand = ({ final }: { frame: number; final: number }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      opacity: final,
      transform: `scale(${0.965 + final * 0.035})`,
      zIndex: 230,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      paddingRight: 110,
      paddingBottom: 230,
    }}
  >
    <div
      style={{
        width: 176,
        height: 176,
        marginBottom: 42,
        transform: `scale(${0.75 + final * 0.25})`,
      }}
    >
      <BrandLogo size="final" />
    </div>
    <div
      style={{
        ...safeText,
        fontSize: 78,
        lineHeight: 1.05,
        color: "#0f2d52",
        fontWeight: 950,
        textAlign: "center",
        textShadow: "0 22px 58px rgba(37,99,235,0.16)",
      }}
    >
      重复工作，交给 AI
    </div>
    <div
      style={{
        ...safeText,
        marginTop: 30,
        fontSize: 40,
        color: "#2563eb",
        fontWeight: 850,
        textAlign: "center",
      }}
    >
      八爪鱼 AI 智能助手
    </div>
    <div
      style={{
        ...safeText,
        position: "absolute",
        left: 110,
        right: 220,
        bottom: 180,
        textAlign: "center",
        fontSize: 27,
        color: "#5a7491",
        fontWeight: 700,
      }}
    >
      让电商人的早晨，不再从焦虑开始
    </div>
  </div>
);

const BrandLogo = ({ size }: { size: "core" | "final" }) => (
  <div
    style={{
      width: "100%",
      height: "100%",
      borderRadius: 999,
      display: "grid",
      placeItems: "center",
      background:
        "radial-gradient(circle at 44% 36%, rgba(255,255,255,0.96), rgba(219,234,254,0.76) 48%, rgba(96,165,250,0.28))",
      boxShadow:
        "0 0 54px rgba(59,130,246,0.34), 0 28px 70px rgba(29,78,216,0.18), inset 0 1px 0 rgba(255,255,255,0.88)",
      border: "1px solid rgba(255,255,255,0.82)",
      overflow: "hidden",
    }}
  >
    <Img
      src={staticFile("logo-clean-crop.png")}
      style={{
        width: size === "core" ? "112%" : "122%",
        height: size === "core" ? "112%" : "122%",
        objectFit: "contain",
        filter: "drop-shadow(0 12px 22px rgba(37,99,235,0.18))",
      }}
    />
  </div>
);

const SafeVignette = ({ pressure, calm }: { pressure: number; calm: number }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      background:
        "radial-gradient(circle at 43% 42%, transparent 0%, transparent 54%, rgba(15,23,42,0.16) 100%)",
      opacity: 0.24 + pressure * 0.3 - calm * 0.28,
      zIndex: 260,
    }}
  />
);

const stageStyle: React.CSSProperties = {
  background: "#eef8ff",
  overflow: "hidden",
};

const topBarStyle: React.CSSProperties = {
  height: 74,
  borderBottom: "1px solid rgba(148,163,184,0.22)",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "0 30px",
};

const statusDotStyle: React.CSSProperties = {
  width: 20,
  height: 20,
  borderRadius: 999,
  background: "#ef4444",
  boxShadow: "0 0 0 8px rgba(239,68,68,0.14)",
};

const screenGridStyle: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "1fr 0.72fr",
  gap: 24,
  padding: 30,
};

const chartBoxStyle: React.CSSProperties = {
  height: 260,
  borderRadius: 30,
  padding: 26,
  background: "rgba(255,255,255,0.58)",
  border: "1px solid rgba(255,255,255,0.78)",
};

const miniPanelStyle: React.CSSProperties = {
  height: 260,
  borderRadius: 30,
  padding: 26,
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  background: "rgba(255,255,255,0.5)",
  border: "1px solid rgba(255,255,255,0.72)",
};

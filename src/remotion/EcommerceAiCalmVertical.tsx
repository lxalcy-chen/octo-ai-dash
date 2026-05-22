import {
  AlertTriangle,
  BarChart3,
  Bell,
  Bot,
  CheckCircle2,
  ChevronRight,
  FileSpreadsheet,
  Inbox,
  ListChecks,
  MessageSquareText,
  PackageSearch,
  ReceiptText,
  ShieldAlert,
  Sparkles,
  WalletCards,
} from "lucide-react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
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
const pressureEase = Easing.bezier(0.18, 0.94, 0.18, 1);

const p = (frame: number, start: number, end: number, easing = easeOut) =>
  interpolate(frame, [start, end], [0, 1], { ...clamp, easing });

const smooth = (value: number) => Math.max(0, Math.min(1, value));

const notifications = [
  { text: "退款提醒", icon: Bell, x: 98, y: 392, fromX: -330, fromY: -24, start: 20, tone: "warn" },
  { text: "ROI异常", icon: AlertTriangle, x: 430, y: 296, fromX: 360, fromY: -90, start: 42, tone: "danger" },
  { text: "库存不足", icon: PackageSearch, x: 128, y: 612, fromX: -360, fromY: 56, start: 62, tone: "warn" },
  { text: "待对账订单127条", icon: FileSpreadsheet, x: 314, y: 520, fromX: 420, fromY: 18, start: 82, tone: "blue" },
  { text: "广告消耗超预算", icon: BarChart3, x: 82, y: 814, fromX: -280, fromY: 72, start: 98, tone: "danger" },
  { text: "平台扣费更新", icon: WalletCards, x: 448, y: 732, fromX: 340, fromY: 40, start: 112, tone: "blue" },
  { text: "发票待处理", icon: ReceiptText, x: 176, y: 1012, fromX: -340, fromY: 80, start: 128, tone: "warn" },
  { text: "税务风险提醒", icon: ShieldAlert, x: 388, y: 944, fromX: 390, fromY: 110, start: 140, tone: "danger" },
];

const extraNotifications = [
  "客服催办 23",
  "差评预警",
  "报价待确认",
  "直播数据回传",
  "售后工单 58",
  "日报未提交",
  "渠道账单波动",
  "商品审核驳回",
  "价格保护申请",
  "仓库异常签收",
  "预算重分配",
  "素材点击下滑",
  "现金流提醒",
  "合同待盖章",
  "新品计划延期",
  "返佣核对",
];

const workWindows = [
  { title: "Excel 对账表", icon: FileSpreadsheet, x: 72, y: 304, w: 450, h: 286, start: 78, tilt: -4 },
  { title: "电商后台", icon: PackageSearch, x: 512, y: 418, w: 430, h: 326, start: 98, tilt: 4 },
  { title: "飞书消息", icon: MessageSquareText, x: 118, y: 718, w: 390, h: 282, start: 118, tilt: 3 },
  { title: "财务报表", icon: ReceiptText, x: 476, y: 872, w: 434, h: 318, start: 136, tilt: -5 },
  { title: "待办清单", icon: ListChecks, x: 70, y: 1130, w: 432, h: 332, start: 154, tilt: -2 },
  { title: "数据面板", icon: BarChart3, x: 470, y: 1220, w: 462, h: 310, start: 168, tilt: 5 },
];

const todoSequence = [3, 7, 12, 18, 25];

export const EcommerceAiCalmVertical = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const intensity = p(frame, 46, 240, Easing.in(Easing.cubic));
  const freeze = p(frame, 258, 276, easeInOut);
  const absorb = p(frame, 282, 350, pressureEase);
  const calm = p(frame, 346, 398, easeInOut);
  const finalReveal = p(frame, 374, 426, easeOut);
  const cameraShake = (1 - freeze) * intensity * 7;
  const shakeX = Math.sin(frame * 1.9) * cameraShake + Math.sin(frame * 0.55) * cameraShake * 0.6;
  const shakeY = Math.cos(frame * 1.45) * cameraShake * 0.74;
  const worldOpacity = (1 - calm * 0.94) * (1 - absorb * 0.28);
  const blur = intensity * 0.7 + freeze * 1.4 - calm * 1.8;

  return (
    <AbsoluteFill style={stageStyle}>
      <Audio src={staticFile("ai-work-pressure.wav")} volume={0.82} />
      <BackgroundField frame={frame} intensity={intensity} calm={calm} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: worldOpacity,
          filter: `blur(${Math.max(0, blur)}px) saturate(${1 - calm * 0.18})`,
          transform: `translate3d(${shakeX}px, ${shakeY}px, 0) scale(${1 + intensity * 0.028 - calm * 0.018})`,
          transformOrigin: "50% 44%",
        }}
      >
        <PhoneScene frame={frame} fps={fps} intensity={intensity} />
        <WorkFlood frame={frame} intensity={intensity} freeze={freeze} absorb={absorb} />
        <NotificationStorm frame={frame} intensity={intensity} freeze={freeze} absorb={absorb} />
        <TodoCounter frame={frame} intensity={intensity} freeze={freeze} absorb={absorb} />
      </div>
      <AiCore frame={frame} freeze={freeze} absorb={absorb} calm={calm} />
      <FinalCalm frame={frame} calm={calm} reveal={finalReveal} />
      <Vignette intensity={intensity} calm={calm} />
    </AbsoluteFill>
  );
};

const BackgroundField = ({ frame, intensity, calm }: { frame: number; intensity: number; calm: number }) => {
  const gridOpacity = 0.12 + intensity * 0.2 - calm * 0.2;
  const scanY = (frame * (3.4 + intensity * 7)) % 1920;

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: "-12%",
          background:
            "radial-gradient(circle at 50% 18%, rgba(96,165,250,0.20), transparent 30%), radial-gradient(circle at 50% 72%, rgba(14,165,233,0.13), transparent 42%), linear-gradient(180deg, #040a18 0%, #07172b 52%, #eef7ff 100%)",
          opacity: 1 - calm * 0.88,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(125, 178, 255, 0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(125, 178, 255, 0.13) 1px, transparent 1px)",
          backgroundSize: "54px 54px",
          maskImage: "radial-gradient(circle at 50% 44%, black 0%, transparent 78%)",
          opacity: gridOpacity,
          transform: `translateY(${-frame * 0.18}px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: scanY - 220,
          height: 260,
          background: "linear-gradient(180deg, transparent, rgba(147,197,253,0.13), transparent)",
          opacity: intensity * (1 - calm),
          mixBlendMode: "screen",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(241,248,255,0.95) 78%, #f8fbff 100%)",
          opacity: calm,
        }}
      />
    </div>
  );
};

const PhoneScene = ({ frame, fps, intensity }: { frame: number; fps: number; intensity: number }) => {
  const intro = p(frame, 0, 42, easeInOut);
  const phoneShift = p(frame, 76, 156, easeInOut);
  const buzz = Math.sin(frame * 2.6) * interpolate(frame, [0, fps * 2.4], [0.5, 3.4], clamp) * (1 - phoneShift * 0.45);

  return (
    <div
      style={{
        position: "absolute",
        left: 250,
        top: 206,
        width: 580,
        height: 1040,
        borderRadius: 74,
        border: "1px solid rgba(147,197,253,0.26)",
        background: "linear-gradient(180deg, rgba(12,26,48,0.92), rgba(5,12,26,0.98))",
        boxShadow: `0 ${70 + intensity * 36}px ${170 + intensity * 80}px rgba(15,23,42,0.72), inset 0 1px 0 rgba(255,255,255,0.12)`,
        opacity: intro * (1 - phoneShift * 0.46),
        transform: `translate3d(${buzz - phoneShift * 220}px, ${interpolate(intro, [0, 1], [74, 0]) + phoneShift * 80}px, 0) rotate(${buzz * 0.18 - 7 + phoneShift * 3}deg) scale(${0.82 + intro * 0.18 - phoneShift * 0.05})`,
        transformOrigin: "50% 50%",
      }}
    >
      <div style={phoneSpeakerStyle} />
      <div style={phoneScreenStyle}>
        <div style={phoneStatusStyle}>
          <span>07:46</span>
          <span>99%</span>
        </div>
        <div style={phoneHeroTextStyle}>睁眼就是工作</div>
        <div style={phoneSubTextStyle}>通知、报表、待办事项正在排队</div>
        <div style={{ marginTop: 44, display: "grid", gap: 16 }}>
          {["退款提醒", "ROI异常", "库存不足"].map((item, index) => (
            <div key={item} style={{ ...phoneMiniCardStyle, opacity: p(frame, 24 + index * 18, 44 + index * 18) }}>
              <Bell size={20} />
              <span>{item}</span>
              <ChevronRight size={18} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const NotificationStorm = ({
  frame,
  intensity,
  freeze,
  absorb,
}: {
  frame: number;
  intensity: number;
  freeze: number;
  absorb: number;
}) => {
  return (
    <>
      {notifications.map((item, index) => (
        <NotificationCard key={item.text} item={item} index={index} frame={frame} freeze={freeze} absorb={absorb} />
      ))}
      {extraNotifications.map((text, index) => {
        const start = 148 + index * 7;
        const enter = p(frame, start, start + 12, Easing.out(Easing.cubic));
        const visible = enter * (1 - absorb);
        const col = index % 4;
        const row = Math.floor(index / 4);
        const targetX = 44 + col * 250 + Math.sin(index) * 24;
        const targetY = 452 + row * 210 + (index % 2) * 78;
        const fromSide = index % 2 === 0 ? -280 : 1240;
        const x = fromSide * (1 - enter) + targetX * enter;
        const y = targetY + Math.sin(frame / 6 + index) * intensity * 11;
        const toCore = absorbVector(x, y, absorb);

        return (
          <div
            key={text}
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 238,
              minHeight: 78,
              padding: "14px 16px",
              borderRadius: 20,
              border: "1px solid rgba(147,197,253,0.25)",
              background: "linear-gradient(135deg, rgba(255,255,255,0.88), rgba(230,244,255,0.70))",
              boxShadow: "0 26px 80px rgba(15,23,42,0.24), inset 0 1px 0 rgba(255,255,255,0.78)",
              color: "#143766",
              fontSize: 22,
              fontWeight: 820,
              opacity: visible,
              transform: `translate3d(${toCore.x}px, ${toCore.y}px, 0) scale(${0.92 + enter * 0.08 - absorb * 0.76}) rotate(${(index % 5) - 2}deg)`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Inbox size={20} />
              <span>{text}</span>
            </div>
          </div>
        );
      })}
    </>
  );
};

const NotificationCard = ({
  item,
  index,
  frame,
  freeze,
  absorb,
}: {
  item: (typeof notifications)[number];
  index: number;
  frame: number;
  freeze: number;
  absorb: number;
}) => {
  const enter = p(frame, item.start, item.start + 18, easeOut);
  const hover = Math.sin(frame / 9 + index) * 5 * (1 - freeze);
  const x = item.x + item.fromX * (1 - enter);
  const y = item.y + item.fromY * (1 - enter) + hover;
  const toCore = absorbVector(x, y, absorb);
  const Icon = item.icon;
  const color = item.tone === "danger" ? "#ef4444" : item.tone === "warn" ? "#f59e0b" : "#2563eb";

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: item.text.length > 6 ? 424 : 330,
        padding: "20px 22px",
        borderRadius: 28,
        border: "1px solid rgba(191,219,254,0.26)",
        background: "linear-gradient(135deg, rgba(255,255,255,0.94), rgba(230,244,255,0.76))",
        boxShadow: "0 36px 110px rgba(2,8,23,0.32), inset 0 1px 0 rgba(255,255,255,0.86)",
        backdropFilter: "blur(18px)",
        opacity: enter * (1 - absorb * 0.88),
        transform: `translate3d(${toCore.x}px, ${toCore.y}px, 0) scale(${0.86 + enter * 0.14 - absorb * 0.7}) rotate(${(index - 3.5) * 1.2 * (1 - absorb)}deg)`,
        transformOrigin: "50% 50%",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 16,
            display: "grid",
            placeItems: "center",
            color: "white",
            background: color,
            boxShadow: `0 16px 42px ${color}55`,
          }}
        >
          <Icon size={24} />
        </div>
        <div>
          <div style={{ color: "#0f2f5c", fontSize: 28, fontWeight: 900, lineHeight: 1.05 }}>{item.text}</div>
          <div style={{ color: "#4671a6", fontSize: 14, fontWeight: 760, marginTop: 7 }}>ECOMMERCE OPS ALERT</div>
        </div>
      </div>
    </div>
  );
};

const WorkFlood = ({
  frame,
  intensity,
  freeze,
  absorb,
}: {
  frame: number;
  intensity: number;
  freeze: number;
  absorb: number;
}) => {
  return (
    <>
      {workWindows.map((window, index) => {
        const enter = p(frame, window.start, window.start + 26, pressureEase);
        const crowd = p(frame, 178, 232, Easing.in(Easing.cubic));
        const x = window.x + Math.sin(frame / 15 + index) * intensity * 10;
        const y = window.y - crowd * (40 + index * 9) + Math.cos(frame / 17 + index) * intensity * 8;
        const toCore = absorbVector(x, y, absorb);

        return (
          <WorkWindow
            key={window.title}
            frame={frame}
            item={window}
            index={index}
            enter={enter}
            x={toCore.x}
            y={toCore.y}
            freeze={freeze}
            absorb={absorb}
          />
        );
      })}
    </>
  );
};

const WorkWindow = ({
  frame,
  item,
  index,
  enter,
  x,
  y,
  freeze,
  absorb,
}: {
  frame: number;
  item: (typeof workWindows)[number];
  index: number;
  enter: number;
  x: number;
  y: number;
  freeze: number;
  absorb: number;
}) => {
  const Icon = item.icon;
  const lineProgress = p(frame, item.start + 12, item.start + 58, easeOut);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: item.w,
        height: item.h,
        borderRadius: 30,
        border: "1px solid rgba(147,197,253,0.22)",
        background: "linear-gradient(135deg, rgba(248,252,255,0.88), rgba(219,239,255,0.60))",
        boxShadow: "0 42px 130px rgba(2,8,23,0.32), inset 0 1px 0 rgba(255,255,255,0.74)",
        backdropFilter: "blur(24px)",
        overflow: "hidden",
        opacity: enter * (1 - absorb * 0.9),
        transform: `translate3d(${x}px, ${y}px, 0) scale(${0.82 + enter * 0.18 - absorb * 0.72}) rotate(${item.tilt * (1 - freeze) * (1 - absorb)}deg)`,
      }}
    >
      <div style={windowTopStyle}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Icon size={22} color="#2563eb" />
          <span>{item.title}</span>
        </div>
        <span style={windowBadgeStyle}>LIVE</span>
      </div>
      <div style={{ padding: 22, display: "grid", gap: 13 }}>
        {Array.from({ length: index % 2 === 0 ? 6 : 5 }).map((_, row) => {
          const width = 44 + ((row * 17 + index * 11) % 44);
          return (
            <div key={row} style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={rowDotStyle} />
              <span
                style={{
                  height: 12,
                  width: `${width}%`,
                  borderRadius: 99,
                  background: row % 3 === 0 ? "rgba(37,99,235,0.34)" : "rgba(96,165,250,0.2)",
                  transform: `scaleX(${lineProgress})`,
                  transformOrigin: "left center",
                }}
              />
            </div>
          );
        })}
      </div>
      {item.title === "数据面板" && (
        <svg style={{ position: "absolute", left: 26, right: 26, bottom: 24, width: item.w - 52, height: 86 }} viewBox="0 0 400 86">
          <path d="M0 68 C54 42, 84 52, 124 34 C174 10, 206 76, 250 39 C302 -4, 328 30, 400 16" fill="none" stroke="rgba(37,99,235,0.2)" strokeWidth="12" strokeLinecap="round" />
          <path
            d="M0 68 C54 42, 84 52, 124 34 C174 10, 206 76, 250 39 C302 -4, 328 30, 400 16"
            fill="none"
            stroke="rgba(14,165,233,0.95)"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray="520"
            strokeDashoffset={520 - 520 * lineProgress}
          />
        </svg>
      )}
    </div>
  );
};

const TodoCounter = ({
  frame,
  intensity,
  freeze,
  absorb,
}: {
  frame: number;
  intensity: number;
  freeze: number;
  absorb: number;
}) => {
  const appear = p(frame, 174, 196, easeOut);
  const idx = Math.min(todoSequence.length - 1, Math.max(0, Math.floor((frame - 184) / 15)));
  const value = frame < 184 ? 3 : todoSequence[idx];
  const alarm = p(frame, 184, 250, Easing.in(Easing.cubic));
  const x = 286;
  const y = 1372 - alarm * 80;
  const toCore = absorbVector(x, y, absorb);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 508,
        height: 214,
        padding: 28,
        borderRadius: 36,
        border: "1px solid rgba(191,219,254,0.32)",
        background: "linear-gradient(135deg, rgba(255,255,255,0.94), rgba(219,239,255,0.72))",
        boxShadow: `0 0 ${28 + alarm * 70}px rgba(239,68,68,${0.05 + alarm * 0.16}), 0 42px 130px rgba(2,8,23,0.32)`,
        opacity: appear * (1 - absorb * 0.92),
        transform: `translate3d(${toCore.x + Math.sin(frame * 2) * alarm * intensity * 8 * (1 - freeze)}px, ${toCore.y}px, 0) scale(${0.86 + appear * 0.14 + alarm * 0.08 - absorb * 0.74})`,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ color: "#1d4ed8", fontSize: 22, fontWeight: 900 }}>待办事项</div>
        <div style={{ color: alarm > 0.6 ? "#ef4444" : "#2563eb", fontSize: 16, fontWeight: 900 }}>GROWING</div>
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginTop: 18 }}>
        <span style={{ color: alarm > 0.6 ? "#ef4444" : "#1d4ed8", fontSize: 96, lineHeight: 0.92, fontWeight: 980 }}>{value}</span>
        <span style={{ color: "#55769f", fontSize: 23, fontWeight: 820 }}>items now</span>
      </div>
      <div style={{ height: 8, marginTop: 19, borderRadius: 999, background: "rgba(37,99,235,0.10)", overflow: "hidden" }}>
        <i
          style={{
            display: "block",
            width: "100%",
            height: "100%",
            borderRadius: "inherit",
            background: "linear-gradient(90deg, #2563eb, #38bdf8, #ef4444)",
            transform: `scaleX(${0.16 + alarm * 0.84})`,
            transformOrigin: "left center",
          }}
        />
      </div>
    </div>
  );
};

const AiCore = ({
  frame,
  freeze,
  absorb,
  calm,
}: {
  frame: number;
  freeze: number;
  absorb: number;
  calm: number;
}) => {
  const appear = p(frame, 264, 308, pressureEase);
  const settled = p(frame, 326, 382, easeInOut);
  const pulse = 1 + Math.sin(frame / 10) * 0.025 * (1 - calm * 0.5);
  const ring = p(frame, 294, 356, easeOut);

  return (
    <div style={{ position: "absolute", inset: 0, opacity: appear, pointerEvents: "none" }}>
      <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: absorb * (1 - calm * 0.45), mixBlendMode: "screen" }}>
        <defs>
          <linearGradient id="aiAbsorb" x1="0" x2="1">
            <stop offset="0%" stopColor="rgba(96,165,250,0)" />
            <stop offset="56%" stopColor="rgba(96,165,250,0.64)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.9)" />
          </linearGradient>
        </defs>
        {Array.from({ length: 18 }).map((_, index) => {
          const angle = index * 0.64;
          const sx = 540 + Math.cos(angle) * (350 + (index % 4) * 80);
          const sy = 930 + Math.sin(angle) * (500 + (index % 5) * 80);
          return (
            <path
              key={index}
              d={`M ${sx} ${sy} C ${540 + Math.cos(angle) * 220} ${930 + Math.sin(angle) * 280}, ${540 + Math.sin(angle) * 120} ${930 - Math.cos(angle) * 120}, 540 920`}
              fill="none"
              stroke="url(#aiAbsorb)"
              strokeWidth={2.5 + (index % 3)}
              strokeDasharray="680"
              strokeDashoffset={680 - 680 * absorb}
              opacity={0.18 + absorb * 0.52}
            />
          );
        })}
      </svg>
      <div
        style={{
          position: "absolute",
          left: 540,
          top: 920,
          width: 360 + settled * 90,
          height: 360 + settled * 90,
          borderRadius: 999,
          border: "1px solid rgba(147,197,253,0.35)",
          background:
            "radial-gradient(circle at 50% 50%, rgba(255,255,255,0.96) 0%, rgba(147,197,253,0.44) 18%, rgba(37,99,235,0.22) 46%, rgba(37,99,235,0.02) 70%)",
          boxShadow: `0 0 ${90 + ring * 120}px rgba(96,165,250,${0.22 + ring * 0.25}), inset 0 0 80px rgba(255,255,255,0.4)`,
          transform: `translate(-50%, -50%) scale(${(0.72 + appear * 0.28 + absorb * 0.12 - calm * 0.1) * pulse})`,
        }}
      />
      {[0, 1, 2].map((index) => (
        <div
          key={index}
          style={{
            position: "absolute",
            left: 540,
            top: 920,
            width: 280 + index * 118 + ring * 96,
            height: 280 + index * 118 + ring * 96,
            borderRadius: 999,
            border: `${1 + index}px solid rgba(96,165,250,${0.28 - index * 0.05})`,
            transform: `translate(-50%, -50%) rotate(${frame * (0.18 + index * 0.09)}deg) scale(${1 + ring * 0.12})`,
            opacity: appear * (1 - calm * 0.38),
            boxShadow: "inset 0 0 48px rgba(147,197,253,0.12)",
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          left: 540,
          top: 920,
          width: 172,
          height: 172,
          borderRadius: 46,
          display: "grid",
          placeItems: "center",
          color: "white",
          background: "linear-gradient(135deg, #1d4ed8, #38bdf8)",
          boxShadow: "0 30px 90px rgba(37,99,235,0.46), inset 0 1px 0 rgba(255,255,255,0.42)",
          transform: `translate(-50%, -50%) scale(${0.5 + appear * 0.5 - calm * 0.04}) rotate(${freeze * 2}deg)`,
        }}
      >
        <Bot size={76} strokeWidth={1.7} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 540,
          top: 1116,
          transform: "translateX(-50%)",
          color: calm > 0.5 ? "#2563eb" : "rgba(219,234,254,0.92)",
          fontSize: 25,
          fontWeight: 900,
          letterSpacing: "0.08em",
          opacity: appear * (1 - calm * 0.72),
        }}
      >
        八爪鱼Agent
      </div>
    </div>
  );
};

const FinalCalm = ({ frame, calm, reveal }: { frame: number; calm: number; reveal: number }) => {
  const light = p(frame, 346, 390, easeInOut);
  const words = "重复工作，交给AI";
  const subtitle = "人只负责决策";

  return (
    <div style={{ position: "absolute", inset: 0, opacity: calm, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(180deg, #f7fbff 0%, #edf6ff 58%, #ffffff 100%)",
          opacity: light,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 104,
          right: 104,
          top: 492,
          height: 700,
          borderRadius: 48,
          border: "1px solid rgba(147,197,253,0.24)",
          background: "linear-gradient(135deg, rgba(255,255,255,0.88), rgba(239,248,255,0.72))",
          boxShadow: "0 42px 120px rgba(37,99,235,0.10), inset 0 1px 0 rgba(255,255,255,0.9)",
          opacity: p(frame, 356, 414, easeInOut) * 0.72,
          transform: `translateY(${(1 - reveal) * 28}px)`,
        }}
      >
        <div style={{ position: "absolute", left: 54, right: 54, top: 50, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: 10 }}>
            <span style={{ ...calmDotStyle, background: "#2563eb" }} />
            <span style={{ ...calmDotStyle, background: "#7dd3fc" }} />
            <span style={{ ...calmDotStyle, background: "#bfdbfe" }} />
          </div>
          <CheckCircle2 size={30} color="#2563eb" />
        </div>
        <div style={{ position: "absolute", left: 58, right: 58, top: 148, display: "grid", gap: 18 }}>
          {["退款核验完成", "广告预算已归因", "库存补货建议生成", "税务风险已标记"].map((item, index) => (
            <div key={item} style={{ ...calmTaskStyle, opacity: p(frame, 368 + index * 8, 392 + index * 8) }}>
              <Sparkles size={22} color="#2563eb" />
              <span>{item}</span>
              <span style={{ marginLeft: "auto", color: "#2563eb", fontWeight: 900 }}>DONE</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", left: 92, right: 92, top: 1218, textAlign: "center" }}>
        <div style={{ color: "#1d4ed8", fontSize: 70, lineHeight: 1.14, fontWeight: 980, letterSpacing: 0 }}>
          {Array.from(words).map((char, index) => {
            const charReveal = p(frame, 374 + index * 2.4, 400 + index * 2.4, easeOut);
            return (
              <span
                key={`${char}-${index}`}
                style={{
                  display: "inline-block",
                  opacity: charReveal,
                  transform: `translateY(${(1 - charReveal) * 22}px)`,
                  textShadow: `0 18px 56px rgba(37,99,235,${0.08 + charReveal * 0.14})`,
                }}
              >
                {char}
              </span>
            );
          })}
        </div>
        <div
          style={{
            marginTop: 28,
            color: "#5d7596",
            fontSize: 34,
            fontWeight: 760,
            opacity: p(frame, 406, 432, easeOut),
            transform: `translateY(${(1 - p(frame, 406, 432, easeOut)) * 14}px)`,
          }}
        >
          {subtitle}
        </div>
      </div>
    </div>
  );
};

const Vignette = ({ intensity, calm }: { intensity: number; calm: number }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      background:
        "radial-gradient(circle at 50% 45%, transparent 0%, transparent 48%, rgba(2,8,23,0.64) 100%), linear-gradient(180deg, rgba(2,8,23,0.32), transparent 30%, rgba(2,8,23,0.26))",
      opacity: 0.24 + intensity * 0.32 - calm * 0.5,
    }}
  />
);

const absorbVector = (x: number, y: number, absorb: number) => {
  const coreX = 540;
  const coreY = 920;
  const curved = absorb * absorb;
  return {
    x: x * (1 - curved) + coreX * curved,
    y: y * (1 - curved) + coreY * curved,
  };
};

const stageStyle: React.CSSProperties = {
  color: "#0f172a",
  background: "#050b18",
  overflow: "hidden",
  fontFamily: '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", "Segoe UI", sans-serif',
};

const phoneSpeakerStyle: React.CSSProperties = {
  position: "absolute",
  left: "50%",
  top: 28,
  width: 138,
  height: 24,
  borderRadius: 999,
  background: "rgba(255,255,255,0.08)",
  transform: "translateX(-50%)",
};

const phoneScreenStyle: React.CSSProperties = {
  position: "absolute",
  inset: 34,
  top: 68,
  borderRadius: 50,
  background: "linear-gradient(180deg, rgba(10,28,54,0.96), rgba(2,8,23,0.98))",
  border: "1px solid rgba(147,197,253,0.16)",
  padding: "34px 34px",
  overflow: "hidden",
};

const phoneStatusStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  color: "rgba(219,234,254,0.76)",
  fontSize: 18,
  fontWeight: 800,
};

const phoneHeroTextStyle: React.CSSProperties = {
  marginTop: 150,
  color: "white",
  fontSize: 56,
  lineHeight: 1.04,
  fontWeight: 940,
  letterSpacing: 0,
};

const phoneSubTextStyle: React.CSSProperties = {
  marginTop: 18,
  color: "rgba(191,219,254,0.72)",
  fontSize: 24,
  lineHeight: 1.35,
  fontWeight: 650,
};

const phoneMiniCardStyle: React.CSSProperties = {
  height: 72,
  borderRadius: 20,
  display: "flex",
  alignItems: "center",
  gap: 15,
  padding: "0 18px",
  color: "rgba(239,246,255,0.94)",
  background: "rgba(255,255,255,0.08)",
  border: "1px solid rgba(147,197,253,0.18)",
  fontSize: 22,
  fontWeight: 820,
};

const windowTopStyle: React.CSSProperties = {
  height: 62,
  padding: "0 20px",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  borderBottom: "1px solid rgba(147,197,253,0.18)",
  color: "#153663",
  fontSize: 20,
  fontWeight: 900,
};

const windowBadgeStyle: React.CSSProperties = {
  padding: "6px 10px",
  borderRadius: 999,
  background: "rgba(37,99,235,0.10)",
  color: "#2563eb",
  fontSize: 12,
  fontWeight: 940,
};

const rowDotStyle: React.CSSProperties = {
  width: 10,
  height: 10,
  borderRadius: 99,
  background: "rgba(37,99,235,0.42)",
};

const calmDotStyle: React.CSSProperties = {
  width: 14,
  height: 14,
  borderRadius: 99,
  display: "block",
};

const calmTaskStyle: React.CSSProperties = {
  height: 72,
  borderRadius: 20,
  display: "flex",
  alignItems: "center",
  gap: 14,
  padding: "0 20px",
  background: "rgba(255,255,255,0.72)",
  border: "1px solid rgba(147,197,253,0.18)",
  color: "#25466f",
  fontSize: 22,
  fontWeight: 820,
};

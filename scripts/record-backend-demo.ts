import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "public", "demo-recordings");
const preferredUrl = process.env.DEMO_URL ?? "http://127.0.0.1:8080/ai-employee";
const viewport = { width: 2048, height: 980 };
const totalMs = 70500;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const getReachableUrl = async () => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1600);
  try {
    const response = await fetch(preferredUrl, { signal: controller.signal });
    clearTimeout(timer);
    if (response.ok) return preferredUrl;
  } catch {
    clearTimeout(timer);
  }
  throw new Error(`Current backend is not reachable at ${preferredUrl}. Start the dev server before recording.`);
};

const rectFor = async (page: any, selectors: string[]) => {
  for (const selector of selectors) {
    const locator = page.locator(selector).first();
    const count = await locator.count().catch(() => 0);
    if (!count) continue;
    const box = await locator.boundingBox().catch(() => null);
    if (box && box.width > 8 && box.height > 8) return { ...box, selector };
  }
  return null;
};

const center = (rect: any, fallback: { x: number; y: number }) => {
  if (!rect) return fallback;
  return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
};

const installCursor = async (page: any) => {
  await page.addStyleTag({
    content: `
      #demo-cursor {
        position: fixed;
        left: 0;
        top: 0;
        width: 22px;
        height: 22px;
        margin-left: -11px;
        margin-top: -11px;
        z-index: 2147483647;
        border-radius: 999px;
        background: rgba(255,255,255,.96);
        border: 3px solid #1677ff;
        box-shadow: 0 8px 20px rgba(22,119,255,.34), 0 0 0 1px rgba(255,255,255,.72);
        pointer-events: none;
        transform: translate3d(160px, 160px, 0);
        transition: transform 80ms linear;
      }
      #demo-cursor::after {
        content: "";
        position: absolute;
        inset: -8px;
        border-radius: inherit;
        border: 2px solid rgba(22,119,255,.36);
        opacity: 0;
        transform: scale(.8);
      }
      #demo-cursor.demo-click::after {
        animation: demoCursorClick 420ms cubic-bezier(.22,1,.36,1);
      }
      @keyframes demoCursorClick {
        0% { opacity: .9; transform: scale(.75); }
        100% { opacity: 0; transform: scale(1.85); }
      }
    `,
  });
  await page.evaluate(() => {
    document.querySelector("#demo-cursor")?.remove();
    const cursor = document.createElement("div");
    cursor.id = "demo-cursor";
    document.body.appendChild(cursor);
  });
};

const setCursor = async (page: any, x: number, y: number, click = false) => {
  await page.evaluate(
    ({ x, y, click }) => {
      const cursor = document.querySelector("#demo-cursor") as HTMLElement | null;
      if (!cursor) return;
      cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (click) {
        cursor.classList.remove("demo-click");
        void cursor.offsetWidth;
        cursor.classList.add("demo-click");
      }
    },
    { x, y, click },
  );
};

await fs.rm(outDir, { recursive: true, force: true });
await fs.mkdir(outDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport,
  deviceScaleFactor: 1,
  recordVideo: { dir: outDir, size: viewport },
});
const page = await context.newPage();
const url = await getReachableUrl();
const recordingStartedAt = Date.now();
const events: any = {
  source: "dev-server",
  url,
  viewport,
  totalMs,
  operations: [],
  focusRanges: [],
  rects: {},
  pageSize: null,
};

const elapsed = () => Date.now() - recordingStartedAt;
const waitUntil = async (ms: number) => {
  const remaining = ms - elapsed();
  if (remaining > 0) await sleep(remaining);
};
const log = (type: string, payload: Record<string, unknown> = {}) => {
  events.operations.push({ tMs: elapsed(), type, ...payload });
};

const moveTo = async (target: { x: number; y: number }, duration = 650, label = "") => {
  const start = await page.mouse.position?.().catch(() => null);
  const from = start ?? { x: target.x - 140, y: target.y - 80 };
  const steps = Math.max(16, Math.round(duration / 28));
  for (let i = 1; i <= steps; i += 1) {
    const p = easeOutCubic(i / steps);
    const curve = Math.sin(p * Math.PI) * 24;
    const x = from.x + (target.x - from.x) * p + curve * 0.2;
    const y = from.y + (target.y - from.y) * p - curve;
    await page.mouse.move(x, y);
    await setCursor(page, x, y);
    await sleep(duration / steps);
  }
  log("move", { x: target.x, y: target.y, label });
};

const clickAt = async (target: { x: number; y: number }, label = "") => {
  await setCursor(page, target.x, target.y, true);
  await page.mouse.down();
  await sleep(80);
  await page.mouse.up();
  log("click", { x: target.x, y: target.y, label });
  await sleep(180);
};

const smoothScroll = async (selector: string, deltaY: number, duration = 1100, label = "") => {
  const steps = Math.max(18, Math.round(duration / 40));
  for (let i = 1; i <= steps; i += 1) {
    const p0 = easeInOutCubic((i - 1) / steps);
    const p1 = easeInOutCubic(i / steps);
    const delta = deltaY * (p1 - p0);
    await page.locator(selector).first().evaluate((el: HTMLElement, dy: number) => {
      el.scrollTop += dy;
    }, delta);
    log("scroll-step", { selector, deltaY: delta, label });
    await sleep(duration / steps);
  }
  log("scroll", { selector, deltaY, label });
};

const collectCoreRects = async () => {
  events.rects.mainContentRect = await rectFor(page, ["main", ".dashboard-grid-shell-v2", ".dashboard-v2"]);
  events.rects.businessCardRect = await rectFor(page, ["[data-demo-card='business-main-metrics']", ".primary-blue-card-v2"]);
  events.rects.realProfitCardRect = await rectFor(page, ["[data-demo-card='real-profit-card']", ".glass-card-v2:has-text('真实利润')"]);
  events.rects.aiPanelRect = await rectFor(page, [".ai-workbench-v2", "aside"]);
  events.rects.aiInputRect = await rectFor(page, ["[data-demo-input='ai-question']", ".ai-workbench-v2 input"]);
};

await page.goto(url, { waitUntil: "networkidle", timeout: 45000 });
await page.waitForLoadState("networkidle");
await page.waitForTimeout(800);
await page.evaluate(() => {
  document.body.classList.remove("demo-recording-mode", "motion-demo-on", "has-remotion-focus");
  document.documentElement.classList.remove("demo-recording-mode", "motion-demo-on", "has-remotion-focus");
  document.body.classList.add("recording-mode");
  document.documentElement.classList.add("recording-mode");
});
await installCursor(page);
events.pageSize = await page.evaluate(() => ({
  innerWidth: window.innerWidth,
  innerHeight: window.innerHeight,
  bodyWidth: document.body.scrollWidth,
  bodyHeight: document.body.scrollHeight,
}));
await collectCoreRects();
await setCursor(page, 160, 160);
log("open", { label: "dashboard overview" });

events.focusRanges.push({ id: "businessCardRect", startMs: 11566, endMs: 14200 });
events.focusRanges.push({ id: "revenueDetailRect", startMs: 14200, endMs: 19066 });
events.focusRanges.push({ id: "realProfitCardRect", startMs: 19066, endMs: 21600 });
events.focusRanges.push({ id: "profitDetailRect", startMs: 21600, endMs: 61433 });
events.focusRanges.push({ id: "aiPanelRect", startMs: 61433, endMs: 69866 });

await waitUntil(11566);
const businessCard = await rectFor(page, ["[data-demo-card='business-main-metrics']", ".primary-blue-card-v2"]);
events.rects.businessCardRect = businessCard;
await moveTo(center(businessCard, { x: 520, y: 590 }), 720, "move to business main metrics card");
await sleep(320);
await clickAt(center(businessCard, { x: 520, y: 590 }), "open business detail");
await sleep(900);
events.rects.revenueDetailRect = await rectFor(page, ["[data-demo-detail='revenue']", "[data-demo-camera-root]"]);
events.rects.unifiedBusinessSummaryRect = await rectFor(page, ["[data-demo-section='unified-business-summary']"]);
events.rects.unifiedDataTableRect = await rectFor(page, ["[data-demo-section='unified-data-table']"]);
await moveTo(center(events.rects.revenueDetailRect, { x: 1024, y: 510 }), 520, "detail panel visible");
await smoothScroll("[data-demo-detail-scroll]", 360, 1180, "business detail scroll to data table");
await sleep(520);
events.rects.unifiedResultRect = await rectFor(page, ["[data-demo-section='unified-result']"]);
await smoothScroll("[data-demo-detail-scroll]", 420, 1000, "business detail scroll to result");
await sleep(500);

await waitUntil(19066);
await page.keyboard.press("Escape");
log("keyboard", { key: "Escape", label: "close business detail" });
await sleep(520);
await collectCoreRects();
const profitCard = await rectFor(page, ["[data-demo-card='real-profit-card']", ".glass-card-v2:has-text('真实利润')"]);
events.rects.realProfitCardRect = profitCard;
await moveTo(center(profitCard, { x: 1380, y: 610 }), 720, "move to real profit card");
await sleep(280);
await clickAt(center(profitCard, { x: 1380, y: 610 }), "open real profit detail");
await sleep(900);
events.rects.profitDetailRect = await rectFor(page, ["[data-demo-detail='profit']", "[data-demo-camera-root]"]);
events.rects.accountingAlignmentRect = await rectFor(page, ["[data-demo-section='accounting-alignment']"]);
await moveTo(center(events.rects.profitDetailRect, { x: 1024, y: 510 }), 520, "profit detail panel visible");
await smoothScroll("[data-demo-detail-scroll]", 430, 1300, "profit detail scroll to accounting rows");
await sleep(520);

await waitUntil(30366);
events.rects.platformFeeRulesRect = await rectFor(page, ["[data-demo-section='platform-fee-rules']"]);
await smoothScroll("[data-demo-detail-scroll]", 620, 1500, "scroll to platform fee rules");
await sleep(520);
for (const platform of ["淘宝", "抖音", "拼多多", "京东"]) {
  const row = await rectFor(page, [`[data-demo-row='${platform}']`]);
  if (row) await moveTo(center(row, { x: 1000, y: 520 }), 480, `highlight ${platform} fee rule`);
}

await waitUntil(42333);
events.rects.recalculateResultRect = await rectFor(page, ["[data-demo-section='recalculate-result']"]);
await smoothScroll("[data-demo-detail-scroll]", 460, 1200, "scroll to recalculate result");
await sleep(650);
await moveTo(center(events.rects.recalculateResultRect, { x: 1024, y: 520 }), 760, "recalculate result");

await waitUntil(49300);
events.rects.feeTraceRect = await rectFor(page, ["[data-demo-section='fee-trace']"]);
await smoothScroll("[data-demo-detail-scroll]", 520, 1300, "scroll to fee trace");
await sleep(520);
for (const source of ["运费险 8万", "达人佣金 12万", "最低利润率店铺", "吃掉利润的 SKU"]) {
  const row = await rectFor(page, [`[data-demo-row='${source}']`]);
  if (row) await moveTo(center(row, { x: 1024, y: 560 }), 520, `trace ${source}`);
}

await waitUntil(61433);
await page.keyboard.press("Escape");
log("keyboard", { key: "Escape", label: "close profit detail" });
await sleep(480);
await collectCoreRects();
await moveTo(center(events.rects.aiPanelRect, { x: 1818, y: 520 }), 700, "move to ai workbench");
const aiInput = page.locator("[data-demo-input='ai-question']").first();
const inputRect = await aiInput.boundingBox();
if (inputRect) {
  events.rects.aiInputRect = { ...inputRect, selector: "[data-demo-input='ai-question']" };
  await moveTo(center(inputRect, { x: 1810, y: 895 }), 420, "move to ai input");
  await clickAt(center(inputRect, { x: 1810, y: 895 }), "focus ai input");
  await aiInput.focus();
  log("input-start", { text: "8个店铺哪个利润率最低？" });
  await page.keyboard.type("8个店铺哪个利润率最低？", { delay: 54 });
  await sleep(320);
  const sendButton = page.locator(".ai-workbench-v2 button[type='submit']").last();
  const sendRect = await sendButton.boundingBox().catch(() => null);
  if (sendRect) await clickAt(center(sendRect, { x: 1980, y: 890 }), "send question 1");
  await sleep(2300);
  await aiInput.focus();
  log("input-start", { text: "抖音达人佣金占总利润的百分之几？" });
  await page.keyboard.type("抖音达人佣金占总利润的百分之几？", { delay: 44 });
  await sleep(360);
  const sendRect2 = await sendButton.boundingBox().catch(() => null);
  if (sendRect2) await clickAt(center(sendRect2, { x: 1980, y: 890 }), "send question 2");
}

await waitUntil(totalMs);
await fs.writeFile(path.join(outDir, "backend-demo-events.json"), `${JSON.stringify(events, null, 2)}\n`, "utf8");

const video = page.video();
await context.close();
await browser.close();

if (video) {
  const rawPath = await video.path();
  const target = path.join(outDir, "backend-demo-source.webm");
  await fs.copyFile(rawPath, target);
  console.log(`Recorded backend demo source: ${target}`);
}
console.log(`Events: ${path.join(outDir, "backend-demo-events.json")}`);

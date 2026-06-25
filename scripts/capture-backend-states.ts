import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, type Page } from "playwright";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "public", "demo-states");
const preferredUrl = process.env.DEMO_URL ?? "http://127.0.0.1:8080/ai-employee";
const viewport = { width: 2048, height: 980 };

type Rect = { x: number; y: number; width: number; height: number; selector?: string };
type RectMap = Record<string, Rect | null>;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const getReachableUrl = async () => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1800);
  try {
    const response = await fetch(preferredUrl, { signal: controller.signal });
    clearTimeout(timer);
    if (response.ok) return preferredUrl;
  } catch {
    clearTimeout(timer);
  }
  throw new Error(`Backend is not reachable at ${preferredUrl}. Start the dev server first.`);
};

const rectFor = async (page: Page, selectors: string[]): Promise<Rect | null> => {
  for (const selector of selectors) {
    const locator = page.locator(selector).first();
    const count = await locator.count().catch(() => 0);
    if (!count) continue;
    const box = await locator.boundingBox().catch(() => null);
    if (box && box.width > 8 && box.height > 8) return { ...box, selector };
  }
  return null;
};

const screenshot = async (page: Page, fileName: string) => {
  await page.waitForTimeout(180);
  await page.screenshot({
    path: path.join(outDir, fileName),
    fullPage: false,
    animations: "disabled",
  });
};

const center = (rect: Rect | null, fallback: { x: number; y: number }) =>
  rect ? { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 } : fallback;
const point = (rect: Rect | null, fallback: { x: number; y: number }): [number, number] => {
  const { x, y } = center(rect, fallback);
  return [x, y];
};

const scrollDetailTo = async (page: Page, scrollTop: number) => {
  await page.locator("[data-demo-detail-scroll]").first().evaluate((el: HTMLElement, top) => {
    el.scrollTop = top;
  }, scrollTop);
  await sleep(260);
};

const clearAiInput = async (page: Page) => {
  const input = page.locator("[data-demo-input='ai-question']").first();
  await input.focus();
  await page.keyboard.press(process.platform === "darwin" ? "Meta+A" : "Control+A");
  await page.keyboard.press("Backspace");
};

await fs.rm(outDir, { recursive: true, force: true });
await fs.mkdir(outDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport,
  deviceScaleFactor: 2,
});
const page = await context.newPage();
const url = await getReachableUrl();
const rects: RectMap = {};
const stateRects: Record<string, RectMap> = {};

await page.goto(url, { waitUntil: "networkidle", timeout: 45000 });
await page.waitForLoadState("networkidle");
await page.waitForTimeout(800);
await page.evaluate(() => {
  document.body.classList.remove("demo-recording-mode", "motion-demo-on", "has-remotion-focus", "demo-has-focus");
  document.documentElement.classList.remove("demo-recording-mode", "motion-demo-on", "has-remotion-focus", "demo-has-focus");
  document.body.classList.add("recording-mode");
});

const pageSize = await page.evaluate(() => ({
  innerWidth: window.innerWidth,
  innerHeight: window.innerHeight,
  bodyWidth: document.body.scrollWidth,
  bodyHeight: document.body.scrollHeight,
  devicePixelRatio: window.devicePixelRatio,
}));
console.log(pageSize);

rects.dashboardFull = { x: 0, y: 0, width: viewport.width, height: viewport.height, selector: "viewport" };
rects.mainKpiCard = await rectFor(page, ["[data-demo-card='business-main-metrics']"]);
rects.realProfitCard = await rectFor(page, ["[data-demo-card='real-profit-card']"]);
rects.aiPanel = await rectFor(page, [".ai-workbench-v2", "aside"]);
rects.aiInput = await rectFor(page, ["[data-demo-input='ai-question']", ".ai-workbench-v2 input"]);
await screenshot(page, "state-00-dashboard-full.png");
stateRects["state-00-dashboard-full"] = { ...rects };

await page.mouse.move(...point(rects.mainKpiCard, { x: 520, y: 600 }));
await sleep(350);
rects.mainKpiCard = await rectFor(page, ["[data-demo-card='business-main-metrics']"]);
await screenshot(page, "state-01-main-kpi-hover.png");
stateRects["state-01-main-kpi-hover"] = { ...rects };

await page.mouse.click(...point(rects.mainKpiCard, { x: 520, y: 600 }));
await sleep(650);
rects.mainKpiDetailCard = await rectFor(page, ["[data-demo-detail='revenue']"]);
rects.mainKpiDetailSummary = await rectFor(page, ["[data-demo-section='unified-business-summary']"]);
rects.mainKpiDetailDataSources = await rectFor(page, ["[data-demo-section='unified-data-table']"]);
rects.mainKpiDetailFees = await rectFor(page, ["[data-demo-section='unified-result']"]);
await screenshot(page, "state-02-main-kpi-detail-open.png");
stateRects["state-02-main-kpi-detail-open"] = { ...rects };

await scrollDetailTo(page, 360);
rects.mainKpiDetailSummary = await rectFor(page, ["[data-demo-section='unified-business-summary']"]);
rects.mainKpiDetailDataSources = await rectFor(page, ["[data-demo-section='unified-data-table']"]);
rects.mainKpiDetailFees = await rectFor(page, ["[data-demo-section='unified-result']"]);
await screenshot(page, "state-03-main-kpi-detail-scroll-mid.png");
stateRects["state-03-main-kpi-detail-scroll-mid"] = { ...rects };

await scrollDetailTo(page, 760);
rects.mainKpiDetailFees = await rectFor(page, ["[data-demo-section='unified-result']"]);
await screenshot(page, "state-04-main-kpi-detail-scroll-bottom.png");
stateRects["state-04-main-kpi-detail-scroll-bottom"] = { ...rects };

await page.keyboard.press("Escape");
await sleep(420);
rects.realProfitCard = await rectFor(page, ["[data-demo-card='real-profit-card']"]);
await page.mouse.move(...point(rects.realProfitCard, { x: 1360, y: 600 }));
await sleep(350);
await screenshot(page, "state-05-real-profit-hover.png");
stateRects["state-05-real-profit-hover"] = { ...rects };

await page.mouse.click(...point(rects.realProfitCard, { x: 1360, y: 600 }));
await sleep(650);
rects.realProfitDetailCard = await rectFor(page, ["[data-demo-detail='profit']"]);
rects.accountingAlignmentArea = await rectFor(page, ["[data-demo-section='accounting-alignment']"]);
await screenshot(page, "state-06-real-profit-detail-open.png");
stateRects["state-06-real-profit-detail-open"] = { ...rects };

await scrollDetailTo(page, 560);
rects.accountingAlignmentArea = await rectFor(page, ["[data-demo-section='accounting-alignment']"]);
rects.platformFeeArea = await rectFor(page, ["[data-demo-section='platform-fee-rules']"]);
await screenshot(page, "state-07-real-profit-detail-fees.png");
stateRects["state-07-real-profit-detail-fees"] = { ...rects };

await scrollDetailTo(page, 1220);
rects.recalculateResultArea = await rectFor(page, ["[data-demo-section='recalculate-result']"]);
await screenshot(page, "state-08-real-profit-detail-result.png");
stateRects["state-08-real-profit-detail-result"] = { ...rects };

await scrollDetailTo(page, 1640);
rects.feeTraceArea = await rectFor(page, ["[data-demo-section='fee-trace']"]);
rects.skuTraceArea = await rectFor(page, ["[data-demo-row='吃掉利润的 SKU']", "[data-demo-section='fee-trace']"]);
await screenshot(page, "state-09-fee-trace-detail.png");
stateRects["state-09-fee-trace-detail"] = { ...rects };

await page.keyboard.press("Escape");
await sleep(420);
rects.aiPanel = await rectFor(page, [".ai-workbench-v2", "aside"]);
rects.aiInput = await rectFor(page, ["[data-demo-input='ai-question']", ".ai-workbench-v2 input"]);
await screenshot(page, "state-10-ai-panel.png");
stateRects["state-10-ai-panel"] = { ...rects };

await clearAiInput(page);
await page.keyboard.type("8个店铺哪个利润率最低？", { delay: 0 });
await sleep(180);
rects.aiInput = await rectFor(page, ["[data-demo-input='ai-question']", ".ai-workbench-v2 input"]);
await screenshot(page, "state-11-ai-input-question-1.png");
stateRects["state-11-ai-input-question-1"] = { ...rects };

await clearAiInput(page);
await page.keyboard.type("抖音达人佣金占总利润的百分之几？", { delay: 0 });
await sleep(180);
rects.aiInput = await rectFor(page, ["[data-demo-input='ai-question']", ".ai-workbench-v2 input"]);
await screenshot(page, "state-12-ai-input-question-2.png");
stateRects["state-12-ai-input-question-2"] = { ...rects };

const sendButton = page.locator(".ai-workbench-v2 button[type='submit']").last();
const sendBox = await sendButton.boundingBox().catch(() => null);
if (sendBox) await page.mouse.click(sendBox.x + sendBox.width / 2, sendBox.y + sendBox.height / 2);
await sleep(900);
rects.aiReplyArea = await rectFor(page, [".ai-workbench-v2 [data-demo-ai-reply]", ".ai-workbench-v2"]);
await screenshot(page, "state-13-ai-reply.png");
stateRects["state-13-ai-reply"] = { ...rects };

await fs.writeFile(
  path.join(outDir, "rects.json"),
  `${JSON.stringify({ viewport, pageSize, rects, stateRects }, null, 2)}\n`,
  "utf8",
);

await context.close();
await browser.close();
console.log(`Captured backend states to ${outDir}`);

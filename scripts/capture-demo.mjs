import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "public", "demo-captures");
const preferredUrl = process.env.DEMO_URL ?? "http://127.0.0.1:8080/ai-employee";
const viewport = { width: 2048, height: 980 };

const getReachableUrl = async () => {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1200);
    const response = await fetch(preferredUrl, { signal: controller.signal });
    clearTimeout(timer);
    if (response.ok) {
      return { url: preferredUrl, source: "dev-server" };
    }
  } catch {
    // Throw below with a clear message.
  }

  throw new Error(`Current backend is not reachable at ${preferredUrl}. Start the dev server before capturing.`);
};

const rectFor = async (page, selectors) => {
  for (const selector of selectors) {
    const locator = page.locator(selector).first();
    const count = await locator.count().catch(() => 0);
    if (!count) continue;
    const box = await locator.boundingBox().catch(() => null);
    if (box && box.width > 8 && box.height > 8) {
      return { ...box, selector, fallback: false };
    }
  }
  return null;
};

const screenshotClip = async (page, name, rect, pad = 24) => {
  const currentViewport = page.viewportSize() ?? viewport;
  const clip = rect
    ? {
        x: Math.max(0, rect.x - pad),
        y: Math.max(0, rect.y - pad),
        width: Math.min(currentViewport.width - Math.max(0, rect.x - pad), rect.width + pad * 2),
        height: Math.min(currentViewport.height - Math.max(0, rect.y - pad), rect.height + pad * 2),
      }
    : undefined;
  await page.screenshot({ path: path.join(outDir, name), clip, animations: "disabled" });
  return clip ?? { x: 0, y: 0, width: currentViewport.width, height: currentViewport.height };
};

await fs.mkdir(outDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({
  viewport,
  deviceScaleFactor: 1,
});

const { url, source } = await getReachableUrl();
await page.goto(url, { waitUntil: "networkidle", timeout: 45000 });
await page.waitForLoadState("networkidle");
await page.evaluate(() => {
  document.body.classList.add("recording-mode");
  document.documentElement.classList.add("recording-mode");
});
await page.waitForTimeout(800);

const pageSize = await page.evaluate(() => ({
  innerWidth: window.innerWidth,
  innerHeight: window.innerHeight,
  bodyWidth: document.body.scrollWidth,
  bodyHeight: document.body.scrollHeight,
}));
console.log("Page size before capture:", pageSize);

const rects = {
  source,
  url,
  viewport,
  pageSize,
  captures: {},
  mainContentRect: await rectFor(page, ["main", ".dashboard-grid-shell-v2", "[data-demo-section]", ".dashboard-v2"]),
  aiInsightRect: await rectFor(page, [".ai-workbench-v2", "aside", "[data-demo-section='ai-insight']", ".ai-insight-idle"]),
  profitMetricRect: await rectFor(page, [
    "[data-demo-metric='real-profit']",
    "[data-demo-card='profit-quality']",
    ".small-kpi-v2:has-text('真实利润')",
    ".glass-card-v2:has-text('真实利润')",
    ".glass-card-v2",
  ]),
  detailButtonRect: await rectFor(page, [
    "button:has-text('查看详情')",
    "button:has-text('查看完整分析')",
    ".primary-action-arrow-v2",
  ]),
  aiInputRect: await rectFor(page, [
    "input[placeholder*='向小八']",
    "input[placeholder*='提问']",
    ".agent-input-idle",
    "form input",
  ]),
  feeOrRiskCardRects: [],
  fallbackNotes: [],
};
rects.profitAreaRect = rects.profitMetricRect;
rects.trendRect = await rectFor(page, [".recharts-wrapper", "svg.recharts-surface", ".interactive-chart-v2"]);
rects.aiPanelRect = rects.aiInsightRect;
rects.insightCardRect = await rectFor(page, [".ai-task-card-primary", ".ai-task-card", ".ai-insight-idle"]);
rects.detailTriggerRect = rects.detailButtonRect;
rects.realProfitRect = rects.profitMetricRect;
rects.skuOrRankingRect = await rectFor(page, ["text=SKU 真实利润排行榜", "[data-demo-section*='sku']", "[data-demo-card*='sku']", ".dashboard-grid-shell-v2"]);

const riskCards = await page.locator("[data-demo-card], .ai-task-card, .small-kpi-v2").evaluateAll((nodes) =>
  nodes.slice(0, 10).map((node) => {
    const rect = node.getBoundingClientRect();
    return {
      x: rect.x,
      y: rect.y,
      width: rect.width,
      height: rect.height,
      selector: node.getAttribute("data-demo-card") || node.className?.toString() || "card",
    };
  }),
);
rects.feeOrRiskCardRects = riskCards;

for (const key of ["mainContentRect", "aiInsightRect", "profitMetricRect", "detailButtonRect", "aiInputRect"]) {
  if (!rects[key]) {
    rects.fallbackNotes.push(`${key} not found; Remotion will use nearest visible dashboard region.`);
  }
}

await page.screenshot({ path: path.join(outDir, "dashboard-full.png"), fullPage: false, animations: "disabled" });
rects.captures.full = { x: 0, y: 0, width: viewport.width, height: viewport.height };

const mainClipRect = rects.mainContentRect
  ? {
      x: Math.max(0, rects.mainContentRect.x - 20),
      y: Math.max(0, rects.mainContentRect.y - 8),
      width: Math.min(viewport.width - Math.max(0, rects.mainContentRect.x - 20), rects.mainContentRect.width + 40),
      height: Math.min(viewport.height - Math.max(0, rects.mainContentRect.y - 8), 900),
    }
  : { x: 260, y: 70, width: 930, height: 900 };
rects.captures.main = await screenshotClip(page, "dashboard-main-content.png", mainClipRect, 0);

const profitClipRect = rects.profitMetricRect
  ? {
      x: Math.max(0, rects.profitMetricRect.x - 520),
      y: Math.max(0, rects.profitMetricRect.y - 360),
      width: Math.min(viewport.width - Math.max(0, rects.profitMetricRect.x - 520), 760),
      height: Math.min(viewport.height - Math.max(0, rects.profitMetricRect.y - 360), 500),
    }
  : { x: 560, y: 500, width: 760, height: 500 };
rects.captures.profit = await screenshotClip(page, "dashboard-profit-area.png", profitClipRect, 0);

rects.captures.ai = await screenshotClip(page, "dashboard-ai-panel.png", rects.aiInsightRect, 14);

if (rects.detailButtonRect) {
  await page.mouse.click(rects.detailButtonRect.x + rects.detailButtonRect.width / 2, rects.detailButtonRect.y + rects.detailButtonRect.height / 2);
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(outDir, "dashboard-detail.png"), fullPage: false, animations: "disabled" });
  rects.captures.detail = await screenshotClip(page, "dashboard-detail-area.png", await rectFor(page, [".kpi-detail-card", ".kpi-demo-viewport", "[role='dialog']", ".fixed"]), 24);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(500);
} else {
  await page.screenshot({ path: path.join(outDir, "dashboard-detail.png"), fullPage: false, animations: "disabled" });
  rects.captures.detail = await screenshotClip(page, "dashboard-detail-area.png", rects.mainContentRect, 16);
}

const aiInputLocator = page.locator(".ai-workbench-v2 input, form input, input[placeholder*='提问']").first();
if (rects.aiInputRect && (await aiInputLocator.count().catch(() => 0))) {
  await aiInputLocator.focus();
  await page.keyboard.type("8个店铺哪个利润率最低？", { delay: 26 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(outDir, "dashboard-question-1-full.png"), fullPage: false, animations: "disabled" });
  rects.captures.aiTyped1 = await screenshotClip(page, "dashboard-question-1.png", rects.aiInsightRect, 14);
  await aiInputLocator.focus();
  await aiInputLocator.press(process.platform === "darwin" ? "Meta+A" : "Control+A");
  await page.keyboard.type("抖音达人佣金占总利润的百分之几？", { delay: 24 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(outDir, "dashboard-question-2-full.png"), fullPage: false, animations: "disabled" });
  rects.captures.aiTyped2 = await screenshotClip(page, "dashboard-question-2.png", rects.aiInsightRect, 14);
  rects.captures.input = await screenshotClip(page, "dashboard-ai-input.png", rects.aiInputRect, 52);
} else {
  await page.screenshot({ path: path.join(outDir, "dashboard-ai-typed-1.png"), fullPage: false, animations: "disabled" });
  await page.screenshot({ path: path.join(outDir, "dashboard-ai-typed-2.png"), fullPage: false, animations: "disabled" });
  rects.captures.input = await screenshotClip(page, "dashboard-ai-input.png", rects.aiInputRect, 52);
}

await fs.writeFile(path.join(outDir, "rects.json"), `${JSON.stringify(rects, null, 2)}\n`, "utf8");
await browser.close();
console.log(`Captured demo screenshots from ${source}: ${url}`);
if (rects.fallbackNotes.length) {
  console.log(`Fallback notes: ${rects.fallbackNotes.join("; ")}`);
}

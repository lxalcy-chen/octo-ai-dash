#!/usr/bin/env node
const { spawn } = require("node:child_process");
const os = require("node:os");
const path = require("node:path");
const fs = require("fs-extra");
const puppeteer = require("puppeteer");
const ffmpegStatic = require("ffmpeg-static");

const root = path.resolve(__dirname, "..", "..");
const outputFps = 30;

const defaultOptions = {
  width: 512,
  height: 512,
  loops: 1,
  force: false,
  input: path.join(root, "public", "lottie"),
  output: path.join(root, "mov"),
};

function parseArgs(argv) {
  const options = { ...defaultOptions };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (!arg.startsWith("--")) {
      throw new Error(`Unknown argument: ${arg}`);
    }

    const [rawKey, inlineValue] = arg.slice(2).split("=", 2);

    if (rawKey === "force") {
      options.force = true;
      continue;
    }

    const value = inlineValue ?? argv[index + 1];

    if (inlineValue === undefined) {
      index += 1;
    }

    if (value === undefined || value.startsWith("--")) {
      throw new Error(`Missing value for --${rawKey}`);
    }

    if (["width", "height", "loops"].includes(rawKey)) {
      const numberValue = Number(value);
      if (!Number.isFinite(numberValue) || numberValue <= 0) {
        throw new Error(`--${rawKey} must be a positive number.`);
      }
      options[rawKey] = Math.round(numberValue);
      continue;
    }

    if (["input", "output"].includes(rawKey)) {
      options[rawKey] = path.resolve(root, value);
      continue;
    }

    throw new Error(`Unknown option: --${rawKey}`);
  }

  return options;
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: root,
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
    });

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) {
        resolve({ stdout, stderr });
      } else {
        reject(new Error(stderr.trim() || stdout.trim() || `Command exited with code ${code}`));
      }
    });
  });
}

function getFfmpegPath() {
  return ffmpegStatic || "ffmpeg";
}

function validateLottieTiming(animationData, file, loops) {
  const { ip, op, fr } = animationData;
  const missing = [];

  if (!Number.isFinite(ip)) missing.push("ip");
  if (!Number.isFinite(op)) missing.push("op");
  if (!Number.isFinite(fr)) missing.push("fr");

  if (missing.length > 0) {
    throw new Error(`${file} is missing required Lottie timing field(s): ${missing.join(", ")}`);
  }

  if (fr <= 0) {
    throw new Error(`${file} has invalid Lottie frame rate fr=${fr}.`);
  }

  if (op <= ip) {
    throw new Error(`${file} has invalid Lottie frame range: ip=${ip}, op=${op}.`);
  }

  const durationSeconds = (op - ip) / fr;
  const totalFrames = Math.ceil(durationSeconds * outputFps * loops);

  return { ip, op, fr, durationSeconds, totalFrames };
}

async function listLottieFiles(inputDir) {
  if (!(await fs.pathExists(inputDir))) {
    throw new Error(`Input directory does not exist: ${inputDir}`);
  }

  const entries = await fs.readdir(inputDir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((entry) => {
      const fullPath = path.join(inputDir, entry.name);
      if (entry.isDirectory()) {
        return listLottieFiles(fullPath);
      }

      if (entry.isFile() && entry.name.toLowerCase().endsWith(".json")) {
        return [fullPath];
      }

      return [];
    })
  );

  return files
    .flat()
    .sort((a, b) => path.relative(inputDir, a).localeCompare(path.relative(inputDir, b)));
}

async function preparePage(browser, options, lottieScript) {
  const page = await browser.newPage();
  await page.setViewport({
    width: options.width,
    height: options.height,
    deviceScaleFactor: 1,
  });

  await page.setContent(
    `<!doctype html>
<html>
  <head>
    <meta charset="utf-8">
    <style>
      html, body {
        width: ${options.width}px;
        height: ${options.height}px;
        margin: 0;
        padding: 0;
        background: transparent !important;
        overflow: hidden;
      }

      #lottie {
        width: 100%;
        height: 100%;
        background: transparent !important;
      }

      #lottie, #lottie *, #lottie svg, #lottie canvas {
        background: transparent !important;
      }

      #lottie svg, #lottie canvas {
        display: block;
      }
    </style>
  </head>
  <body>
    <div id="lottie"></div>
  </body>
</html>`,
    { waitUntil: "load" }
  );

  await page.addScriptTag({ content: lottieScript });
  return page;
}

async function loadAnimation(page, animationData) {
  await page.evaluate((data) => {
    const container = document.getElementById("lottie");
    container.innerHTML = "";

    return new Promise((resolve, reject) => {
      const animation = window.lottie.loadAnimation({
        container,
        renderer: "svg",
        loop: false,
        autoplay: false,
        animationData: data,
        rendererSettings: {
          preserveAspectRatio: "xMidYMid meet",
          progressiveLoad: false,
        },
      });

      const timeout = window.setTimeout(() => {
        reject(new Error("Timed out while loading Lottie animation."));
      }, 15000);

      animation.addEventListener("DOMLoaded", () => {
        window.clearTimeout(timeout);
        window.__lottieAnimation = animation;
        resolve();
      });

      animation.addEventListener("data_failed", () => {
        window.clearTimeout(timeout);
        reject(new Error("lottie-web failed to parse the animation data."));
      });
    });
  }, animationData);
}

async function renderFrames(page, frameDir, timing, options) {
  await fs.emptyDir(frameDir);
  const sourceDurationSeconds = timing.durationSeconds;

  for (let index = 0; index < timing.totalFrames; index += 1) {
    const currentTime = (index / outputFps) % sourceDurationSeconds;
    const lottieFrame = Math.min(timing.op - 0.001, timing.ip + currentTime * timing.fr);
    const outputFrame = String(index + 1).padStart(5, "0");

    await page.evaluate((frame) => {
      window.__lottieAnimation.goToAndStop(frame, true);
      return new Promise((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(resolve));
      });
    }, lottieFrame);

    await page.screenshot({
      path: path.join(frameDir, `frame_${outputFrame}.png`),
      omitBackground: true,
      clip: {
        x: 0,
        y: 0,
        width: options.width,
        height: options.height,
      },
    });
  }
}

async function encodeMov(frameDir, outputFile) {
  const ffmpeg = getFfmpegPath();
  await fs.ensureDir(path.dirname(outputFile));

  await run(ffmpeg, [
    "-y",
    "-framerate",
    String(outputFps),
    "-start_number",
    "1",
    "-i",
    path.join(frameDir, "frame_%05d.png"),
    "-c:v",
    "prores_ks",
    "-profile:v",
    "4",
    "-pix_fmt",
    "yuva444p10le",
    outputFile,
  ]);
}

async function convertFile(browser, lottieScript, file, options) {
  const relativeInputPath = path.relative(options.input, file);
  const relativeOutputDir = path.dirname(relativeInputPath);
  const baseName = path.basename(file, ".json");
  const outputFile = path.join(options.output, relativeOutputDir, `${baseName}.mov`);

  if (!options.force && await fs.pathExists(outputFile)) {
    console.log(`Skip: ${relativeInputPath}`);
    console.log(`MOV already exists: ${outputFile}`);
    console.log("");
    return false;
  }

  const animationData = await fs.readJson(file);
  const timing = validateLottieTiming(animationData, file, options.loops);
  const frameDir = await fs.mkdtemp(path.join(os.tmpdir(), `lottie-mov-${baseName}-`));
  const page = await preparePage(browser, options, lottieScript);

  try {
    await loadAnimation(page, animationData);
    await renderFrames(page, frameDir, timing, options);
    await encodeMov(frameDir, outputFile);

    const stats = await fs.stat(outputFile);
    console.log(`File: ${relativeInputPath}`);
    console.log(`Lottie duration: ${timing.durationSeconds.toFixed(3)}s`);
    console.log(`Loops: ${options.loops}`);
    console.log(`Output fps: ${outputFps}`);
    console.log(`Output frames: ${timing.totalFrames}`);
    console.log(`MOV: ${outputFile}`);
    console.log(`Size: ${formatBytes(stats.size)}`);
    console.log("");
    return true;
  } finally {
    await page.close();
    await fs.remove(frameDir);
  }
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const files = await listLottieFiles(options.input);

  await fs.ensureDir(options.output);

  if (files.length === 0) {
    console.log(`No Lottie JSON files found in ${options.input}`);
    return;
  }

  const lottieScript = await fs.readFile(
    require.resolve("lottie-web/build/player/lottie.min.js"),
    "utf8"
  );

  const pendingFiles = [];
  const skippedFiles = [];

  for (const file of files) {
    const relativeInputPath = path.relative(options.input, file);
    const relativeOutputDir = path.dirname(relativeInputPath);
    const baseName = path.basename(file, ".json");
    const outputFile = path.join(options.output, relativeOutputDir, `${baseName}.mov`);

    if (!options.force && await fs.pathExists(outputFile)) {
      skippedFiles.push({ file, outputFile });
    } else {
      pendingFiles.push(file);
    }
  }

  console.log(
    `Found ${files.length} Lottie file(s) in ${options.input}. ${pendingFiles.length} pending, ${skippedFiles.length} already converted.`
  );
  console.log(`Output: ${options.output}`);
  console.log(`Settings: ${options.width}x${options.height}, ${outputFps}fps, loops=${options.loops}`);
  console.log("");

  for (const skipped of skippedFiles) {
    console.log(`Skip: ${path.relative(options.input, skipped.file)}`);
    console.log(`MOV already exists: ${skipped.outputFile}`);
    console.log("");
  }

  if (pendingFiles.length === 0) {
    console.log("No pending Lottie files to convert.");
    return;
  }

  const browser = await puppeteer.launch({
    headless: "new",
    defaultViewport: null,
    args: ["--disable-dev-shm-usage"],
  });

  let convertedCount = 0;

  try {
    for (const file of pendingFiles) {
      const converted = await convertFile(browser, lottieScript, file, options);
      if (converted) {
        convertedCount += 1;
      }
    }
  } finally {
    await browser.close();
  }

  console.log(`Converted ${convertedCount} new MOV file(s). Skipped ${skippedFiles.length} existing file(s).`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});

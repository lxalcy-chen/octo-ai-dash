import {execFile} from "node:child_process";
import {readFile, writeFile} from "node:fs/promises";
import path from "node:path";
import {fileURLToPath} from "node:url";
import react from "@vitejs/plugin-react-swc";
import {defineConfig} from "vite";

const toolDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(toolDir, "..", "..");
const indexScript = path.join(toolDir, "generate-lottie-index.cjs");
const filesIndexPath = path.join(toolDir, "data", "lottie-files.json");
const metadataPath = path.join(toolDir, "data", "lottie-meta.json");

const readLottieLibrary = async () => ({
  files: JSON.parse(await readFile(filesIndexPath, "utf8")),
  metadata: JSON.parse(await readFile(metadataPath, "utf8")),
});

const readRequestBody = (req) =>
  new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });
    req.on("end", () => resolve(body));
    req.on("error", reject);
  });

const runLottieIndex = () =>
  new Promise((resolve, reject) => {
    execFile(process.execPath, [indexScript], {cwd: rootDir}, (error, stdout, stderr) => {
      if (error) {
        reject(new Error(stderr || stdout || error.message));
        return;
      }

      resolve(stdout);
    });
  });

const lottieRefreshPlugin = () => ({
  name: "lottie-refresh-api",
  configureServer(server) {
    server.middlewares.use("/api/lottie-index", async (req, res) => {
      if (req.method !== "POST") {
        res.statusCode = 405;
        res.setHeader("Allow", "POST");
        res.end("Method Not Allowed");
        return;
      }

      try {
        await runLottieIndex();
        const library = await readLottieLibrary();
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.end(JSON.stringify(library));
      } catch (error) {
        res.statusCode = 500;
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.end(JSON.stringify({error: error instanceof Error ? error.message : String(error)}));
      }
    });

    server.middlewares.use("/api/lottie-meta", async (req, res) => {
      if (req.method !== "POST") {
        res.statusCode = 405;
        res.setHeader("Allow", "POST");
        res.end("Method Not Allowed");
        return;
      }

      try {
        const payload = JSON.parse(await readRequestBody(req));
        const publicPath = String(payload.publicPath ?? "");

        if (!publicPath.startsWith("/lottie/") || !publicPath.endsWith(".json")) {
          throw new Error("Invalid Lottie publicPath.");
        }

        const existing = JSON.parse(await readFile(metadataPath, "utf8"));
        const current = existing[publicPath] ?? {title: "", tags: [], note: ""};
        existing[publicPath] = {
          ...current,
          ...payload.meta,
          tags: Array.isArray(payload.meta?.tags) ? payload.meta.tags : current.tags ?? [],
        };

        await writeFile(metadataPath, `${JSON.stringify(existing, null, 2)}\n`, "utf8");
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.end(JSON.stringify({metadata: existing}));
      } catch (error) {
        res.statusCode = 500;
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.end(JSON.stringify({error: error instanceof Error ? error.message : String(error)}));
      }
    });
  },
});

export default defineConfig({
  root: toolDir,
  publicDir: path.join(rootDir, "public"),
  plugins: [react(), lottieRefreshPlugin()],
});

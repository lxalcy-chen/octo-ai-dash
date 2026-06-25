#!/usr/bin/env node
const { spawnSync } = require("node:child_process");
const os = require("node:os");
const path = require("node:path");

const root = path.resolve(__dirname, "..", "..");
const pythonScript = path.join(root, "scripts", "subtitle-tools", "transcribe_audio.py");

function candidateCommands() {
  const candidates = [];

  if (process.env.PYTHON) {
    candidates.push({ command: process.env.PYTHON, args: [] });
  }

  candidates.push({ command: "python", args: [] });
  candidates.push({ command: "python3", args: [] });

  if (process.platform === "win32") {
    candidates.push({ command: "py", args: ["-3"] });
    candidates.push({
      command: path.join(os.homedir(), "AppData", "Local", "Programs", "Python", "Python312", "python.exe"),
      args: [],
    });
    candidates.push({
      command: path.join(os.homedir(), "AppData", "Local", "Programs", "Python", "Python313", "python.exe"),
      args: [],
    });
    candidates.push({
      command: path.join(
        os.homedir(),
        ".cache",
        "codex-runtimes",
        "codex-primary-runtime",
        "dependencies",
        "python",
        "python.exe"
      ),
      args: [],
    });
  }

  return candidates;
}

function isUsablePython(candidate) {
  const result = spawnSync(candidate.command, [...candidate.args, "--version"], {
    encoding: "utf8",
    windowsHide: true,
  });

  return result.status === 0;
}

const python = candidateCommands().find(isUsablePython);

if (!python) {
  console.error("ERROR: Python was not found.");
  console.error("Install Python 3.10+ and make sure python is available in PATH.");
  console.error("Windows option: winget install Python.Python.3.12");
  process.exit(2);
}

const result = spawnSync(python.command, [...python.args, pythonScript, ...process.argv.slice(2)], {
  cwd: root,
  stdio: "inherit",
  windowsHide: true,
});

if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}

process.exit(result.status ?? 0);

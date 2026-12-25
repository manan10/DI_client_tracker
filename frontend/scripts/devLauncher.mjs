import readline from "node:readline";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const viteBin = path.resolve(__dirname, "../node_modules/vite/bin/vite.js");

const APPS = [
  { key: "public-site", label: "Public Website" },
  { key: "client-tracker", label: "Dalal Investments Co-Pilot" },
  { key: "book-tracker", label: "Bookmark'd" },
  { key: "tv-ranker", label: "PlotTwist" },
  { key: "sous-chef", label: "Sous Chef" },
  { key: "expense-tracker", label: "Kharcha Paani" },
];

const launchVite = (target, extraArgs = []) => {
  console.log(`\nStarting Vite for: ${target}\n`);
  const child = spawn(process.execPath, [viteBin, ...extraArgs], {
    stdio: "inherit",
    env: {
      ...process.env,
      VITE_APP_TARGET: target,
    },
  });

  child.on("exit", (code) => {
    process.exit(code ?? 0);
  });
};

const [, , firstArg, ...restArgs] = process.argv;
const knownKeys = new Set(APPS.map((a) => a.key));

if (firstArg && knownKeys.has(firstArg)) {
  launchVite(firstArg, restArgs);
} else if (process.env.VITE_APP_TARGET) {
  launchVite(process.env.VITE_APP_TARGET, process.argv.slice(2));
} else if (!process.stdin.isTTY) {
  launchVite("public-site", process.argv.slice(2));
} else {
  console.log("\nSelect an app to launch:\n");
  APPS.forEach((app, idx) => {
    console.log(`  ${idx + 1}) ${app.label} (${app.key})`);
  });
  console.log("");

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const ask = () => {
    rl.question(`Enter choice [1-${APPS.length}]: `, (answer) => {
      const idx = Number.parseInt(answer.trim(), 10) - 1;
      if (Number.isNaN(idx) || idx < 0 || idx >= APPS.length) {
        console.log(`Please enter a number between 1 and ${APPS.length}.`);
        ask();
        return;
      }
      rl.close();
      launchVite(APPS[idx].key, process.argv.slice(2));
    });
  };

  ask();
}

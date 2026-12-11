const { spawnSync } = require("node:child_process");

const result = spawnSync(
  process.execPath,
  [require.resolve("@playwright/test/cli"), "test", ...process.argv.slice(2)],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      PLAYWRIGHT_CHANNEL:
        process.env.PLAYWRIGHT_CHANNEL ||
        (process.platform === "darwin" ? "chrome" : ""),
    },
  },
);
process.exit(result.status ?? 1);

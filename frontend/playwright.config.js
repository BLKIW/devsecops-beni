import { defineConfig } from "@playwright/test";

const python = process.env.BENI_TEST_PYTHON || "python";
const dev = process.env.BENI_E2E_DEV === "1";
const backend = {
  command: `"${python}" -m backend`,
  cwd: "..",
  url: "http://127.0.0.1:5000/api/health",
  env: { BENI_MODE: "simulation", BENI_DATABASE: "instance/e2e.sqlite3" },
};

export default defineConfig({
  testDir: "./e2e",
  use: { baseURL: dev ? "http://127.0.0.1:5173" : "http://127.0.0.1:5000" },
  webServer: dev
    ? [backend, { command: "npm run dev", url: "http://127.0.0.1:5173" }]
    : backend,
});

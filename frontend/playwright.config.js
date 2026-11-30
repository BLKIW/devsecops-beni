import { defineConfig } from "@playwright/test";

const python = process.env.BENI_TEST_PYTHON || "python";
export default defineConfig({
  testDir: "./e2e",
  use: { baseURL: "http://127.0.0.1:5000" },
  webServer: {
    command: `"${python}" -m backend`,
    cwd: "..",
    url: "http://127.0.0.1:5000/api/health",
    env: { BENI_MODE: "simulation", BENI_DATABASE: "instance/e2e.sqlite3" },
  },
});

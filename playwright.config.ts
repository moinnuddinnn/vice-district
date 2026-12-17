import { defineConfig } from "@playwright/test";
export default defineConfig({
  testMatch: "**/*.spec.ts",
  timeout: 180000,
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:5191",
    viewport: { width: 1280, height: 720 },
    launchOptions: {
      executablePath: process.env.CHROME_BIN,
      args: [
        "--no-sandbox",
        "--enable-unsafe-swiftshader",
        "--use-gl=angle",
        "--use-angle=swiftshader",
      ],
    },
  },
  webServer: {
    command: "npm run dev -- --host 127.0.0.1 --port 5191",
    url: "http://127.0.0.1:5191",
    timeout: 60000,
  },
});

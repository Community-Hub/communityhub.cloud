import { defineConfig } from "@playwright/test";
import { tmpdir } from "node:os";
import { join } from "node:path";

// CMS_TEST_PORT lets two worktrees run their own dev servers side by side.
const port = Number(process.env.CMS_TEST_PORT ?? 8080);

export default defineConfig({
  testDir: "./tests",
  timeout: 30_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: `http://127.0.0.1:${port}`, trace: "retain-on-failure" },
  projects: [
    // The public site. Never touches the editor.
    // PLAYWRIGHT_CHANNEL=chrome runs it in the installed Google Chrome instead of Playwright's own download.
    { name: "chromium", testIgnore: /admin\.spec\.ts/, use: { browserName: "chromium", channel: process.env.PLAYWRIGHT_CHANNEL } },
    // Firefox and Safari's engine (John and Madeleine see different layouts on Windows and Mac, 3 Dec 2026). Opt in with
    // E2E_ALL_BROWSERS=1 after `npx playwright install firefox webkit`; they run the public tests only.
    ...(process.env.E2E_ALL_BROWSERS
      ? [
          { name: "firefox", testIgnore: /admin\.spec\.ts/, use: { browserName: "firefox" as const } },
          { name: "webkit", testIgnore: /admin\.spec\.ts/, use: { browserName: "webkit" as const } },
        ]
      : []),
    // The editor, on its own host (admin.localhost). It changes site content, so it runs after the public
    // tests have finished (and puts everything back when it is done).
    { name: "admin", testMatch: /admin\.spec\.ts/, dependencies: ["chromium"], use: { browserName: "chromium", channel: process.env.PLAYWRIGHT_CHANNEL } },
  ],
  webServer: {
    command: `node scripts/with-app-env.mjs vite dev --host 127.0.0.1 --port ${port}`,
    // Tests always run on the local pglite database, never the hosted one.
    env: {
      DATABASE_URL: "",
      BLOB_READ_WRITE_TOKEN: "",
      ADMIN_EMAILS: "editor@example.test",
      ADMIN_HOST: `admin.localhost:${port}`,
      // Sign-in codes are written to this folder instead of being emailed (see src/lib/cms/server.ts).
      CMS_OTP_OUTBOX: join(tmpdir(), `cms-test-otp-${port}`),
      RESEND_API_KEY: "",
      POSTMARK_SERVER_TOKEN: "",
      BETTER_AUTH_SECRET: "test-secret-test-secret-test-secret-0123",
      BETTER_AUTH_URL: `http://admin.localhost:${port}`,
      CMS_MEDIA_DIR: join(tmpdir(), `cms-test-media-${port}`),
    },
    url: `http://127.0.0.1:${port}/`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});

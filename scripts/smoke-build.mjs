#!/usr/bin/env node
/**
 * Smoke test for the production build: build the Nitro node-server output,
 * start `.output/server/index.mjs` with NO database configured, and check
 * that all public routes, /healthz, legacy redirects, genuine 404s and the
 * editor-off gate answer correctly and the process stays up. Playwright
 * only runs `vite dev`, so without this the built server is never exercised
 * (a missing PGLite data file once killed it at startup).
 *
 * This checks this server's own responses only. It does NOT certify that
 * third-party iframes/embeds referenced by pages are reachable.
 *
 *   npm run test:smoke            (set SMOKE_SKIP_BUILD=1 to reuse the existing build)
 */
import { spawn, spawnSync } from "node:child_process";
import { request as httpRequest } from "node:http";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

const PORT = process.env.SMOKE_PORT || "4191";
// All public routes; must match PUBLIC_ROUTES in src/lib/legacy-redirects.ts
// (cross-checked below against /sitemap.xml, which is generated from it).
const PAGES = [
  "/", "/about", "/bring-dashboard-to-your-community", "/citywide-dashboard", "/communities", "/community-calendar",
  "/community-voices", "/contact", "/dashboard-builder", "/data-hub", "/digital-signage",
  "/implementations", "/implementations/city-of-oberlin", "/implementations/great-lakes-science-center",
  "/implementations/midtown-cleveland", "/implementations/oberlin-college", "/implementations/oberlin-public-schools",
  "/lorawan", "/phone-app", "/pricing", "/privacy-policy", "/terms-of-service", "/products", "/research", "/resources",
  "/services", "/stories", "/story", "/studios", "/toolkit", "/web-embeddables",
];
// Genuine-404 paths: the old error page, an unknown page, missing assets.
const NOT_FOUND = ["/404.html", "/not-a-page", "/assets/definitely-missing-smoke.jpg", "/missing-smoke.js", "/assets/deck/definitely-missing-smoke.png"];
const REDIRECTS = JSON.parse(readFileSync(new URL("../deployment/legacy-redirects.json", import.meta.url), "utf8"));
const env = { ...process.env };
for (const key of ["DATABASE_URL", "POSTGRES_URL", "POSTGRES_URL_NON_POOLING", "ADMIN_HOST", "ADMIN_EMAILS", "BETTER_AUTH_SECRET"]) delete env[key];
env.NODE_ENV = "production";
env.PORT = PORT;
env.HOST = "127.0.0.1";

const fail = (msg) => {
  console.error(`smoke: FAIL ${msg}`);
  process.exitCode = 1;
};

if (!process.env.SMOKE_SKIP_BUILD) {
  const build = spawnSync("npm", ["run", "build"], { env, stdio: "inherit" });
  if (build.status !== 0) {
    fail("build failed");
    process.exit(1);
  }
}

// The editor lists only the wording its own code loads. The bundler once dropped src/lib/page-text/all.ts from the built
// server (imported only for its effect, see "sideEffects" in package.json), so about 670 texts could not be clicked on the
// live editor while everything worked in dev. Follow the content service's imports and look for every file of wording.
{
  const dir = ".output/server/_ssr";
  const service = readdirSync(dir).filter((f) => f.endsWith(".mjs")).map((f) => join(dir, f)).find((f) => readFileSync(f, "utf8").includes("[cms] could not purge the page cache"));
  if (!service) fail("the content service is not in the build");
  else {
    const seen = new Set();
    let code = "";
    for (const queue = [service]; queue.length; ) {
      const file = queue.pop();
      if (seen.has(file)) continue;
      seen.add(file);
      const text = readFileSync(file, "utf8");
      code += text;
      for (const m of text.matchAll(/^(?:import|export)\s*(?:[^"'()]*?\bfrom\s*)?["'](\.[^"']+\.mjs)["']/gm)) queue.push(join(dirname(file), m[1]));
    }
    for (const file of readdirSync("src/lib/page-text").map((f) => join("src/lib/page-text", f))) {
      const name = /= registerText\("([^"]+)"/.exec(readFileSync(file, "utf8"))?.[1];
      if (name && !code.includes(`registerText("${name}"`)) fail(`the editor cannot list the wording in ${file}`);
    }
    if (!/name: "bringGuide",/.test(code)) fail("the editor cannot list the wording in src/lib/bring-guide.ts");
  }
}

const server = spawn("node", [".output/server/index.mjs"], { env, stdio: ["ignore", "pipe", "pipe"] });
let output = "";
let exited = null;
for (const stream of [server.stdout, server.stderr]) stream.on("data", (d) => (output += d));
server.on("exit", (code) => (exited = code ?? "signal"));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const req = async (path, headers) => {
  try {
    return await fetch(`http://127.0.0.1:${PORT}${path}`, { redirect: "manual", headers });
  } catch {
    return null;
  }
};
/** A page without the moment it was drawn, which the router writes into it. */
const samePage = (html) => html?.replace(/\bu:\d{13}\b/g, "u:0");
const status = async (path) => (await req(path))?.status ?? 0;

try {
  for (let i = 0; i < 60 && exited === null && (await status("/healthz")) === 0; i += 1) await sleep(500);

  const noStore = (res) => /no-store/.test(res?.headers.get("cache-control") ?? "");

  const health = await req("/healthz");
  if (!health || health.status !== 200 || (await health.text()) !== "ok\n") fail("/healthz is not 200 'ok\\n'");
  else if (!noStore(health)) fail("/healthz is not no-store");

  for (const path of PAGES) {
    const res = await req(path);
    if (!res || res.status !== 200) fail(`${path} returned ${res?.status ?? 0}`);
    else {
      // The CDN keeps public pages for a minute and never hands out an expired one (see PAGE_CACHE in gate.server.ts).
      const rule = res.headers.get("cache-control") ?? "";
      if (!/\bs-maxage=60\b/.test(rule) || /stale-/.test(rule) || res.headers.get("vercel-cache-tag") !== "cms") fail(`${path} has the wrong page cache headers (cache-control: ${rule})`);
      // One stored page goes to everyone, so it must not depend on who asks or leave a cookie.
      const visitor = await req(path, { cookie: "cms.session_token=smoke; __Secure-cms.session_token=smoke; visitor=smoke", "accept-language": "fr", "user-agent": "smoke-visitor", "x-forwarded-for": "203.0.113.9", "x-forwarded-host": "admin.localhost" });
      if (res.headers.has("set-cookie") || visitor?.headers.has("set-cookie")) fail(`${path} sets a cookie on a page the CDN keeps`);
      if (samePage(await res.text()) !== samePage(await visitor?.text())) fail(`${path} is not the same page for every visitor`);
    }
  }

  // Words in the address are drawn into the page (a link can start the message), so it is never kept.
  const started = await req("/contact?message=smoke-visitor-words");
  if (!(await started?.text())?.includes("smoke-visitor-words")) fail("/contact no longer starts the message from its address; this check needs another page");
  if (!noStore(started)) fail(`/contact with a message may be cached (cache-control: ${started?.headers.get("cache-control")})`);

  for (const path of ["/contact-us?message=smoke-visitor-words", "/contact.html?message=smoke-visitor-words", "/contact/?message=smoke-visitor-words"]) {
    const res = await req(path);
    if (!res?.headers.get("location")?.includes("smoke-visitor-words")) fail(`${path} does not carry its message on`);
    if (!noStore(res)) fail(`${path} may be cached (cache-control: ${res?.headers.get("cache-control")})`);
  }

  // The privacy policy Google reviews: its own "Last updated" date (the terms keep theirs) and the
  // disconnect and retention wording that matches how Data Hub works since the December 2026 change.
  const privacy = await (await req("/privacy-policy"))?.text();
  const terms = await (await req("/terms-of-service"))?.text();
  for (const phrase of ["December 2, 2026", "Disconnect", "revokes our access at Google", "Disabling a data source only pauses imports", "including after the data source is disconnected or deleted"]) {
    if (!privacy?.includes(phrase)) fail(`/privacy-policy is missing "${phrase}"`);
  }
  for (const phrase of ["Change Account", "remains enabled in Data Hub"]) {
    if (privacy?.includes(phrase)) fail(`/privacy-policy still says "${phrase}"`);
  }
  if (terms?.includes("December 2, 2026")) fail("/terms-of-service took the privacy policy's Last updated date");

  // Sitemap lists exactly the public routes (ties PAGES to PUBLIC_ROUTES).
  const sitemap = await req("/sitemap.xml");
  if (!sitemap || sitemap.status !== 200) fail(`/sitemap.xml returned ${sitemap?.status ?? 0}`);
  else {
    const locs = [...(await sitemap.text()).matchAll(/<loc>https:\/\/www\.communityhub\.cloud([^<]*)<\/loc>/g)].map((m) => m[1] || "/");
    if (JSON.stringify([...locs].sort()) !== JSON.stringify([...PAGES].sort())) {
      fail(`/sitemap.xml routes ${JSON.stringify(locs.sort())} != smoke PAGES`);
    }
  }

  if ("/404.html" in REDIRECTS) fail("/404.html must not be a legacy redirect");
  for (const [source, target] of Object.entries(REDIRECTS)) {
    const res = await req(`${source}?utm=smoke`);
    if (!res || res.status !== 301) { fail(`${source} returned ${res?.status ?? 0}, expected 301`); continue; }
    const loc = new URL(res.headers.get("location"), `http://127.0.0.1:${PORT}`);
    if (loc.pathname !== target.split("#")[0]) fail(`${source} -> ${loc.pathname}, expected ${target}`);
    if (loc.search !== "?utm=smoke") fail(`${source} lost its query string (${loc.search})`);
  }

  // True 404s: never a redirect, never a 200 page swallowing a missing
  // asset, and never cached.
  for (const path of NOT_FOUND) {
    const res = await req(path);
    if (!res || res.status !== 404) { fail(`${path} returned ${res?.status ?? 0}, expected 404`); continue; }
    if (res.headers.get("location")) fail(`${path} redirects to ${res.headers.get("location")}, expected a 404 body`);
    if (!noStore(res)) fail(`${path} 404 is not no-store (cache-control: ${res.headers.get("cache-control")})`);
    await res.arrayBuffer();
  }

  // The CMS editor stays off on the public host in production (no
  // ADMIN_HOST), and private/admin answers are never cached.
  for (const path of ["/admin", "/api/cms/overview"]) {
    const res = await req(path);
    if (!res || res.status !== 404) { fail(`${path} is not 404 on the public host`); continue; }
    if (!noStore(res)) fail(`${path} is not no-store (cache-control: ${res.headers.get("cache-control")})`);
    await res.arrayBuffer();
  }

  // On the editor host nothing may be stored by any cache, the site's own pages included. A second server, with an editor
  // host set; the cookie only has to be there for a page to be drawn (see gate.server.ts), so no sign-in is needed.
  {
    const port = String(Number(PORT) + 1);
    const host = `admin.localhost:${port}`;
    const editor = spawn("node", [".output/server/index.mjs"], { env: { ...env, PORT: port, ADMIN_HOST: host, ADMIN_EMAILS: "editor@example.test", BETTER_AUTH_SECRET: "smoke-secret-smoke-secret-smoke-secret-0" }, stdio: "ignore" });
    const get = (path, headers) =>
      new Promise((resolve) => {
        const r = httpRequest({ host: "127.0.0.1", port, path, headers }, (res) => res.resume().on("end", () => resolve(res)));
        r.on("error", () => resolve(null)).end();
      });
    const cookie = "cms.session_token=smoke";
    try {
      for (let i = 0; i < 60 && !(await get("/healthz", { host })); i += 1) await sleep(250);
      const checks = [
        ...PAGES.map((path) => [path, { host, cookie }, 200]),
        ["/contact?message=smoke", { host, cookie }, 200], ["/pricing", { host: host.toUpperCase(), cookie }, 200],
        ["/not-a-page", { host, cookie }, 404], ["/pricing", { host }, 404], ["/", { host }, 302], ["/sitemap.xml", { host, cookie }, 200],
        ["/home", { host }, 301], ["/pricing.html", { host, cookie }, 301], ["/healthz", { host }, 200],
        ["/admin", { host }, 200], ["/admin/", { host }, null], ["/ADMIN", { host }, null], ["/%61dmin", { host }, null], ["/admin/nothing", { host }, null],
        ["/api/cms/overview", { host }, 401], ["/api/cms/session", { host }, null], ["/api/cms/nothing", { host }, null], ["/api/cms-auth/get-session", { host }, null],
      ];
      for (const [path, headers, expected] of checks) {
        const res = await get(path, headers);
        if (!res || (expected && res.statusCode !== expected)) fail(`editor host: ${path} returned ${res?.statusCode ?? 0}, expected ${expected}`);
        // With no database here sign-in fails with a bare 500, which Vercel never keeps.
        else if (res.statusCode < 500 && res.headers["cache-control"] !== "no-store") fail(`editor host: ${path} may be cached (cache-control: ${res.headers["cache-control"]})`);
      }
    } finally {
      editor.kill("SIGTERM");
    }
  }

  await sleep(3000); // a crash from an unhandled rejection lands a moment after the first requests
  if (exited !== null) fail(`server exited (${exited})`);
  if (/unhandled|ENOENT/i.test(output)) fail("server log mentions an unhandled error or ENOENT");
  for (const path of PAGES) if ((await status(path)) !== 200) fail(`${path} not 200 after the wait`);
} finally {
  server.kill("SIGTERM");
}
if (process.exitCode) console.error(output.split("\n").slice(-25).join("\n"));
else console.log(`smoke: ok (healthz no-store, ${PAGES.length} public routes + sitemap, ${Object.keys(REDIRECTS).length} legacy redirects, ${NOT_FOUND.length} true 404s no-store, editor off no-store; no DATABASE_URL; third-party embeds not certified)`);

import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { adminEmails, isAdminEmail, adminOrigin, useSecureCookies, codeOutbox, authSecret, isAdminHost } from "./env.ts";
import { isOwnBlobUrl, checkValue } from "./validate.ts";
import { readBodyLimited } from "./body.ts";
import { cachePublicPage, gate, hardenEditorResponse, hasEditorCookie, neverStore, PAGE_CACHE, takePendingHeaders } from "./gate.server.ts";

const KEYS = ["ADMIN_EMAILS", "ADMIN_HOST", "NODE_ENV", "CMS_OTP_OUTBOX", "BETTER_AUTH_SECRET", "BLOB_READ_WRITE_TOKEN"] as const;
const saved = Object.fromEntries(KEYS.map((k) => [k, process.env[k]]));
const set = (env: Partial<Record<(typeof KEYS)[number], string>>) => {
  for (const k of KEYS) delete process.env[k];
  Object.assign(process.env, env);
};
afterEach(() => {
  for (const k of KEYS) saved[k] === undefined ? delete process.env[k] : (process.env[k] = saved[k]);
});
const req = (host: string, path: string) => new Request(`http://${host}${path}`, { headers: { host } });

describe("allowlist", () => {
  it("reads a comma, space or semicolon list, ignoring case and blanks", () => {
    set({ ADMIN_EMAILS: " A@x.org, b@x.org ;C@x.org  " });
    assert.deepEqual(adminEmails(), ["a@x.org", "b@x.org", "c@x.org"]);
  });
  it("accepts listed emails in any case and nothing else", () => {
    set({ ADMIN_EMAILS: "maddie@x.org" });
    assert.equal(isAdminEmail("Maddie@X.org"), true);
    assert.equal(isAdminEmail("stranger@x.org"), false);
    assert.equal(isAdminEmail("maddie@x.org.evil.com"), false);
    assert.equal(isAdminEmail(""), false);
    assert.equal(isAdminEmail(undefined), false);
    assert.equal(isAdminEmail(["maddie@x.org"]), false);
  });
  it("an empty list lets nobody in", () => {
    set({});
    assert.equal(isAdminEmail("anyone@x.org"), false);
  });
});

describe("host routing", () => {
  it("editor host: / goes to /admin, public pages are 404, editor and assets pass", () => {
    set({ ADMIN_HOST: "admin.example.org", NODE_ENV: "production" });
    assert.equal(gate(req("admin.example.org", "/"))?.status, 302);
    assert.equal(gate(req("admin.example.org", "/pricing"))?.status, 404);
    assert.equal(gate(req("admin.example.org", "/admin")), null);
    assert.equal(gate(req("admin.example.org", "/api/cms/overview")), null);
    assert.equal(gate(req("admin.example.org", "/api/cms-auth/sign-in/email")), null);
    assert.equal(gate(req("admin.example.org", "/assets/app.js")), null);
    assert.equal(gate(req("admin.example.org", "/cms-media/x.png")), null);
  });
  it("public host: no editor, no editor API, site untouched", () => {
    set({ ADMIN_HOST: "admin.example.org", NODE_ENV: "production" });
    for (const p of ["/admin", "/admin/x", "/api/cms/save", "/api/cms-auth/sign-up/email"]) {
      assert.equal(gate(req("www.example.org", p))?.status, 404, p);
    }
    assert.equal(gate(req("www.example.org", "/pricing")), null);
    assert.equal(gate(req("www.example.org", "/administrators")), null);
  });
  it("host matching is exact, not a prefix or suffix", () => {
    set({ ADMIN_HOST: "admin.example.org", NODE_ENV: "production" });
    assert.equal(gate(req("admin.example.org.evil.com", "/admin"))?.status, 404);
    assert.equal(gate(req("evil-admin.example.org", "/admin"))?.status, 404);
  });
  it("no ADMIN_HOST: production has no editor, development serves it", () => {
    set({ NODE_ENV: "production" });
    assert.equal(gate(req("www.example.org", "/admin"))?.status, 404);
    set({ NODE_ENV: "development" });
    assert.equal(gate(req("localhost:8080", "/admin")), null);
  });
  it("path case and percent-encoding cannot get round the gate", () => {
    set({ ADMIN_HOST: "admin.example.org", NODE_ENV: "production" });
    for (const p of ["/Admin", "/ADMIN/x", "/%61dmin", "/%2561dmin", "/admin%2F", "//admin", "/x/../admin", "/%5cadmin", "/Api/Cms/save", "/api/cms%2dauth/sign-in/email", "/%e0%a4%a"]) {
      assert.equal(gate(req("www.example.org", p))?.status, 404, p);
    }
    assert.equal(gate(req("admin.example.org", "/Admin")), null);
    assert.equal(gate(req("admin.example.org", "/%61dmin")), null);
    assert.equal(gate(req("www.example.org", "/administrators")), null);
  });
  it("outside development or test the editor is off and the secret is required", () => {
    set({});
    assert.equal(isAdminHost(req("localhost:8080", "/admin")), false);
    assert.throws(() => authSecret());
    set({ NODE_ENV: "staging" });
    assert.equal(isAdminHost(req("localhost:8080", "/admin")), false);
    assert.throws(() => authSecret());
    for (const env of ["development", "test"]) {
      set({ NODE_ENV: env });
      assert.equal(isAdminHost(req("localhost:8080", "/admin")), true);
      assert.ok(authSecret().length >= 32);
    }
  });
  it("sign-in codes go to a folder only in development and tests, never when live", () => {
    set({ CMS_OTP_OUTBOX: "/tmp/codes" });
    assert.equal(codeOutbox(), null); // NODE_ENV unset counts as live
    set({ CMS_OTP_OUTBOX: "/tmp/codes", NODE_ENV: "production" });
    assert.equal(codeOutbox(), null);
    for (const env of ["development", "test"]) {
      set({ CMS_OTP_OUTBOX: "/tmp/codes", NODE_ENV: env });
      assert.equal(codeOutbox(), "/tmp/codes");
      set({ NODE_ENV: env });
      assert.equal(codeOutbox(), null);
    }
  });
  it("a signed-in editor's browser may open the site's pages on the editor host; nobody else", () => {
    set({ ADMIN_HOST: "admin.example.org", NODE_ENV: "production" });
    const withCookie = (path: string, cookie: string) => new Request(`http://admin.example.org${path}`, { headers: { host: "admin.example.org", cookie } });
    // No cookie: the home goes to sign-in and every other page is not found, as before.
    assert.equal(gate(req("admin.example.org", "/"))?.status, 302);
    assert.equal(gate(req("admin.example.org", "/pricing"))?.status, 404);
    // The editor's session cookie (either spelling) lets the site's own pages through.
    for (const cookie of ["__Secure-cms.session_token=abc.def", "theme=dark; cms.session_token=abc.def"]) {
      assert.equal(hasEditorCookie(withCookie("/pricing", cookie)), true);
      assert.equal(gate(withCookie("/pricing", cookie)), null);
      assert.equal(gate(withCookie("/", cookie)), null);
    }
    // Some other cookie, or an empty one, does not.
    for (const cookie of ["session_token=abc", "cms.session_token=", "xcms.session_token=abc"]) {
      assert.equal(hasEditorCookie(withCookie("/pricing", cookie)), false, cookie);
      assert.equal(gate(withCookie("/pricing", cookie))?.status, 404, cookie);
    }
    // The public host is unchanged by the cookie: no editor there.
    const pub = new Request("http://www.example.org/admin", { headers: { host: "www.example.org", cookie: "cms.session_token=abc.def" } });
    assert.equal(gate(pub)?.status, 404);
  });
  it("nothing on the editor host is cacheable; the site's pages there may show frames, the editor itself may not", () => {
    set({ ADMIN_HOST: "admin.example.org", NODE_ENV: "production" });
    const page = hardenEditorResponse(req("admin.example.org", "/pricing"), new Response("x", { headers: { "cache-control": "public, max-age=0, s-maxage=60" } }));
    assert.equal(page.headers.get("cache-control"), "no-store");
    // The CDN is told directly as well: on Vercel the site-wide page rule replaces Cache-Control at the edge.
    assert.equal(page.headers.get("vercel-cdn-cache-control"), "no-store");
    assert.equal(page.headers.get("cdn-cache-control"), "no-store");
    assert.match(page.headers.get("content-security-policy") ?? "", /frame-src https:/);
    assert.match(page.headers.get("content-security-policy") ?? "", /frame-ancestors 'none'/);
    assert.match(page.headers.get("content-security-policy") ?? "", /script-src 'self' 'unsafe-inline'(;|$)/);
    assert.equal(page.headers.get("x-robots-tag"), "noindex, nofollow");
    const editor = hardenEditorResponse(req("admin.example.org", "/admin"), new Response("x"));
    assert.equal(editor.headers.get("cache-control"), "no-store");
    assert.doesNotMatch(editor.headers.get("content-security-policy") ?? "", /frame-src/);
    // The public host's pages are left exactly as they are.
    const pub = hardenEditorResponse(req("www.example.org", "/pricing"), new Response("x", { headers: { "cache-control": "public, max-age=0, s-maxage=60" } }));
    assert.equal(pub.headers.get("cache-control"), "public, max-age=0, s-maxage=60");
    assert.equal(pub.headers.get("vercel-cdn-cache-control"), null);
    assert.equal(pub.headers.get("content-security-policy"), null);
  });
  it("the CDN may keep a public page, and nothing that belongs to the editor, failed or has its own rule", () => {
    set({ ADMIN_HOST: "admin.example.org", NODE_ENV: "production" });
    const cached = (host: string, status = 200, headers: Record<string, string> = {}, path = "/pricing") => {
      const response = new Response("x", { status, headers: { "content-type": "text/html; charset=utf-8", ...headers } });
      cachePublicPage(req(host, path), response);
      return [response.headers.get("cache-control"), response.headers.get("vercel-cache-tag")];
    };
    assert.deepEqual(cached("www.example.org"), [PAGE_CACHE, "cms"]);
    assert.deepEqual(cached("admin.example.org"), [null, null]);
    assert.deepEqual(cached("www.example.org", 404), [null, null]);
    assert.deepEqual(cached("www.example.org", 200, { "content-type": "application/json" }), [null, null]);
    assert.deepEqual(cached("www.example.org", 200, { "cache-control": "no-store" }), ["no-store", null]);
    // A visitor's own words in the address are drawn into the page, and a cookie belongs to one visitor.
    assert.deepEqual(cached("www.example.org", 200, {}, "/contact?message=my+own+words"), ["private, no-store", null]);
    assert.deepEqual(cached("www.example.org", 200, { "set-cookie": "a=b" }), ["private, no-store", null]);
  });
  it("what belongs to one visitor is stored nowhere, whatever public rule it came with", () => {
    set({ ADMIN_HOST: "admin.example.org", NODE_ENV: "production" });
    const NAMES = ["cache-control", "cdn-cache-control", "vercel-cdn-cache-control", "vercel-cache-tag"];
    const rules = (path: string, headers: Record<string, string>, status = 200) => {
      const response = new Response(null, { status, headers: { "content-type": "text/html; charset=utf-8", ...headers } });
      cachePublicPage(req("www.example.org", path), response);
      return NAMES.map((name) => response.headers.get(name));
    };
    const open = { "cache-control": "public, s-maxage=600", "cdn-cache-control": "public, max-age=600", "vercel-cdn-cache-control": "max-age=600", "vercel-cache-tag": "cms" };
    const words = "/contact?message=my+own+words";
    for (const [path, extra] of [[words, {}], ["/pricing", { "set-cookie": "a=b" }]] as [string, Record<string, string>][]) {
      assert.deepEqual(rules(path, { ...extra, "cache-control": open["cache-control"] }), ["private, no-store", null, null, null]);
      assert.deepEqual(rules(path, { ...extra, "cdn-cache-control": open["cdn-cache-control"] }), ["private, no-store", "no-store", null, null]);
      assert.deepEqual(rules(path, { ...extra, "vercel-cdn-cache-control": open["vercel-cdn-cache-control"] }), ["private, no-store", null, "no-store", null]);
      assert.deepEqual(rules(path, { ...extra, ...open }), ["private, no-store", "no-store", "no-store", null]);
      // A rule that is already strict stays word for word, and does not shield an open one beside it.
      assert.deepEqual(rules(path, { ...extra, "cache-control": "no-store, max-age=0" }), ["no-store, max-age=0", null, null, null]);
      assert.deepEqual(rules(path, { ...extra, ...open, "cache-control": "no-store" }), ["no-store", "no-store", "no-store", null]);
      // "private" or "no-cache" alone still lets something keep a copy.
      assert.deepEqual(rules(path, { ...extra, "cache-control": "private, max-age=60" }), ["private, no-store", null, null, null]);
    }
    // A cookie counts on any kind of response, and a redirect can carry the words on.
    assert.deepEqual(rules("/data.json", { ...open, "content-type": "application/json", "set-cookie": "a=b" }), ["private, no-store", "no-store", "no-store", null]);
    assert.deepEqual(rules(words, { "cache-control": "public, max-age=3600", location: words }, 301), ["private, no-store", null, null, null]);
    // Without either, a response keeps its own rule, also when only the CDN has one.
    assert.deepEqual(rules("/pricing", open), Object.values(open));
    assert.deepEqual(rules("/pricing", { "vercel-cdn-cache-control": "no-store" }), [null, null, "no-store", null]);
    assert.deepEqual(rules("/home", { "cache-control": "public, max-age=3600", location: "/" }, 301), ["public, max-age=3600", null, null, null]);
    // Errors go through neverStore too (src/start.ts).
    const failed = new Response(null, { status: 500, headers: open });
    neverStore(failed);
    assert.deepEqual(NAMES.map((name) => failed.headers.get(name)), ["private, no-store", "no-store", "no-store", null]);
  });
  it("a cookie or rule set through the framework is seen before the page rule is chosen", () => {
    set({ ADMIN_HOST: "admin.example.org", NODE_ENV: "production" });
    const draw = (host: string, pending: Headers) => {
      const response = new Response("x", { headers: { "content-type": "text/html", "set-cookie": "first=1" } });
      takePendingHeaders(response, pending);
      hardenEditorResponse(req(host, "/pricing"), response);
      cachePublicPage(req(host, "/pricing"), response);
      assert.deepEqual([...pending], []); // or the framework would add them again, over ours
      return response.headers;
    };
    const pending = () => new Headers([["set-cookie", "a=1"], ["set-cookie", "b=2"], ["cache-control", "public, s-maxage=600"], ["vercel-cdn-cache-control", "max-age=600"]]);
    const page = draw("www.example.org", pending());
    assert.deepEqual(page.getSetCookie(), ["first=1", "a=1", "b=2"]);
    assert.equal(page.get("cache-control"), "private, no-store");
    assert.equal(page.get("vercel-cdn-cache-control"), "no-store");
    const editor = draw("admin.example.org", pending());
    for (const name of ["cache-control", "cdn-cache-control", "vercel-cdn-cache-control"]) assert.equal(editor.get(name), "no-store", name);
  });
  it("a saved edit is on the public site within a minute, though the editor's purge cannot reach its cache", () => {
    // How Vercel's CDN reads Cache-Control: fresh for s-maxage, then the old page once more while stale-while-revalidate lasts.
    const seconds = (name: string) => Number(new RegExp(`(?:^|[ ,])${name}=(\\d+)`).exec(PAGE_CACHE)?.[1] ?? 0);
    const stored = { at: 0, words: "old" };
    const visit = (now: number, live: string) => {
      const age = now - stored.at;
      const shown = age < seconds("s-maxage") + seconds("stale-while-revalidate") ? stored.words : live;
      if (age >= seconds("s-maxage")) Object.assign(stored, { at: now, words: live });
      return shown;
    };
    assert.equal(visit(30, "old"), "old");
    // Saved at 31 seconds, no purge. Nobody comes by until the minute is up, or for hours.
    assert.equal(visit(60, "new"), "new");
    Object.assign(stored, { at: 0, words: "old" });
    assert.equal(visit(6 * 3600, "new"), "new");
    assert.ok(seconds("s-maxage") > 0 && seconds("s-maxage") <= 60);
  });
  it("links cannot start //, /\\ or /\\evil", () => {
    for (const bad of ["/\\evil.com", "//evil.com", "/\\/evil.com"]) {
      assert.throws(() => checkValue("link", bad, "/"), bad);
    }
    assert.equal(checkValue("link", "/pricing", "/"), "/pricing");
  });
  it("only this store's Blob host is accepted for pictures", () => {
    set({ BLOB_READ_WRITE_TOKEN: "vercel_blob_rw_AbC123xyz_secretsecret" });
    assert.equal(isOwnBlobUrl("https://abc123xyz.public.blob.vercel-storage.com/a/b.png"), true);
    assert.equal(isOwnBlobUrl("https://other.public.blob.vercel-storage.com/a/b.png"), false);
    assert.equal(isOwnBlobUrl("https://abc123xyz.public.blob.vercel-storage.com.evil.com/b.png"), false);
    set({});
    assert.equal(isOwnBlobUrl("https://abc123xyz.public.blob.vercel-storage.com/a/b.png"), false);
  });
  it("uploads are cut off while streaming, with or without Content-Length", async () => {
    const chunk = new Uint8Array(1000);
    const stream = (n: number) =>
      new ReadableStream<Uint8Array>({
        start(c) {
          for (let i = 0; i < n; i++) c.enqueue(chunk);
          c.close();
        },
      });
    const mk = (n: number) => new Request("http://x/", { method: "POST", body: stream(n), duplex: "half" } as RequestInit);
    assert.equal((await readBodyLimited(mk(5), 5000, "big")).length, 5000);
    await assert.rejects(readBodyLimited(mk(6), 5000, "big"), { status: 413 });
  });
  it("editor responses are never cached, framed or indexed", () => {
    set({ ADMIN_HOST: "admin.example.org", NODE_ENV: "production" });
    const r = hardenEditorResponse(req("admin.example.org", "/admin"), new Response("x"));
    assert.equal(r.headers.get("cache-control"), "no-store");
    assert.equal(r.headers.get("x-frame-options"), "DENY");
    assert.match(r.headers.get("x-robots-tag") ?? "", /noindex/);
    assert.equal(r.headers.get("x-content-type-options"), "nosniff");
    assert.match(r.headers.get("content-security-policy") ?? "", /frame-ancestors 'none'/);
    const pub = hardenEditorResponse(req("www.example.org", "/pricing"), new Response("x"));
    assert.equal(pub.headers.get("x-frame-options"), null);
    assert.equal(pub.headers.get("content-security-policy"), null);
  });
  it("cookies are secure on https hosts only", () => {
    set({ ADMIN_HOST: "admin.example.org" });
    assert.equal(useSecureCookies(req("admin.example.org", "/admin")), true);
    set({ ADMIN_HOST: "admin.localhost:8080" });
    assert.equal(useSecureCookies(req("admin.localhost:8080", "/admin")), false);
    assert.equal(adminOrigin(req("admin.localhost:8080", "/admin")), "http://admin.localhost:8080");
  });
});

import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { checkRecaptcha, recaptchaKeys, recaptchaMinScore } from "./recaptcha.server.ts";
import { handleContact } from "./api.server.ts";
import { addDays, todayIn } from "./demo.ts";

const KEYS = ["RECAPTCHA_SITE_KEY", "RECAPTCHA_SECRET_KEY", "RECAPTCHA_MIN_SCORE"] as const;
const saved = Object.fromEntries(KEYS.map((k) => [k, process.env[k]]));
const realFetch = globalThis.fetch;
const realError = console.error;
const realWarn = console.warn;
const realInfo = console.info;
const set = (env: Partial<Record<(typeof KEYS)[number], string>>) => {
  for (const k of KEYS) delete process.env[k];
  Object.assign(process.env, env);
};
const ON = { RECAPTCHA_SITE_KEY: "site-key", RECAPTCHA_SECRET_KEY: "secret-key" };
afterEach(() => {
  for (const k of KEYS) {
    if (saved[k] === undefined) delete process.env[k];
    else process.env[k] = saved[k];
  }
  globalThis.fetch = realFetch;
  console.error = realError;
  console.warn = realWarn;
  console.info = realInfo;
});
/** The checks log what they refuse or let through; keep the test output clean. */
const quiet = () => {
  console.error = () => {};
  console.warn = () => {};
  console.info = () => {};
};

/** Stands in for Google: remembers each request and answers with `answer` (or throws it, when it is an Error). */
function google(answer: unknown, status = 200) {
  const seen: { url: string; body: URLSearchParams }[] = [];
  globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
    seen.push({ url: String(url), body: new URLSearchParams(String(init?.body)) });
    if (answer instanceof Error) throw answer;
    return new Response(JSON.stringify(answer), { status });
  }) as typeof fetch;
  return seen;
}

describe("whether reCAPTCHA is on", () => {
  it("off without both keys", () => {
    set({});
    assert.equal(recaptchaKeys(), null);
    set({ RECAPTCHA_SITE_KEY: "site-key" });
    assert.equal(recaptchaKeys(), null);
    set({ RECAPTCHA_SECRET_KEY: "secret-key" });
    assert.equal(recaptchaKeys(), null);
  });

  it("on with both", () => {
    set(ON);
    assert.deepEqual(recaptchaKeys(), { siteKey: "site-key", secret: "secret-key" });
  });

  it("off: every message goes through and Google is never asked", async () => {
    set({});
    const seen = google({ success: false });
    assert.deepEqual(await checkRecaptcha(undefined, "contact"), { ok: true, skipped: "off" });
    assert.equal(seen.length, 0);
  });

  it("the minimum score is 0.5 unless RECAPTCHA_MIN_SCORE is a number from 0 to 1", () => {
    set({});
    assert.equal(recaptchaMinScore(), 0.5);
    set({ RECAPTCHA_MIN_SCORE: "0.3" });
    assert.equal(recaptchaMinScore(), 0.3);
    for (const bad of ["", "high", "2", "-1"]) {
      set({ RECAPTCHA_MIN_SCORE: bad });
      assert.equal(recaptchaMinScore(), 0.5, bad);
    }
  });
});

describe("checking a token", () => {
  it("a person: sends the secret and token to Google and lets the message through", async () => {
    set(ON);
    const seen = google({ success: true, score: 0.9, action: "contact" });
    assert.deepEqual(await checkRecaptcha("tok", "contact"), { ok: true });
    assert.equal(seen.length, 1);
    assert.equal(seen[0].url, "https://www.google.com/recaptcha/api/siteverify");
    assert.equal(seen[0].body.get("secret"), "secret-key");
    assert.equal(seen[0].body.get("response"), "tok");
    assert.equal(seen[0].body.has("remoteip"), false, "the visitor's address is not sent to Google");
  });

  it("no token, or an absurd one: refused without asking Google", async () => {
    set(ON);
    const seen = google({ success: true, score: 0.9, action: "contact" });
    for (const token of [undefined, "", "   ", 42, "x".repeat(4001)]) {
      const verdict = await checkRecaptcha(token, "contact");
      assert.equal(verdict.ok, false, String(token).slice(0, 10));
    }
    assert.equal(seen.length, 0);
  });

  it("a low score is refused; RECAPTCHA_MIN_SCORE moves the line", async () => {
    set(ON);
    google({ success: true, score: 0.3, action: "contact" });
    assert.equal((await checkRecaptcha("tok", "contact")).ok, false);
    set({ ...ON, RECAPTCHA_MIN_SCORE: "0.2" });
    assert.equal((await checkRecaptcha("tok", "contact")).ok, true);
  });

  it("a token made for the other form is refused", async () => {
    set(ON);
    google({ success: true, score: 0.9, action: "demo" });
    const verdict = await checkRecaptcha("tok", "contact");
    assert.equal(verdict.ok, false);
  });

  it("an invalid, expired or reused token is refused", async () => {
    set(ON);
    for (const code of ["invalid-input-response", "timeout-or-duplicate"]) {
      google({ success: false, "error-codes": [code] });
      const verdict = await checkRecaptcha("tok", "contact");
      assert.equal(verdict.ok, false, code);
      assert.match((verdict as { reason: string }).reason, new RegExp(code));
    }
  });

  it("a malformed token Google calls a bad request is refused, not let through", async () => {
    set(ON);
    google({ success: false, "error-codes": ["bad-request"] });
    assert.equal((await checkRecaptcha("tok", "contact")).ok, false);
  });

  it("an answer without a score is refused", async () => {
    set(ON);
    google({ success: true, action: "contact" });
    assert.equal((await checkRecaptcha("tok", "contact")).ok, false);
  });
});

describe("faults on our side never stop a real visitor", () => {
  it("Google cannot be reached: let through", async () => {
    set(ON);
    quiet();
    google(new Error("network down"));
    assert.deepEqual(await checkRecaptcha("tok", "contact"), { ok: true, skipped: "unchecked" });
  });

  it("Google answers with an error status or something unreadable: let through", async () => {
    set(ON);
    quiet();
    google({}, 500);
    assert.deepEqual(await checkRecaptcha("tok", "contact"), { ok: true, skipped: "unchecked" });
    globalThis.fetch = (async () => new Response("<html>", { status: 200 })) as typeof fetch;
    assert.deepEqual(await checkRecaptcha("tok", "contact"), { ok: true, skipped: "unchecked" });
  });

  it("Google rejects our secret key: let through", async () => {
    set(ON);
    quiet();
    google({ success: false, "error-codes": ["invalid-input-secret"] });
    assert.deepEqual(await checkRecaptcha("tok", "contact"), { ok: true, skipped: "unchecked" });
  });
});

describe("POST /api/contact with reCAPTCHA on", () => {
  const message = { kind: "message", name: "Ada", email: "ada@example.org", message: "Hello" };
  const post = (body: unknown, address = "198.51.100.1") =>
    handleContact(
      new Request("https://www.communityhub.cloud/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json", "sec-fetch-site": "same-origin", "x-forwarded-for": address },
        body: JSON.stringify(body),
      }),
    );

  it("one address gets at most 20 reCAPTCHA checks in 10 minutes, then 429", async () => {
    set(ON);
    quiet();
    const seen = google({ success: false, "error-codes": ["invalid-input-response"] });
    for (let i = 0; i < 20; i++) assert.equal((await post({ ...message, recaptcha: "tok" }, "203.0.113.9")).status, 403, `try ${i + 1}`);
    assert.equal((await post({ ...message, recaptcha: "tok" }, "203.0.113.9")).status, 429);
    assert.equal(seen.length, 20, "the 21st was not sent to Google");
    assert.equal((await post({ ...message, recaptcha: "tok" }, "203.0.113.10")).status, 403, "another address is not affected");
  });

  it("a message without a token is refused with 403, so the form offers the visitor's own email", async () => {
    set(ON);
    quiet();
    const seen = google({ success: true, score: 0.9, action: "contact" });
    const res = await post(message);
    assert.equal(res.status, 403);
    assert.equal(((await res.json()) as { ok: boolean }).ok, false);
    assert.equal(seen.length, 0);
  });

  it("a demo request with a token made for the message form is refused", async () => {
    set(ON);
    quiet();
    const seen = google({ success: true, score: 0.9, action: "contact" });
    const demo = { kind: "demo", name: "Ada", email: "ada@example.org", date: addDays(todayIn("UTC"), 7), window: "morning", timeZone: "UTC", meeting: "video" };
    const res = await post({ ...demo, recaptcha: "tok" });
    assert.equal(res.status, 403);
    assert.equal(seen.length, 1, "the fields passed, so Google was asked");
  });

  it("field problems are still shown under the fields, before reCAPTCHA is asked", async () => {
    set(ON);
    const seen = google({ success: true, score: 0.9, action: "contact" });
    const res = await post({ kind: "message", name: "", email: "nope", message: "" });
    assert.equal(res.status, 400);
    assert.ok(((await res.json()) as { fields?: object }).fields);
    assert.equal(seen.length, 0);
  });

  it("the hidden field still drops automated senders quietly, without asking Google", async () => {
    set(ON);
    quiet();
    const seen = google({ success: false });
    const res = await post({ ...message, website: "spam.example" });
    assert.equal(res.status, 200);
    assert.equal(seen.length, 0);
  });
});

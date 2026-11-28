/**
 * Google reCAPTCHA v3 for the contact forms: POST /api/contact asks Google how likely it is that a person, not a
 * script, filled in the form. Server only.
 *
 * It is on only when both keys are set (RECAPTCHA_SITE_KEY and RECAPTCHA_SECRET_KEY, a "Score based (v3)" key from
 * https://www.google.com/recaptcha/admin). With either one missing the forms work as before: the hidden field and the
 * rate limits in api.server.ts still apply. RECAPTCHA_MIN_SCORE (0 to 1, default 0.5) is the lowest score let through.
 *
 * A message is refused only when Google answers that the token is missing, invalid, expired, made for the other form,
 * or scored below the minimum. When this server cannot reach Google, or Google rejects our own secret key, the message
 * goes through and the problem is logged: a fault on our side never stops a real visitor.
 *
 * A wrong site key is the one mistake that does stop visitors: the browser then gets no token, so every message is
 * refused and the form offers the email address. After setting or changing the keys, send one real message.
 * The check also relies on "Verify the origin of reCAPTCHA solutions" staying on in Google's settings for the key
 * (the default), which makes Google refuse tokens made on other sites.
 */
import type { RecaptchaAction } from "./recaptcha.ts";

const VERIFY_URL = "https://www.google.com/recaptcha/api/siteverify";
const DEFAULT_MIN_SCORE = 0.5;
const VERIFY_TIMEOUT_MS = 5000;
/** Real tokens are a few hundred to about two thousand characters. */
const MAX_TOKEN_LENGTH = 4000;
/**
 * Google's error codes that can only mean our own secret is wrong, never the visitor's token. ("bad-request" is not
 * one of them: a sender controls the token, so a malformed one must be refused, not let through.)
 */
const OUR_FAULT = new Set(["missing-input-secret", "invalid-input-secret"]);

/** Both keys, or null when reCAPTCHA is off. */
export function recaptchaKeys(): { siteKey: string; secret: string } | null {
  const siteKey = process.env.RECAPTCHA_SITE_KEY?.trim();
  const secret = process.env.RECAPTCHA_SECRET_KEY?.trim();
  return siteKey && secret ? { siteKey, secret } : null;
}

/** The lowest score let through: RECAPTCHA_MIN_SCORE when it is a number from 0 to 1, otherwise 0.5. */
export function recaptchaMinScore(): number {
  const raw = process.env.RECAPTCHA_MIN_SCORE?.trim();
  const value = raw ? Number(raw) : Number.NaN;
  return Number.isFinite(value) && value >= 0 && value <= 1 ? value : DEFAULT_MIN_SCORE;
}

export type RecaptchaVerdict = { ok: true; skipped?: "off" | "unchecked" } | { ok: false; reason: string };

type SiteVerifyAnswer = { success?: unknown; score?: unknown; action?: unknown; "error-codes"?: unknown };

/** Asks Google about `token`, made in the browser for `action`. Never throws. */
export async function checkRecaptcha(token: unknown, action: RecaptchaAction): Promise<RecaptchaVerdict> {
  const keys = recaptchaKeys();
  if (!keys) return { ok: true, skipped: "off" };
  if (typeof token !== "string" || !token.trim()) return { ok: false, reason: "no token" };
  if (token.length > MAX_TOKEN_LENGTH) return { ok: false, reason: "token too long" };

  let answer: SiteVerifyAnswer;
  try {
    const res = await fetch(VERIFY_URL, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret: keys.secret, response: token.trim() }).toString(),
      signal: AbortSignal.timeout(VERIFY_TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`Google answered ${res.status}`);
    answer = (await res.json()) as SiteVerifyAnswer;
    if (!answer || typeof answer !== "object") throw new Error("Google's answer could not be read");
  } catch (err) {
    console.error("[contact] could not check reCAPTCHA, letting the message through:", err instanceof Error ? err.message : err);
    return { ok: true, skipped: "unchecked" };
  }

  const codes = Array.isArray(answer["error-codes"]) ? answer["error-codes"].map(String) : [];
  if (answer.success !== true) {
    if (codes.some((code) => OUR_FAULT.has(code))) {
      console.error(`[contact] Google rejected our reCAPTCHA secret key (${codes.join(", ")}), letting the message through. Check RECAPTCHA_SECRET_KEY.`);
      return { ok: true, skipped: "unchecked" };
    }
    return { ok: false, reason: codes.length ? codes.join(", ") : "not a valid token" };
  }
  if (answer.action !== action) return { ok: false, reason: `made for "${String(answer.action)}", not "${action}"` };
  const score = typeof answer.score === "number" ? answer.score : Number.NaN;
  if (!Number.isFinite(score)) return { ok: false, reason: "no score" };
  const min = recaptchaMinScore();
  if (score < min) return { ok: false, reason: `score ${score} is below ${min}` };
  return { ok: true };
}

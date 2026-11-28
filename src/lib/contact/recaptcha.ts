/**
 * The browser half of reCAPTCHA v3 on the contact forms (the server half is recaptcha.server.ts).
 *
 * Google's script is loaded only once a visitor starts using a form, so people who come to /contact for the email
 * address send Google nothing. Each press of Send asks for a fresh token (tokens last two minutes and work once).
 * When the script cannot load (a blocker, no network) the form is sent without a token; the server then refuses it
 * and the form offers the visitor's own email instead, as for any message the website could not send.
 */

/** The action each form's token is made for. The server checks that a token was made for the form it came with. */
export const RECAPTCHA_ACTIONS = { message: "contact", demo: "demo" } as const;
export type RecaptchaAction = (typeof RECAPTCHA_ACTIONS)[keyof typeof RECAPTCHA_ACTIONS];

type Grecaptcha = {
  ready: (callback: () => void) => void;
  execute: (siteKey: string, options: { action: string }) => Promise<string>;
};

const LOAD_TIMEOUT_MS = 8000;
const TOKEN_TIMEOUT_MS = 5000;
const SCRIPT_ID = "recaptcha-api";

let loading: Promise<Grecaptcha> | null = null;

function withTimeout<T>(promise: Promise<T>, ms: number, what: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error(`${what} timed out`)), ms);
    promise.then(
      (value) => {
        window.clearTimeout(timer);
        resolve(value);
      },
      (err: unknown) => {
        window.clearTimeout(timer);
        reject(err);
      },
    );
  });
}

/**
 * Loads Google's script once and waits until it is ready. A failed or stalled load can be tried again: the script
 * already running is reused, and a stalled tag is replaced rather than added to.
 */
export function loadRecaptcha(siteKey: string): Promise<Grecaptcha> {
  if (loading) return loading;
  const attempt = withTimeout(
    new Promise<Grecaptcha>((resolve, reject) => {
      const current = () => (window as { grecaptcha?: Grecaptcha }).grecaptcha;
      const ready = () => {
        const g = current();
        if (g?.ready) g.ready(() => resolve(g));
        else reject(new Error("reCAPTCHA did not start"));
      };
      if (current()?.ready) return ready();
      document.getElementById(SCRIPT_ID)?.remove();
      const script = document.createElement("script");
      script.id = SCRIPT_ID;
      script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(siteKey)}`;
      script.async = true;
      script.onload = ready;
      script.onerror = () => {
        script.remove();
        reject(new Error("reCAPTCHA could not be loaded"));
      };
      document.head.appendChild(script);
    }),
    LOAD_TIMEOUT_MS,
    "Loading reCAPTCHA",
  );
  loading = attempt;
  attempt.catch(() => {
    if (loading === attempt) loading = null;
  });
  return attempt;
}

/** A fresh token for `action`, or "" when reCAPTCHA cannot be reached. Never throws. */
export async function recaptchaToken(siteKey: string, action: RecaptchaAction): Promise<string> {
  try {
    const g = await loadRecaptcha(siteKey);
    return await withTimeout(g.execute(siteKey, { action }), TOKEN_TIMEOUT_MS, "reCAPTCHA");
  } catch (err) {
    console.warn("[contact] sending without a reCAPTCHA token:", err instanceof Error ? err.message : err);
    return "";
  }
}

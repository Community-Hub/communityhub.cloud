import { createServerFn } from "@tanstack/react-start";

/**
 * The reCAPTCHA site key, or "" when reCAPTCHA is off (either key unset). Asked once per page load by the root route,
 * at request time, so on the public site the page and POST /api/contact always agree on whether reCAPTCHA is on.
 *
 * On the editor's address it is always "": that host's Content Security Policy keeps outside scripts away from
 * signed-in editors, so the page does not load Google's script there. POST /api/contact still checks, so a form sent
 * from the editor's address is refused and offers the email address instead.
 */
export const getRecaptchaSiteKey = createServerFn({ method: "GET" }).handler(async (): Promise<string> => {
  try {
    const [{ recaptchaKeys }, { onDedicatedAdminHost }, { getRequest }] = await Promise.all([
      import("./recaptcha.server"),
      import("../cms/env"),
      import("@tanstack/react-start/server"),
    ]);
    if (onDedicatedAdminHost(getRequest())) return "";
    return recaptchaKeys()?.siteKey ?? "";
  } catch (err) {
    console.error("[contact] could not read the reCAPTCHA site key:", err instanceof Error ? err.message : err);
    return "";
  }
});

import { createMiddleware, createStart } from "@tanstack/react-start";

/** Sends the editor to its own host and keeps it off the public one. */
const hostRouting = createMiddleware({ type: "request" }).server(async ({ request, next }) => {
  // Deployment contract first: /healthz and legacy .html / WordPress 301s
  // answer before the CMS host gate or any rendering (no database touched).
  const { healthResponse, legacyRedirect } = await import("@/lib/legacy-redirects");
  const health = healthResponse(request);
  if (health) return health;
  const { cachePublicPage, gate, hardenEditorResponse, neverStore, takePendingHeaders } = await import("@/lib/cms/gate.server");
  const legacy = legacyRedirect(request);
  if (legacy) {
    hardenEditorResponse(request, legacy); // on the editor host these are not kept either
    cachePublicPage(request, legacy); // nor one that carries a visitor's words
    return legacy;
  }
  const early = gate(request);
  if (early) return early;
  const result = await next();
  const { getResponseHeaders } = await import("@tanstack/react-start/server");
  try {
    takePendingHeaders(result.response, getResponseHeaders() as Headers);
    hardenEditorResponse(request, result.response);
    cachePublicPage(request, result.response);
  } catch {
    // headers on this response are immutable; the editor routes set their own
  }
  // Errors (unknown paths, /404.html, missing assets) are never cached:
  // a shared cache must not store or reuse a 4xx/5xx page for this URL.
  if (result.response.status >= 400) {
    try {
      neverStore(result.response);
    } catch {
      // immutable headers; the gate's own 404s already send no-store
    }
  }
  return result;
});

export const startInstance = createStart(() => ({ requestMiddleware: [hostRouting] }));

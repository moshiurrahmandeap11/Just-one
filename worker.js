const SCRIPT_REWRITES = {
  "/linux": "/setup.sh",
  "/linux/": "/setup.sh",
  "/mac": "/mac-setup.sh",
  "/mac/": "/mac-setup.sh",
  "/windows": "/setup.ps1",
  "/windows/": "/setup.ps1",
};

const SCRIPT_PATHS = new Set([
  "/setup.sh",
  "/mac-setup.sh",
  "/setup.ps1",
]);

/**
 * Serve static site assets and rewrite /linux, /mac, /windows to setup scripts.
 */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const rewrittenPath = SCRIPT_REWRITES[url.pathname];
    const targetPath = rewrittenPath ?? url.pathname;

    const assetUrl = new URL(url.toString());
    assetUrl.pathname = targetPath;

    const assetResponse = await env.ASSETS.fetch(new Request(assetUrl, request));

    if (rewrittenPath || SCRIPT_PATHS.has(targetPath)) {
      const headers = new Headers(assetResponse.headers);
      headers.set("Content-Type", "text/plain; charset=utf-8");
      headers.set("Cache-Control", "public, max-age=0, must-revalidate");
      return new Response(assetResponse.body, {
        status: assetResponse.status,
        statusText: assetResponse.statusText,
        headers,
      });
    }

    return assetResponse;
  },
};

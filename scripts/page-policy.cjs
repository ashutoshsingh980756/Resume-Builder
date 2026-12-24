// Next 15 reads CSP from request headers. Generate it after the CDN boundary,
// before Next starts rendering, so the HTML and response share one nonce.
module.exports = async function pagePolicy() {
  const { default: appLoader } = await import("next/dist/build/webpack/loaders/next-app-loader/index.js");
  const source = await appLoader.default.call(this);
  if (!this.getOptions().name.endsWith("/page")) return source;
  const handler = "export async function handler(req, res, ctx) {";
  if (!source.includes(handler)) throw new Error("Review Next app-page handler before building with CSP.");
  return source.replace(handler, handler + `
    const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
    const policy = "script-src 'self' 'nonce-" + nonce + "' 'strict-dynamic'; script-src-attr 'none'";
    req.headers['content-security-policy'] = policy;
    res.setHeader('Content-Security-Policy-Report-Only', policy);
  `);
};

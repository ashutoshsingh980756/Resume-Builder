import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // A production build must never replace chunks used by the running dev server.
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",
  webpack(config, { dev, isServer, nextRuntime }) {
    if (!dev && isServer && nextRuntime === "nodejs") {
      config.resolveLoader.alias["next-app-loader"] = require.resolve("./scripts/page-policy.cjs");
    }
    return config;
  },
  // The floating Next badge covers the mobile editor’s Content tab.
  devIndicators: false,
  poweredByHeader: false,
  serverExternalPackages: ["playwright-core", "@sparticuz/chromium", "docx"],
  outputFileTracingIncludes: {
    "/api/export": ["./resume-export.css", "./node_modules/@sparticuz/chromium/bin/**"],
  },
  async headers() {
    return [{
      source: "/shared",
      headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
    }, {
      source: "/:path*",
      headers: [
        { key: "Content-Security-Policy", value: "base-uri 'self'; object-src 'none'; frame-ancestors 'self'" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ...(process.env.NODE_ENV === "production"
          ? [{ key: "Strict-Transport-Security", value: "max-age=31536000" }]
          : []),
      ],
    }];
  },
};

export default nextConfig;

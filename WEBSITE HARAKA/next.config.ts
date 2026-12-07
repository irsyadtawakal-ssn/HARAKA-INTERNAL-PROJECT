import type { NextConfig } from "next"

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
]

const nextConfig: NextConfig = {
  // Use Turbopack (stable in Next.js 16)
  // Enabled via --turbopack flag in dev script

  images: {
    formats: ["image/avif", "image/webp"],
    // Add production image domains here when known
    remotePatterns: [],
  },

  // Strict mode for catching potential issues early
  reactStrictMode: true,

  poweredByHeader: false,
  serverExternalPackages: ["@node-rs/argon2"],

  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }]
  },

  // React Compiler disabled for now (requires babel-plugin-react-compiler)
  // reactCompiler: true,
}

export default nextConfig

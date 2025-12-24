// next.config.js
const { URL } = require("url")

/**
 * Optional S3 support (if you configure it via env vars)
 * Example:
 *   NEXT_PUBLIC_S3_ENDPOINT=https://3fc2cb27-1c2f5953-7727-4c27-9e61-594de452a9e2.s3.timeweb.com
 */
const S3_ENDPOINT = process.env.NEXT_PUBLIC_S3_ENDPOINT
let S3_HOSTNAME = null
let S3_PATHNAME = null

if (S3_ENDPOINT) {
  try {
    const s3Url = new URL(S3_ENDPOINT)
    S3_HOSTNAME = s3Url.hostname
    // Allow any path under this S3 endpoint (you can tighten this later)
    S3_PATHNAME = "/**"
  } catch (e) {
    console.warn(
      "Invalid NEXT_PUBLIC_S3_ENDPOINT, skipping S3 image host config:",
      e.message
    )
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  images: {
    remotePatterns: [
      // 🔹 Medusa local file provider (Nginx) – legacy/local images
      {
        protocol: "https",
        hostname: "api.terra-flora.ru",
        port: "",
        pathname: "/static/**",
      },

      // 🔹 S3 images (only used if NEXT_PUBLIC_S3_ENDPOINT is set)
      ...(S3_HOSTNAME && S3_PATHNAME
        ? [
            {
              protocol: "https",
              hostname: S3_HOSTNAME,
              port: "",
              pathname: S3_PATHNAME,
            },
          ]
        : []),
    ],
  },
}

module.exports = nextConfig

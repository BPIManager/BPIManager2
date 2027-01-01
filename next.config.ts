import type { NextConfig } from "next";

const cspHeader = [
  "default-src 'self'",
  // Google One Tap（ログイン前の右上のアカウント一覧）: accounts.google.com/gsi/ のスクリプト・スタイル・通信・枠を使う
  // Next.js requires unsafe-inline for its runtime inline scripts
  // 動画分析の曲名の OCR（onnxruntime-web）: 'wasm-unsafe-eval' で WASM を動かし、版を固定した CDN のパスからだけ読み込み用のスクリプトを取る
  "script-src 'self' https://www.googletagmanager.com https://apis.google.com https://static.cloudflareinsights.com https://challenges.cloudflare.com https://accounts.google.com/gsi/client 'unsafe-inline' 'wasm-unsafe-eval' https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://accounts.google.com/gsi/style",
  // ギャラリー: アップロード前の画像（blob:）をプレビューするため
  "img-src 'self' data: blob: https:",
  "font-src 'self' https://fonts.gstatic.com",
  // 動画分析: OCR のランタイム（jsDelivr）とモデル（Hugging Face。大きなファイルは *.hf.co へ転送される）を取得するため。
  // 統計への協力に同意した人の動画と解析結果は、アップロード用の Worker で署名付き URL を受け取り、R2 へ直接送る
  "connect-src 'self' https://*.googleapis.com https://securetoken.googleapis.com https://identitytoolkit.googleapis.com https://*.firebaseio.com wss://*.firebaseio.com https://*.firebaseapp.com https://www.google-analytics.com https://region1.google-analytics.com https://*.analytics.google.com https://www.google.com https://accounts.google.com/gsi/ https://cdn.jsdelivr.net https://huggingface.co https://*.huggingface.co https://*.hf.co https://bpim2-camera-upload.poyas.workers.dev https://*.r2.cloudflarestorage.com",
  // ギャラリー: プロフィールのリンクから拾った YouTube の動画をページの中で再生するため
  "frame-src 'self' https://bpimv2.firebaseapp.com https://accounts.google.com/gsi/ https://challenges.cloudflare.com https://www.youtube-nocookie.com",
  // 動画分析: 書き出した動画（blob:）をページ内で再生するため
  "media-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
  // プロフィールの IIDX ID から、公式サイトのライバル検索へフォームを送る
  "form-action 'self' https://p.eagate.573.jp",
].join("; ");

const nextConfig: NextConfig = {
  /* config options here */
  reactStrictMode: true,

  serverExternalPackages: [
    "discord.js",
    "@discordjs/ws",
    "@discordjs/rest",
    "zlib-sync",
  ],

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: cspHeader },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
          {
            key: "Permissions-Policy",
            value:
              "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
          },
        ],
      },
    ];
  },

  async redirects() {
    return [
      {
        source: "/user/:userId",
        destination: "/users/:userId",
        permanent: true,
      },
      // フォロー・フォロワー一覧はプロフィール上の面で開く
      {
        source: "/users/:userId/:list(following|followers)",
        destination: "/users/:userId?follows=:list",
        permanent: true,
      },
      {
        source: "/user/:userId/:path*",
        destination: "/users/:userId/:path*",
        permanent: true,
      },
    ];
  },

  async rewrites() {
    return {
      afterFiles: [
        // 動画分析: textage は CORS を許可していないので、同じオリジンの API ルートが中継する（取得するだけで、スクリプトは実行しない）
        {
          source: "/textage/:path*",
          destination: "/api/v1/textage/:path*",
        },
        {
          source: "/.well-known/oauth-authorization-server",
          destination: "/api/oauth/authorization-server-metadata",
        },
        {
          source: "/.well-known/oauth-protected-resource",
          destination: "/api/oauth/protected-resource-metadata",
        },
      ],
      // next start は起動時点の public 一覧しか配信しない。cron が起動後に作った /data のファイルは API ルートが読む
      fallback: [
        {
          source: "/data/:path*",
          destination: "/api/v1/public-data/:path*",
        },
      ],
    };
  },
};

export default nextConfig;

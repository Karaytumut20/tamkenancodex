/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  poweredByHeader: false,
  compress: true,
  images: {
    unoptimized: true,
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" },
    ],
  },
  async headers() {
    return [
      {
        // Public asset names can be updated by the CMS, so they must revalidate.
        source: "/(images|fonts|icons)/(.*)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
        ],
      },
      {
        // Pages — 1 hour CDN cache, always revalidate in background
        source: "/((?!api|admin|blog|whatsapp|images|fonts|icons|_next/static|_next/image).*)",
        headers: [
          { key: "Cache-Control", value: "public, s-maxage=3600, stale-while-revalidate=86400" },
        ],
      },
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains; preload" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // non-www → www yönlendirmesi (301 kalıcı)
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'primesecteknoloji.com',
          },
        ],
        destination: 'https://www.primesecteknoloji.com/:path*',
        permanent: true,
      },
      // Kurumsal sayfası yönlendirmeleri
      {
        source: '/kurumsal',
        destination: '/iletisim',
        permanent: true,
      },
      {
        source: '/kurumsal/:path*',
        destination: '/iletisim',
        permanent: true,
      },
      {
        source: '/hizmetler/pdks',
        destination: '/personel-takip-pdks',
        permanent: true,
      },
      {
        source: '/urunler/mk3mk4dah0107-dahua-ipc-hdw1439v-sa-il-4mp-2-8-mm-dual-light-ip',
        destination: '/urunler/mk3mk4dah0107-dahua-ipc-hdw1439v-sa-il-0280b-4mp-2-8-mm-akilli-isik-sesli-ip-dome-kamera',
        permanent: true,
      },
      {
        source: '/urunler/mk3mk461dah0024-dahua-nvr4216-16p-4ks3-16-kanal-poe-network-kayit-ci-hazi',
        destination: '/urunler/mk3mk461dah0024-dahua-nvr4216-16p-4ks3-16-kanal-poeli-network-kayit-ci-hazi',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;

// CSP statique (pas de nonce par requête) : testé avec un vrai nonce
// généré par un middleware.ts, mais Next.js n'applique ce nonce qu'aux
// pages rendues dynamiquement — or ce site est presque entièrement
// généré statiquement (SSG) et mis en cache par Vercel, pour rester
// rapide. Un nonce ne peut pas correspondre à du HTML pré-généré une
// fois et resservi tel quel à des milliers de requêtes avec un nonce
// différent à chaque fois (confirmé empiriquement : aucune balise
// <script> de Next.js — ni ses chunks ni son bootstrap — ne reçoit le
// nonce sur une page statique, cassant l'hydratation). D'où le choix de
// garder 'unsafe-inline' sur script-src : Next.js (App Router) injecte
// lui-même des <script> inline sur chaque page, qu'une CSP stricte sans
// accommodation bloquerait complètement. Le reste de la politique
// (connect-src, frame-src, frame-ancestors, form-action, object-src)
// reste strict et couvre l'essentiel du risque réel (exfiltration de
// données, détournement de formulaire, clickjacking, chargement de
// script distant non autorisé).
// challenges.cloudflare.com est listé en prévision de Turnstile
// (components/TurnstileWidget.tsx, dégradé si NEXT_PUBLIC_TURNSTILE_SITE_KEY
// est absente) — ne charge rien tant que la clé n'est pas configurée.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://assets.calendly.com https://challenges.cloudflare.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://*.calendly.com",
  "font-src 'self'",
  "connect-src 'self' https://calendly.com https://*.calendly.com https://challenges.cloudflare.com",
  "frame-src https://calendly.com https://*.calendly.com https://challenges.cloudflare.com",
  "object-src 'none'",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: CSP },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
  async redirects() {
    return [
      {
        source: "/automatisation-gestion-projet",
        destination: "/services",
        permanent: true,
      },
      {
        source: "/automatisation-administrative-financiere",
        destination: "/services",
        permanent: true,
      },
      {
        source: "/etude-de-cas",
        destination: "/nos-derniers-projets",
        permanent: true,
      },
      // Une seule URL canonique indexable : le domaine apex sans "www".
      // Évite de diluer le référencement entre plusieurs hôtes équivalents.
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.amgrowthsolutions.fr" }],
        destination: "https://amgrowthsolutions.fr/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "amgrowthsolutions.vercel.app" }],
        destination: "https://amgrowthsolutions.fr/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;

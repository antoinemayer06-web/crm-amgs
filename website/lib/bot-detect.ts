// Détection de robots/scripts côté serveur, à partir du User-Agent
// uniquement (aucune empreinte avancée/fingerprinting) — sert à exclure
// le trafic automatisé des statistiques et à repérer les soumissions
// suspectes, sans bloquer injustement un vrai visiteur dont le
// navigateur modifie son User-Agent (vie privée, extensions...).
const BOT_UA_PATTERNS = [
  /bot/i,
  /spider/i,
  /crawl/i,
  /slurp/i,
  /curl/i,
  /wget/i,
  /python-requests/i,
  /go-http-client/i,
  /scrapy/i,
  /phantomjs/i,
  /facebookexternalhit/i,
  /telegrambot/i,
  /discordbot/i,
  /headlesschrome/i,
];

export function isLikelyBot(userAgent: string | null): boolean {
  if (!userAgent) return true;
  return BOT_UA_PATTERNS.some((pattern) => pattern.test(userAgent));
}

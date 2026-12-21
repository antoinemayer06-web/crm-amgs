// Limitation de débit en mémoire, par instance serverless — un filet
// basique sans infra supplémentaire (pas de Redis/Upstash configuré).
// Sur Vercel, chaque instance a sa propre mémoire et peut redémarrer à
// tout moment : ce n'est PAS une garantie forte contre un abus distribué
// ou persistant, seulement un frein contre un script naïf qui tape en
// boucle sur une même instance chaude. Pour une garantie fiable, passer
// par Vercel Firewall (rate limiting) ou Upstash Redis — voir le rapport
// de session.
const buckets = new Map<string, { count: number; resetAt: number }>();

export function isRateLimited(
  key: string,
  { limit, windowMs }: { limit: number; windowMs: number }
): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  bucket.count += 1;
  return bucket.count > limit;
}

export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) return forwardedFor.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}

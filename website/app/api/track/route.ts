import { NextResponse } from "next/server";
import { isLikelyBot } from "@/lib/bot-detect";
import { getClientIp, isRateLimited } from "@/lib/rate-limit";

// Relaie côté serveur les événements de suivi (page_view, clics
// Calendly/email/LinkedIn/WhatsApp) vers l'Edge Function Supabase
// site-evenement du CRM. La clé CRM_SITE_API_KEY reste uniquement en
// variable d'environnement serveur — jamais exposée au navigateur.
// Répond toujours 200 : un échec de tracking ne doit jamais remonter
// d'erreur visible au visiteur.

// Mêmes valeurs que SiteEventType (lib/track.ts) — le serveur revalide
// la forme du payload plutôt que de relayer tel quel n'importe quel
// contenu reçu vers le CRM.
const VALID_EVENT_TYPES = new Set([
  "page_view",
  "clic_calendly",
  "clic_email",
  "clic_linkedin",
  "clic_whatsapp",
]);
const RATE_LIMIT = { limit: 60, windowMs: 60 * 1000 };

interface TrackBody {
  type?: string;
  page?: string;
  session_id?: string;
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  if (isRateLimited(`track:${ip}`, RATE_LIMIT)) {
    return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 200 });
  }

  // Trafic robot identifié au User-Agent : jamais relayé au CRM, pour ne
  // pas polluer les statistiques de fréquentation.
  if (isLikelyBot(request.headers.get("user-agent"))) {
    return NextResponse.json({ ok: true, skipped: "bot" }, { status: 200 });
  }

  let body: TrackBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }

  if (
    typeof body.type !== "string" ||
    !VALID_EVENT_TYPES.has(body.type) ||
    (body.page !== undefined && typeof body.page !== "string") ||
    (body.session_id !== undefined && typeof body.session_id !== "string")
  ) {
    return NextResponse.json({ ok: false, error: "invalid_payload" }, { status: 200 });
  }

  const url = process.env.CRM_SITE_EVENEMENT_URL;
  const apiKey = process.env.CRM_SITE_API_KEY;
  if (!url || !apiKey) {
    console.error("[track] CRM_SITE_EVENEMENT_URL ou CRM_SITE_API_KEY manquante");
    return NextResponse.json({ ok: false, error: "missing_config" }, { status: 200 });
  }

  // Pays/région déduits par Vercel au niveau de son réseau de périphérie
  // (en-têtes automatiques, aucun IP conservé ni service tiers) — reste
  // cohérent avec une mesure d'audience anonyme (voir politique de
  // confidentialité). Absents en local/hors Vercel : dégradé à null.
  const country = request.headers.get("x-vercel-ip-country");
  const region = request.headers.get("x-vercel-ip-country-region");

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": apiKey },
      body: JSON.stringify({ ...body, country, region }),
    });
    if (!res.ok) {
      const text = await res.text();
      console.error(`[track] CRM a répondu ${res.status}: ${text}`);
      return NextResponse.json(
        { ok: false, error: `crm_rejected_${res.status}` },
        { status: 200 }
      );
    }
  } catch (err) {
    console.error("[track] échec relais vers le CRM (réseau/DNS):", err);
    return NextResponse.json({ ok: false, error: "network_error" }, { status: 200 });
  }

  return NextResponse.json({ ok: true });
}

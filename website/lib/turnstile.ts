// Vérification Cloudflare Turnstile — dégradé proprement comme les
// autres intégrations du projet (CRM, Resend) : sans
// TURNSTILE_SECRET_KEY configurée, on n'exige rien (le formulaire
// continue de fonctionner sans Turnstile tant que le compte Cloudflare
// n'est pas créé) ; une fois la clé renseignée, un token absent ou
// invalide est rejeté.
export async function verifyTurnstile(token: string | undefined): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token) return false;

  try {
    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ secret, response: token }),
      }
    );
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch (err) {
    console.error("[turnstile] vérification échouée (réseau) :", err);
    return false;
  }
}

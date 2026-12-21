"use client";

// Consentement RGPD pour le suivi analytique (lib/track.ts). Stocké en
// localStorage comme le reste du suivi (am-site-session-id) — c'est un
// choix de l'utilisateur, pas une donnée à faire persister côté serveur.
// null = pas encore de choix (bandeau affiché) ; "granted"/"denied" = choix
// explicite, jamais présélectionné.

const CONSENT_KEY = "am-consent-analytics";
export const CONSENT_CHANGE_EVENT = "am-consent-change";

export type ConsentStatus = "granted" | "denied" | null;

export function getConsent(): ConsentStatus {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(CONSENT_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

export function setConsent(status: "granted" | "denied") {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CONSENT_KEY, status);
    window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
  } catch {
    // Si localStorage est indisponible, le bandeau se réaffichera à la
    // prochaine visite — pas pire que ne jamais pouvoir mémoriser le choix.
  }
}

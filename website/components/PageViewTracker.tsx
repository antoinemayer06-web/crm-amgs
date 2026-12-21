"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { CONSENT_CHANGE_EVENT } from "@/lib/consent";
import { trackEvent } from "@/lib/track";

// Envoie un événement page_view au CRM à chaque changement de route —
// composant client isolé pour que app/layout.tsx reste un Server
// Component. trackEvent n'envoie rien tant que le consentement n'est pas
// accordé (voir lib/consent.ts) ; on réécoute le choix pour capter la
// page courante dès que le visiteur accepte depuis le bandeau, sans
// attendre une navigation.
export default function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    trackEvent("page_view", pathname);
  }, [pathname]);

  useEffect(() => {
    const onConsentChange = () => trackEvent("page_view", pathname);
    window.addEventListener(CONSENT_CHANGE_EVENT, onConsentChange);
    return () => window.removeEventListener(CONSENT_CHANGE_EVENT, onConsentChange);
  }, [pathname]);

  return null;
}

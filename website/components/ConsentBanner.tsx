"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { getConsent, setConsent } from "@/lib/consent";

// Bandeau RGPD : tant qu'aucun choix n'a été fait, aucun événement n'est
// envoyé (voir lib/track.ts) — ni "Accepter" ni "Refuser" n'est
// présélectionné ou mis en avant visuellement par rapport à l'autre.
export default function ConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(getConsent() === null);
  }, []);

  function handleChoice(status: "granted" | "denied") {
    setConsent(status);
    setVisible(false);
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.3 }}
          role="region"
          aria-label="Consentement aux mesures d'audience"
          className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-surface/95 p-4 shadow-[0_-4px_24px_rgba(0,0,0,0.08)] backdrop-blur sm:p-5"
        >
          <div className="mx-auto flex max-w-5xl flex-col items-center gap-3 sm:flex-row sm:justify-between">
            <p className="text-center text-sm leading-relaxed text-muted sm:text-left">
              Nous mesurons le trafic de ce site pour comprendre quelles
              pages intéressent nos visiteurs — jamais pour revendre vos
              données, qui ne sont partagées avec personne d&apos;autre.
              Si vous refusez, votre navigation sur le site reste
              exactement la même.{" "}
              <Link
                href="/politique-de-confidentialite"
                className="underline underline-offset-2 hover:text-primary-dark"
              >
                En savoir plus
              </Link>
            </p>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={() => handleChoice("denied")}
                className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-foreground transition hover:border-primary-dark"
              >
                Refuser
              </button>
              <button
                type="button"
                onClick={() => handleChoice("granted")}
                className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark"
              >
                Accepter
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

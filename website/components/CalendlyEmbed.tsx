"use client";

import { useRef, useState } from "react";
import { CalendarClock } from "lucide-react";
import { motion } from "framer-motion";
import { buttonHover } from "@/lib/animations";
import { CALENDLY_URL } from "@/lib/links";
import { trackEvent } from "@/lib/track";

const CALENDLY_SCRIPT_SRC = "https://assets.calendly.com/assets/external/widget.js";

declare global {
  interface Window {
    Calendly?: {
      initInlineWidget: (options: { url: string; parentElement: HTMLElement }) => void;
    };
  }
}

// Calendly ne se charge plus automatiquement à l'ouverture de la page
// (script tiers + ses propres cookies dès le chargement) : le script et
// le widget ne s'initialisent qu'au clic sur "Réserver un créneau",
// partagé entre /contact et la home pour ne pas dupliquer cette logique.
export default function CalendlyEmbed({
  height = "650px",
  className = "",
}: {
  height?: string;
  className?: string;
}) {
  const [activated, setActivated] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  function initWidget() {
    if (!containerRef.current || !window.Calendly) return;
    window.Calendly.initInlineWidget({
      url: `${CALENDLY_URL}?hide_gdpr_banner=1&background_color=17122b&text_color=ffffff&primary_color=6f5bc9`,
      parentElement: containerRef.current,
    });
  }

  function handleActivate() {
    trackEvent("clic_calendly");
    if (activated) return;
    setActivated(true);

    if (window.Calendly) {
      // Script déjà chargé (ex. widget activé ailleurs sur la même page) :
      // pas de rechargement, on initialise directement.
      requestAnimationFrame(initWidget);
      return;
    }

    const script = document.createElement("script");
    script.src = CALENDLY_SCRIPT_SRC;
    script.async = true;
    script.onload = initWidget;
    document.body.appendChild(script);
  }

  if (!activated) {
    return (
      <div
        style={{ height }}
        className={`flex w-full flex-col items-center justify-center gap-4 rounded-xl border border-white/10 bg-white/5 p-8 text-center ${className}`}
      >
        <CalendarClock className="h-8 w-8 text-white/50" />
        <p className="text-sm text-white/70">
          Le calendrier se charge uniquement quand vous cliquez ci-dessous.
        </p>
        <motion.button
          type="button"
          whileHover={buttonHover}
          onClick={handleActivate}
          className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-white/90"
        >
          Réserver un créneau
        </motion.button>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      style={{ height, minWidth: "280px" }}
      className={`w-full ${className}`}
    />
  );
}

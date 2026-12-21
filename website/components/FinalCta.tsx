"use client";

import { motion } from "framer-motion";
import CalendlyEmbed from "@/components/CalendlyEmbed";
import { fadeInUp } from "@/lib/animations";
import { CALENDLY_URL } from "@/lib/links";
import { trackEvent } from "@/lib/track";

// Widget Calendly dans le CTA final, en thème sombre pour rester raccord
// avec le fond violet foncé de la section — chargé seulement au clic
// (voir CalendlyEmbed), pas à l'ouverture de la home.
export default function FinalCta() {
  return (
    <section className="bg-ink py-20 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.5 }}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="font-heading text-3xl font-black text-white sm:text-4xl">
            Prêt à reprendre la main sur votre temps ?
          </h2>
          <p className="mt-4 text-lg text-white/70">
            Un appel de 20-30 minutes suffit pour identifier ce qui peut être
            automatisé chez vous.
          </p>
        </motion.div>

        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="mt-10 overflow-hidden rounded-2xl border border-white/10"
        >
          <CalendlyEmbed height="650px" />
        </motion.div>

        <a
          href={CALENDLY_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent("clic_calendly")}
          className="mt-3 block text-center text-xs text-white/50 underline underline-offset-2 transition-colors hover:text-white/80"
        >
          Le calendrier ne s&apos;affiche pas ? Ouvrir la prise de rendez-vous
        </a>
      </div>
    </section>
  );
}

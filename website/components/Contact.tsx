"use client";

import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Loader2, Mail, Send } from "lucide-react";
import CalendlyEmbed from "@/components/CalendlyEmbed";
import DiagnosticCta from "@/components/DiagnosticCta";
import { LinkedInIcon, WhatsAppIcon } from "@/components/icons";
import { buttonHover, fadeInUp, staggerContainer } from "@/lib/animations";
import { CALENDLY_URL, CONTACT_EMAIL, LINKEDIN_URL, WHATSAPP_URL } from "@/lib/links";
import { trackEvent } from "@/lib/track";

const inputClasses =
  "w-full rounded-full border border-border bg-surface px-5 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-primary";

type FormStatus = "idle" | "submitting" | "success" | "error";

export default function Contact() {
  const [status, setStatus] = useState<FormStatus>("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");

    const data = new FormData(event.currentTarget);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          phone: data.get("phone"),
          message: data.get("message"),
          honeypot: data.get("honeypot"),
        }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error ?? "send_failed");
      trackEvent("clic_email");
      setStatus("success");
      event.currentTarget.reset();
    } catch (err) {
      console.error("[contact] envoi échoué:", err instanceof Error ? err.message : err);
      setStatus("error");
    }
  }

  return (
    <section id="contact" className="bg-surface py-20 sm:py-28">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="grid items-stretch gap-8 lg:grid-cols-2"
        >
          <motion.div
            variants={fadeInUp}
            className="rounded-2xl bg-ink p-5 sm:p-8"
          >
            <h3 className="font-heading text-lg font-bold text-white">
              La voie la plus rapide
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-white/70">
              Réservez directement un créneau de 20-30 minutes dans notre
              agenda — pas d&apos;aller-retour par email.
            </p>
            <div className="mt-6 overflow-hidden rounded-xl border border-white/10">
              <CalendlyEmbed height="650px" />
            </div>
            <a
              href={CALENDLY_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("clic_calendly")}
              className="mt-3 block text-center text-xs text-white/50 underline underline-offset-2 transition-colors hover:text-white/80"
            >
              Le calendrier ne s&apos;affiche pas ? Ouvrir la prise de
              rendez-vous
            </a>
          </motion.div>

          <motion.div variants={fadeInUp} className="flex h-full flex-col gap-6">
            <div className="rounded-2xl border border-border bg-background p-8">
              <h3 className="font-heading text-lg font-bold text-foreground">
                Pas encore prêt à réserver un créneau ?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Écrivez-nous directement, on vous répond vite.
              </p>

              {status === "success" ? (
                <p className="mt-6 rounded-xl bg-accent/10 px-4 py-3 text-sm text-accent-dark">
                  Message envoyé — on vous répond sous peu.
                </p>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3">
                  <input
                    type="text"
                    name="honeypot"
                    tabIndex={-1}
                    autoComplete="off"
                    className="absolute left-[-9999px] h-0 w-0 opacity-0"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    name="name"
                    required
                    placeholder="Votre nom"
                    className={inputClasses}
                  />
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="vous@entreprise.com"
                    className={inputClasses}
                  />
                  <input
                    type="tel"
                    name="phone"
                    placeholder="Téléphone (optionnel)"
                    className={inputClasses}
                  />
                  <textarea
                    name="message"
                    required
                    rows={4}
                    placeholder="Votre message"
                    className="w-full rounded-2xl border border-border bg-surface px-5 py-3 text-sm text-foreground outline-none transition-colors focus:border-primary"
                  />
                  <motion.button
                    type="submit"
                    disabled={status === "submitting"}
                    whileHover={status === "submitting" ? undefined : buttonHover}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-dark disabled:opacity-60"
                  >
                    {status === "submitting" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    Envoyer le message
                  </motion.button>
                  {status === "error" && (
                    <p className="text-center text-sm text-red-600">
                      Une erreur est survenue. Essayez WhatsApp ci-dessous, ou{" "}
                      <a
                        href={`mailto:${CONTACT_EMAIL}`}
                        className="underline"
                      >
                        écrivez-nous directement
                      </a>
                      .
                    </p>
                  )}
                </form>
              )}

              <div className="mt-6 flex items-center justify-center gap-3 border-t border-border pt-6">
                <motion.a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={buttonHover}
                  onClick={() => trackEvent("clic_whatsapp")}
                  aria-label="Discuter sur WhatsApp"
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-white shadow-md shadow-accent/25 transition-colors hover:bg-accent-dark"
                >
                  <WhatsAppIcon className="h-5 w-5" />
                </motion.a>
                <motion.a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={buttonHover}
                  onClick={() => trackEvent("clic_linkedin")}
                  aria-label="Voir le profil LinkedIn"
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0A66C2] text-white shadow-md shadow-[#0A66C2]/25 transition-colors hover:bg-[#0A66C2]/90"
                >
                  <LinkedInIcon className="h-5 w-5" />
                </motion.a>
                <motion.a
                  href={`mailto:${CONTACT_EMAIL}`}
                  whileHover={buttonHover}
                  aria-label={CONTACT_EMAIL}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-primary hover:text-primary-dark"
                >
                  <Mail className="h-5 w-5" />
                </motion.a>
              </div>
            </div>

            <DiagnosticCta />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

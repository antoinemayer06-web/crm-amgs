import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import PageIntro from "@/components/PageIntro";
import { breadcrumbSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Politique de confidentialité",
  description:
    "Quelles données sont collectées sur amgrowthsolutions.fr, pourquoi, combien de temps, et vos droits — conformément au RGPD.",
  path: "/politique-de-confidentialite",
});

const LAST_UPDATED = "21 décembre 2026";

export default function PolitiqueConfidentialitePage() {
  return (
    <main>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Accueil", path: "/" },
          {
            name: "Politique de confidentialité",
            path: "/politique-de-confidentialite",
          },
        ])}
      />
      <PageIntro title="Politique de confidentialité" />

      <section className="bg-surface py-16 sm:py-20">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 space-y-10">
          <p className="text-base leading-relaxed text-muted">
            Cette page explique quelles données sont collectées lors de
            votre visite sur amgrowthsolutions.fr, pourquoi, combien de
            temps elles sont conservées et quels sont vos droits,
            conformément au Règlement Général sur la Protection des
            Données (RGPD).
            <br />
            Dernière mise à jour : {LAST_UPDATED}.
          </p>

          <div>
            <h2 className="font-heading text-xl font-bold text-foreground">
              Responsable du traitement
            </h2>
            <div className="mt-4 space-y-1 text-base leading-relaxed text-muted">
              <p>Antoine MAYER, AM Growth Solutions (micro-entreprise)</p>
              <p>
                <a
                  href="mailto:antoine.mayer@amgrowthsolutions.fr"
                  className="font-semibold text-primary underline underline-offset-2"
                >
                  antoine.mayer@amgrowthsolutions.fr
                </a>
              </p>
            </div>
          </div>

          <div>
            <h2 className="font-heading text-xl font-bold text-foreground">
              Données collectées, finalités et bases légales
            </h2>
            <div className="mt-4 space-y-5 text-base leading-relaxed text-muted">
              <div>
                <p className="font-semibold text-foreground/90">
                  Formulaire de diagnostic (/diagnostic)
                </p>
                <p className="mt-1">
                  Nom, email, téléphone (optionnel) et vos réponses au
                  quiz, transmis uniquement après avoir cliqué sur
                  &laquo;&nbsp;Consulter mon diagnostic&nbsp;&raquo;.
                  Finalité : vous envoyer votre diagnostic personnalisé et
                  vous recontacter si vous le souhaitez. Base légale :
                  votre consentement, donné en soumettant le formulaire.
                  Conservation : 3 ans à compter du dernier contact, sauf
                  démarche commerciale conclue par un contrat (durée
                  légale propre au contrat).
                </p>
              </div>
              <div>
                <p className="font-semibold text-foreground/90">
                  Mesure d&apos;audience anonyme (toutes les pages)
                </p>
                <p className="mt-1">
                  Pages visitées, clics sur les boutons de contact
                  (Calendly, email, LinkedIn, WhatsApp) et pays/région
                  (déduits automatiquement par notre hébergeur, jamais
                  votre adresse IP elle-même, qui n&apos;est pas
                  conservée), associés à un identifiant aléatoire stocké
                  dans votre navigateur — jamais votre nom, votre email,
                  ni aucune information permettant de vous identifier
                  personnellement. Ces données ne sont ni revendues ni
                  partagées avec un tiers : elles servent uniquement à
                  notre propre analyse de trafic. Finalité : comprendre
                  quelles pages intéressent les visiteurs. Base légale :
                  votre consentement, demandé via le bandeau affiché à
                  votre première visite — rien n&apos;est envoyé tant que
                  vous n&apos;avez pas cliqué sur
                  &laquo;&nbsp;Accepter&nbsp;&raquo;, et si vous refusez,
                  votre navigation sur le site reste exactement la même.
                  Conservation : 13 mois. Le trafic automatisé
                  (robots, outils de scan) est identifié séparément et
                  exclu de ces statistiques.
                </p>
              </div>
              <div>
                <p className="font-semibold text-foreground/90">
                  Formulaire de contact et email direct
                  (contact@amgrowthsolutions.fr)
                </p>
                <p className="mt-1">
                  Si vous utilisez le formulaire de contact ou nous
                  écrivez directement, les informations transmises (nom,
                  email, téléphone optionnel, contenu du message) sont
                  envoyées par email et conservées le temps nécessaire au
                  traitement de votre demande. Base légale : votre
                  démarche volontaire / intérêt légitime à vous répondre.
                </p>
              </div>
              <div>
                <p className="font-semibold text-foreground/90">
                  Calendly (prise de rendez-vous)
                </p>
                <p className="mt-1">
                  Le calendrier ne se charge que si vous cliquez sur
                  &laquo;&nbsp;Réserver un créneau&nbsp;&raquo; — rien
                  n&apos;est chargé depuis Calendly avant ce clic. Une
                  fois activé, Calendly peut déposer ses propres cookies
                  techniques et traite les informations que vous lui
                  transmettez (nom, email, créneau choisi) selon sa
                  propre politique, consultable sur{" "}
                  <a
                    href="https://calendly.com/privacy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-primary underline underline-offset-2"
                  >
                    calendly.com/privacy
                  </a>
                  .
                </p>
              </div>
              <div>
                <p className="font-semibold text-foreground/90">
                  WhatsApp et LinkedIn
                </p>
                <p className="mt-1">
                  Ces boutons vous redirigent vers WhatsApp (Meta) ou
                  LinkedIn, chacun soumis à sa propre politique de
                  confidentialité — aucune donnée n&apos;est échangée
                  avec ces plateformes avant que vous ne cliquiez.
                </p>
              </div>
            </div>
          </div>

          <div>
            <h2 className="font-heading text-xl font-bold text-foreground">
              Sous-traitants
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
              Les données du formulaire de diagnostic et de la mesure
              d&apos;audience sont hébergées par{" "}
              <span className="font-semibold text-foreground/90">
                Supabase
              </span>{" "}
              (base de données du CRM interne). L&apos;hébergement du
              site est assuré par{" "}
              <span className="font-semibold text-foreground/90">
                Vercel Inc.
              </span>{" "}
              (voir les{" "}
              <a
                href="/mentions-legales"
                className="font-semibold text-primary underline underline-offset-2"
              >
                mentions légales
              </a>
              ). Aucune donnée n&apos;est vendue ni transmise à des tiers à
              des fins publicitaires.
            </p>
          </div>

          <div>
            <h2 className="font-heading text-xl font-bold text-foreground">
              Cookies et traceurs
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
              Ce site ne dépose aucun cookie ou identifiant de mesure
              d&apos;audience avant votre accord explicite (bandeau de
              consentement). Si vous acceptez, un identifiant aléatoire
              est stocké dans votre navigateur (stockage local, pas un
              cookie classique) pour éviter de vous recompter à chaque
              page. Le widget Calendly, une fois activé à votre demande,
              peut déposer ses propres cookies techniques, gérés selon sa
              politique de confidentialité.
            </p>
          </div>

          <div>
            <h2 className="font-heading text-xl font-bold text-foreground">
              Vos droits
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
              Conformément au RGPD, vous disposez d&apos;un droit
              d&apos;accès, de rectification, d&apos;effacement, de
              limitation et d&apos;opposition concernant les données vous
              concernant. Pour exercer ces droits, contactez{" "}
              <a
                href="mailto:antoine.mayer@amgrowthsolutions.fr"
                className="font-semibold text-primary underline underline-offset-2"
              >
                antoine.mayer@amgrowthsolutions.fr
              </a>
              . Si vous estimez, après nous avoir contactés, que vos
              droits ne sont pas respectés, vous pouvez introduire une
              réclamation auprès de la{" "}
              <a
                href="https://www.cnil.fr/fr/plaintes"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-primary underline underline-offset-2"
              >
                CNIL
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

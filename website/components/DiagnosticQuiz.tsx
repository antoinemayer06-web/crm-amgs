"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Calendar, Check, Loader2 } from "lucide-react";
import TurnstileWidget from "@/components/TurnstileWidget";
import { buttonHover, fadeInUp } from "@/lib/animations";
import { CALENDLY_URL } from "@/lib/links";
import { trackEvent } from "@/lib/track";
import {
  ADMIN_BURDEN_REACTIONS,
  buildDiagnosticReport,
  BUDGET_REACTIONS,
  computeLevel,
  computeScore,
  COMPANY_SIZE_REACTIONS,
  LEVELS,
  PAIN_POINT_REACTIONS,
  painPointsReaction,
  QUIZ_QUESTIONS,
  readableAnswers,
  RESULT_CONTENT,
  SELF_FIX_REACTIONS,
  TIME_LOST_DISCLAIMER,
  TIME_LOST_REACTIONS,
  TIMELINE_REACTIONS,
  TOOLS_REACTIONS,
  type Answers,
} from "@/lib/diagnostic";

type Phase = "question" | "result" | "submitted";
type FormStatus = "idle" | "submitting" | "error";

const inputClasses =
  "w-full rounded-full border border-border bg-surface px-5 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-primary";

function reactionFor(question: (typeof QUIZ_QUESTIONS)[number], answers: Answers): string | null {
  switch (question.id) {
    case "company-size":
      return COMPANY_SIZE_REACTIONS[answers["company-size"] ?? ""] ?? null;
    case "tools":
      return TOOLS_REACTIONS[answers.tools ?? ""] ?? null;
    case "time-lost":
      return TIME_LOST_REACTIONS[answers["time-lost"] ?? ""] ?? null;
    case "self-fix":
      return SELF_FIX_REACTIONS[answers["self-fix"] ?? ""] ?? null;
    case "admin-burden":
      return ADMIN_BURDEN_REACTIONS[answers["admin-burden"] ?? ""] ?? null;
    case "budget":
      return BUDGET_REACTIONS[answers.budget ?? ""] ?? null;
    case "timeline":
      return TIMELINE_REACTIONS[answers.timeline ?? ""] ?? null;
    default:
      return null;
  }
}

// Q6 (pain-points) affiche une réaction par case cochée, empilées, plus
// une synthèse selon le nombre de cases — pas une réaction unique comme
// les autres questions, donc traité à part de reactionFor.
function painPointReactionLines(answers: Answers): string[] {
  const selected = answers["pain-points"] ?? [];
  const lines = selected
    .map((value) => PAIN_POINT_REACTIONS[value])
    .filter((line): line is string => Boolean(line));
  const synthesis = painPointsReaction(selected.length);
  return synthesis ? [...lines, synthesis] : lines;
}

export default function DiagnosticQuiz() {
  const [phase, setPhase] = useState<Phase>("question");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [formStatus, setFormStatus] = useState<FormStatus>("idle");
  const [firstName, setFirstName] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");

  const totalQuestions = QUIZ_QUESTIONS.length;
  const currentQuestion = QUIZ_QUESTIONS[questionIndex];
  const isLastQuestion = questionIndex === totalQuestions - 1;
  const isPainPoints = currentQuestion?.id === "pain-points";

  const hasAnswer =
    currentQuestion?.type === "multi"
      ? (answers["pain-points"]?.length ?? 0) > 0
      : Boolean(currentQuestion && answers[currentQuestion.id]);

  const reaction =
    currentQuestion && hasAnswer && !isPainPoints ? reactionFor(currentQuestion, answers) : null;
  const painReactionLines = currentQuestion && isPainPoints ? painPointReactionLines(answers) : [];

  const level = phase === "submitted" ? computeLevel(answers) : null;
  const levelConfig = level ? LEVELS[level] : null;
  const resultContent = level ? RESULT_CONTENT[level] : null;
  const diagnosticReport = level ? buildDiagnosticReport(answers, level) : null;

  function goNext() {
    if (isLastQuestion) {
      setPhase("result");
    } else {
      setQuestionIndex((i) => i + 1);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormStatus("submitting");

    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();

    try {
      const res = await fetch("/api/quiz-submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nom: data.get("name"),
          email: data.get("email"),
          telephone: data.get("phone"),
          honeypot: data.get("company"),
          reponses: readableAnswers(answers),
          score: computeScore(answers),
          turnstileToken: turnstileToken || undefined,
        }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error ?? "send_failed");
      setFirstName(name.split(/\s+/)[0] ?? "");
      setPhase("submitted");
    } catch (err) {
      console.error("[diagnostic] envoi au CRM échoué:", err instanceof Error ? err.message : err);
      setFormStatus("error");
    }
  }

  const emailForm = (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <input
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        className="absolute left-[-9999px] h-0 w-0 opacity-0"
        aria-hidden="true"
      />
      <input type="text" name="name" required placeholder="Votre nom" className={inputClasses} />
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
      <TurnstileWidget onToken={setTurnstileToken} />
      <motion.button
        type="submit"
        disabled={formStatus === "submitting"}
        whileHover={formStatus === "submitting" ? undefined : buttonHover}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-dark disabled:opacity-60"
      >
        {formStatus === "submitting" && <Loader2 className="h-4 w-4 animate-spin" />}
        Consulter mon diagnostic
      </motion.button>
      <p className="text-center text-xs text-muted">
        Ces informations servent uniquement à vous envoyer votre
        diagnostic personnalisé et à vous recontacter si vous le
        souhaitez.{" "}
        <Link href="/politique-de-confidentialite" className="underline">
          En savoir plus
        </Link>
        .
      </p>
      {formStatus === "error" && (
        <p className="text-center text-sm text-red-600">
          Une erreur est survenue. Réessayez, ou{" "}
          <Link href="/contact" className="underline">
            contactez-nous directement
          </Link>
          .
        </p>
      )}
    </form>
  );

  return (
    <section className="bg-surface py-16 sm:py-20">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
          {phase === "question" && (
            <div className="h-1.5 w-full bg-border">
              <motion.div
                className="h-full bg-primary"
                animate={{
                  width: `${((questionIndex + 1) / totalQuestions) * 100}%`,
                }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              />
            </div>
          )}

          <div className="p-8 sm:p-10">
            <AnimatePresence mode="wait">
              {phase === "question" && currentQuestion && (
                <motion.div
                  key={currentQuestion.id}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className="flex min-h-[36rem] flex-col sm:min-h-[34rem]"
                >
                  <p className="text-xs font-semibold uppercase tracking-widest text-primary-dark">
                    Question {questionIndex + 1} / {totalQuestions}
                  </p>
                  <h2 className="mt-2 font-heading text-xl font-bold text-foreground sm:text-2xl">
                    {currentQuestion.question}
                  </h2>

                  <div className="mt-6 flex flex-col gap-3">
                    {currentQuestion.options.map((option) => {
                      const selected =
                        currentQuestion.type === "multi"
                          ? (answers["pain-points"] ?? []).includes(option.value)
                          : answers[currentQuestion.id] === option.value;

                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => {
                            if (currentQuestion.type === "multi") {
                              setAnswers((prev) => {
                                const current = prev["pain-points"] ?? [];
                                const next = current.includes(option.value)
                                  ? current.filter((v) => v !== option.value)
                                  : [...current, option.value];
                                return { ...prev, "pain-points": next };
                              });
                            } else {
                              setAnswers((prev) => ({
                                ...prev,
                                [currentQuestion.id]: option.value,
                              }));
                            }
                          }}
                          className={`flex w-full items-center gap-3 rounded-xl border px-5 py-3.5 text-left text-sm font-medium transition-colors ${
                            selected
                              ? "border-primary bg-primary/10 text-primary-dark"
                              : "border-border bg-surface text-foreground/80 hover:border-primary/40 hover:bg-primary/5"
                          }`}
                        >
                          {currentQuestion.type === "multi" && (
                            <span
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                                selected
                                  ? "border-primary bg-primary text-white"
                                  : "border-border bg-background"
                              }`}
                            >
                              {selected && <Check className="h-3 w-3" strokeWidth={3} />}
                            </span>
                          )}
                          {option.label}
                        </button>
                      );
                    })}
                  </div>

                  {isPainPoints ? (
                    painReactionLines.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-4 space-y-1.5 border-l-2 border-primary/40 pl-3"
                      >
                        {painReactionLines.map((line, i) => (
                          <p key={i} className="text-sm text-muted">
                            {line}
                          </p>
                        ))}
                      </motion.div>
                    )
                  ) : (
                    reaction && (
                      <motion.div
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-4 border-l-2 border-primary/40 pl-3"
                      >
                        <p className="text-sm text-muted">{reaction}</p>
                        {currentQuestion.id === "time-lost" && (
                          <p className="mt-1 text-xs text-muted/70">{TIME_LOST_DISCLAIMER}</p>
                        )}
                      </motion.div>
                    )
                  )}

                  <motion.button
                    type="button"
                    disabled={!hasAnswer}
                    whileHover={hasAnswer ? buttonHover : undefined}
                    onClick={goNext}
                    className="mt-auto flex w-full items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-ink"
                  >
                    {isLastQuestion ? "Consulter mon diagnostic" : "Suivant"}
                    <ArrowRight className="h-4 w-4" />
                  </motion.button>
                </motion.div>
              )}

              {phase === "result" && (
                <motion.div
                  key="result"
                  variants={fadeInUp}
                  initial="hidden"
                  animate="visible"
                  exit={{ opacity: 0 }}
                  className="text-center"
                >
                  <h2 className="mx-auto max-w-sm font-heading text-xl font-bold text-foreground sm:text-2xl">
                    Votre diagnostic personnalisé est prêt.
                  </h2>
                  <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
                    Laissez vos coordonnées pour le consulter tout de suite.
                  </p>

                  <div className="mx-auto mt-6 max-w-xs">{emailForm}</div>
                </motion.div>
              )}

              {phase === "submitted" && level && levelConfig && resultContent && diagnosticReport && (
                <motion.div
                  key="submitted"
                  variants={fadeInUp}
                  initial="hidden"
                  animate="visible"
                  className="text-center"
                >
                  <h2 className="font-heading text-lg font-bold text-foreground sm:text-xl">
                    Votre diagnostic{firstName ? `, ${firstName}` : ""}
                  </h2>

                  <span
                    className={`mt-4 inline-flex rounded-full border px-4 py-1.5 text-xs font-bold uppercase tracking-wide ${levelConfig.badgeClasses}`}
                  >
                    {levelConfig.label}
                  </span>

                  <h3 className="mx-auto mt-5 max-w-md font-heading text-2xl font-black text-foreground sm:text-3xl">
                    {resultContent.title}
                  </h3>

                  <div className="mx-auto mt-6 max-w-md space-y-4 text-left">
                    {diagnosticReport.blocks.map((block, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-border bg-surface px-5 py-4"
                      >
                        <p className="text-[11px] font-semibold uppercase tracking-widest text-primary-dark">
                          {block.title}
                        </p>

                        {block.paragraphs.length > 0 && (
                          <div className="mt-2 space-y-2 text-sm leading-relaxed text-foreground/80">
                            {block.paragraphs.map((paragraph, j) => (
                              <p key={j}>{paragraph}</p>
                            ))}
                          </div>
                        )}

                        {block.footnote && (
                          <p className="mt-2 text-xs text-muted/70">{block.footnote}</p>
                        )}

                        {block.cards && (
                          <div className="mt-3 space-y-3">
                            {block.cards.map((card) => (
                              <div key={card.title} className="rounded-lg bg-background p-3.5">
                                <p className="text-sm font-semibold text-foreground">
                                  {card.title}
                                </p>
                                <p className="mt-1.5 text-xs leading-relaxed text-muted">
                                  <span className="font-semibold text-foreground/70">
                                    Constat —{" "}
                                  </span>
                                  {card.constat}
                                </p>
                                <p className="mt-1 text-xs leading-relaxed text-muted">
                                  <span className="font-semibold text-foreground/70">
                                    Ce qu&apos;on met en place —{" "}
                                  </span>
                                  {card.solution}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <p className="mx-auto mt-6 max-w-sm text-sm leading-relaxed text-muted">
                    Vos coordonnées ont été transmises à notre équipe, qui vous recontacte
                    rapidement. Si vous préférez ne pas attendre :
                  </p>
                  <motion.a
                    href={CALENDLY_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={buttonHover}
                    onClick={() => trackEvent("clic_calendly")}
                    className="mt-4 inline-flex items-center gap-2.5 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-dark"
                  >
                    <Calendar className="h-4 w-4" />
                    Réserver mon appel
                  </motion.a>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

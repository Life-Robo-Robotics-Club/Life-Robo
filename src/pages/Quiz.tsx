import { useId, useRef, useState, type FormEvent } from "react";
import { useParams } from "react-router";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { TextInput } from "@astryxdesign/core/TextInput";
import type { ItemResponse, PublicQuiz, QuizResult } from "@shared/types";
import { ApiError, api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { usePageMeta } from "@/lib/seo";
import { cx } from "@/lib/format";
import { ArrowRight, Check, Close } from "@/components/icons";
import { ErrorState, Skeleton } from "@/components/ui";
import { ShareButton } from "@/components/ShareButton";
import { QrButton } from "@/components/QrButton";
import NotFound from "./NotFound";
import { BackLink, DetailShell, is404 } from "./_shared";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** Native attributes Astryx forwards to the <input> but does not type (maxLength). */
const native = (attrs: { maxLength?: number }) => attrs as Record<string, unknown>;

export default function QuizPage() {
  const { slug = "" } = useParams();
  const { data, error, loading, retry } = useApi<ItemResponse<PublicQuiz>>(`/api/events/${encodeURIComponent(slug)}/quiz`);
  const quiz = data?.item;
  // Same title the Worker sends (worker/seo.ts), so the tab does not change once JS runs. Nothing is set while
  // loading, which keeps the server title rather than flashing a generic one.
  usePageMeta(quiz ? `${quiz.event.title} quiz` : undefined, quiz ? `Take the quiz for ${quiz.event.title} and get your badge.` : undefined);

  if (error && is404(error)) return <NotFound what="quiz" />;

  return (
    <DetailShell>
      <BackLink to={`/events/${slug}`} label="Back to event" />
      <div className="mx-auto mt-8 max-w-3xl">
        {loading ? (
          <div role="status" aria-label="Loading" className="space-y-5">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-12 w-4/5" />
            <Skeleton className="h-40 w-full" />
          </div>
        ) : error || !quiz ? (
          <ErrorState error={error} onRetry={retry} />
        ) : (
          <QuizForm quiz={quiz} slug={slug} />
        )}
      </div>
    </DetailShell>
  );
}

function ShareQuiz({ quiz, slug }: { quiz: PublicQuiz; slug: string }) {
  return (
    <span className="flex flex-wrap gap-2">
      <ShareButton
        title={quiz.title}
        text={`${quiz.title}\nAttended ${quiz.event.title}? Take the quiz and get your badge.`}
        url={`${window.location.origin}/events/${slug}/quiz`}
      />
      <QrButton path={`/events/${slug}/quiz`} title={quiz.title} fileName={`${slug}-quiz`} />
    </span>
  );
}

function QuizForm({ quiz, slug }: { quiz: PublicQuiz; slug: string }) {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [answers, setAnswers] = useState<number[]>(() => quiz.questions.map(() => -1));
  const [errors, setErrors] = useState<{ name?: string; email?: string; missing?: number[] }>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<QuizResult | null>(null);

  const answered = answers.filter((a) => a >= 0).length;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const errs: typeof errors = {};
    if (name.trim().length < 2) errs.name = "Please enter your name.";
    if (!EMAIL_RE.test(email.trim())) errs.email = "Please enter a valid email address.";
    const missing = answers.flatMap((a, i) => (a < 0 ? [i] : []));
    if (missing.length) errs.missing = missing;
    setErrors(errs);
    if (errs.name || errs.email || missing.length) {
      setMessage(missing.length && !errs.name && !errs.email ? `Answer question ${missing[0] + 1} to finish.` : "Please check the highlighted fields.");
      // By id: Astryx TextInput puts it on its <input>; each question's fieldset carries its own.
      const target = errs.name ? "name" : errs.email ? "email" : `q${missing[0]}`;
      formRef.current?.querySelector<HTMLElement>(`#${CSS.escape(`${uid}-${target}`)}`)?.focus();
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const res = await api<ItemResponse<QuizResult>>(`/api/events/${encodeURIComponent(slug)}/quiz`, {
        method: "POST",
        body: JSON.stringify({ name: name.trim(), email: email.trim(), answers, website }),
      });
      setResult(res.item);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setMessage(err instanceof ApiError || err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (result) return <Result quiz={quiz} answers={answers} result={result} slug={slug} />;

  return (
    <form ref={formRef} onSubmit={submit} noValidate aria-busy={busy}>
      <p className="eyebrow mb-4">{quiz.event.title}</p>
      <h1 className="headline">{quiz.title}</h1>
      {quiz.intro && <p className="mt-6 whitespace-pre-line text-lg text-fg/90">{quiz.intro}</p>}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[15px] text-dim">
          {quiz.questions.length} questions · one attempt per email · score {quiz.passPercent}% or more to pass
        </p>
        <ShareQuiz quiz={quiz} slug={slug} />
      </div>

      <Card padding={0} className="mt-10 grid gap-5 p-6 sm:grid-cols-2 sm:p-8">
        <div className="min-w-0">
          <TextInput
            id={`${uid}-name`}
            label="Full name"
            autoComplete="name"
            {...native({ maxLength: 120 })}
            value={name}
            onChange={(v) => setName(v)}
            status={errors.name ? { type: "error", message: errors.name } : undefined}
            aria-describedby={errors.name ? undefined : `${uid}-name-hint`}
            width="100%"
          />
          {!errors.name && (
            <p id={`${uid}-name-hint`} className="mt-2 text-[13px] text-dim">
              As it should appear on your badge.
            </p>
          )}
        </div>
        <TextInput
          id={`${uid}-email`}
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          {...native({ maxLength: 200 })}
          value={email}
          onChange={(v) => setEmail(v)}
          status={errors.email ? { type: "error", message: errors.email } : undefined}
          width="100%"
        />
      </Card>

      <ol className="mt-8 space-y-5">
        {quiz.questions.map((q, i) => {
          const missing = errors.missing?.includes(i) && answers[i] < 0;
          return (
            <li key={i}>
              <Card padding={0} className={cx("p-6 sm:p-8", missing && "!border-danger")}>
                <fieldset
                  id={`${uid}-q${i}`}
                  tabIndex={-1}
                  className="focus:outline-none"
                  aria-invalid={missing ? true : undefined}
                >
                  <legend className="sr-only">Question {i + 1}</legend>
                  <p className="text-[13px] font-medium text-dim">
                    Question {i + 1} of {quiz.questions.length}
                  </p>
                  <p className="mt-2 whitespace-pre-line text-[19px] font-semibold leading-snug">{q.q}</p>
                  <div className="mt-5 grid gap-3">
                    {q.options.map((opt, j) => {
                      const checked = answers[i] === j;
                      return (
                        <label
                          key={j}
                          className={cx(
                            "flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 text-[16px] transition-colors",
                            checked ? "border-accent bg-accent/10" : "border-line-strong hover:bg-wash/[0.04]",
                          )}
                        >
                          <input
                            type="radio"
                            name={`${uid}-q${i}`}
                            checked={checked}
                            onChange={() => setAnswers((a) => a.map((v, k) => (k === i ? j : v)))}
                            className="h-4 w-4 shrink-0 accent-[var(--color-accent)]"
                          />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                  {missing && <p className="mt-3 text-[14px] text-danger">Pick an answer.</p>}
                </fieldset>
              </Card>
            </li>
          );
        })}
      </ol>

      {/* Honeypot */}
      <div aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
        <label htmlFor={`${uid}-website`}>Website</label>
        <input id={`${uid}-website`} type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>

      <div className="sticky bottom-4 z-10 mt-8">
        <div className="glass flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line-strong px-4 py-3 shadow-2xl">
          <p className="text-[14px] text-muted" aria-live="polite">
            {message || `${answered} of ${quiz.questions.length} answered`}
          </p>
          <Button
            type="submit"
            variant="primary"
            label={busy ? "Submitting…" : "Submit answers"}
            isLoading={busy}
            endContent={<ArrowRight size={18} />}
          />
        </div>
      </div>
    </form>
  );
}

function Result({ quiz, answers, result, slug }: { quiz: PublicQuiz; answers: number[]; result: QuizResult; slug: string }) {
  const pct = Math.round((result.score / Math.max(1, result.total)) * 100);
  return (
    <div>
      <p className="eyebrow mb-4">{quiz.event.title}</p>
      <h1 className="headline">{result.passed ? "Well done!" : "Thanks for taking the quiz"}</h1>
      <Card padding={0} className="mt-10 flex flex-col items-center gap-6 p-8 text-center sm:flex-row sm:text-left">
        <div
          className="flex h-32 w-32 shrink-0 flex-col items-center justify-center rounded-full border-4"
          style={{ borderColor: result.passed ? "var(--color-success)" : "var(--color-accent)" }}
        >
          <span className="text-[40px] font-semibold leading-none tabular-nums">
            {result.score}/{result.total}
          </span>
          <span className="mt-1 text-[14px] text-muted">{pct}%</span>
        </div>
        <div>
          <p className="text-[21px] font-semibold">{result.passed ? "You passed." : `You need ${quiz.passPercent}% to pass.`}</p>
          <p className="mt-2 text-[15px] text-muted">
            Your badge is ready. Download it and share it. Badge ID <span className="font-mono text-fg">{result.code}</span>
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button href={`/badges/${result.code}`} variant="primary" label="Get your badge" endContent={<ArrowRight size={18} />} />
            <ShareQuiz quiz={quiz} slug={slug} />
          </div>
        </div>
      </Card>

      <h2 className="title mb-6 mt-16">Your answers</h2>
      <ol className="space-y-4">
        {quiz.questions.map((q, i) => {
          const right = answers[i] === result.answers[i];
          return (
            <li key={i}>
              <Card padding={0} className="p-6">
                <p className="flex items-start gap-3 text-[17px] font-semibold">
                  <span
                    className={cx(
                      "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
                      right ? "bg-success/15 text-success" : "bg-danger/15 text-danger",
                    )}
                  >
                    {right ? <Check size={14} /> : <Close size={14} />}
                  </span>
                  <span className="whitespace-pre-line">
                    {i + 1}. {q.q}
                  </span>
                </p>
                <ul className="mt-3 space-y-2 pl-9 text-[15px]">
                  {q.options.map((opt, j) => (
                    <li
                      key={j}
                      className={cx(
                        j === result.answers[i] ? "font-medium text-success" : j === answers[i] ? "text-danger line-through" : "text-muted",
                      )}
                    >
                      {opt}
                      {j === result.answers[i] && <span className="sr-only"> (correct answer)</span>}
                      {j === answers[i] && j !== result.answers[i] && <span className="sr-only"> (your answer)</span>}
                    </li>
                  ))}
                </ul>
              </Card>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

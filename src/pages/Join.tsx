import { useId, useMemo, useRef, useState, type FormEvent } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Selector } from "@astryxdesign/core/Selector";
import { TextArea } from "@astryxdesign/core/TextArea";
import { TextInput } from "@astryxdesign/core/TextInput";
import { NON_JOINABLE_GROUPS, type SignupInput } from "@shared/types";
import { ApiError, api } from "@/lib/api";
import { useSite } from "@/lib/site";
import { usePageMeta } from "@/lib/seo";
import { cx, noStop } from "@/lib/format";
import { Socials } from "@/components/Layout";
import { ArrowRight, Check } from "@/components/icons";
import { EmptyState, PageHero, Block } from "@/components/ui";
import { QrButton } from "@/components/QrButton";
import { ShareButton } from "@/components/ShareButton";
import { EMPTY_STUDENT, STUDENT_FIELDS, studentPayload, validateStudent, type StudentField, type StudentValues } from "@/lib/student";
import { StudentFields } from "./_StudentFields";

type Field = "name" | "email" | "team" | "interests" | StudentField;
type Values = StudentValues & { name: string; email: string; team: string; interests: string };
type Errors = Partial<Record<Field, string>>;
type Status = "idle" | "submitting" | "success";

const EMPTY: Values = { name: "", email: "", team: "", interests: "", ...EMPTY_STUDENT };
const FIELDS: Field[] = ["name", "email", ...STUDENT_FIELDS, "team", "interests"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(v: Values): Errors {
  const e: Errors = validateStudent(v);
  const name = v.name.trim();
  if (name.length < 2) e.name = "Please enter your name.";
  else if (name.length > 120) e.name = "Name is too long.";
  const email = v.email.trim();
  if (!email) e.email = "Please enter your email.";
  else if (!EMAIL_RE.test(email) || email.length > 200) e.email = "Please enter a valid email address.";
  if (!v.team) e.team = "Please pick the team you'd like to join.";
  if (v.interests.trim().length > 1500) e.interests = "Keep this under 1500 characters.";
  return e;
}

/** Native attributes Astryx forwards to the <input> but does not type (maxLength, required). */
const native = (attrs: { maxLength?: number; required?: boolean }) => attrs as Record<string, unknown>;

function Success({ name }: { name: string }) {
  const { settings } = useSite();
  const first = name.trim().split(/\s+/)[0];
  return (
    <Card padding={0} className="px-6 py-12 text-center sm:px-12 sm:py-16">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success/15 text-success">
        <Check size={30} />
      </div>
      <h2 className="title mt-6">You're on the list{first ? `, ${first}` : ""}</h2>
      <p className="mx-auto mt-4 max-w-md text-muted">Thanks for signing up. Here's what happens next:</p>
      <ol className="mx-auto mt-8 max-w-md space-y-4 text-left">
        {[
          "A club lead will reach out by email or phone with orientation details.",
          "Come to the next workshop or build night. No experience needed.",
          "Pick a track and start building with a team.",
        ].map((s, i) => (
          <li key={i} className="flex gap-4">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-wash/[0.08] text-[14px] font-medium tabular-nums text-fg">
              {i + 1}
            </span>
            <span className="text-[15px] text-muted">{s}</span>
          </li>
        ))}
      </ol>
      <div className="mt-10 flex flex-col items-center gap-4">
        <p className="text-[14px] text-dim">Follow along for announcements</p>
        <Socials socials={settings.socials} className="justify-center" />
        <Button href="/events" variant="ghost" className="mt-2" label="See upcoming events" endContent={<ArrowRight size={18} />} />
      </div>
    </Card>
  );
}

export default function Join() {
  const { settings, data } = useSite();
  // Teams come from the Team page groups, so a new team shows up here automatically.
  const teams = useMemo(() => {
    const groups = (data?.team ?? []).map((m) => m.group.trim()).filter((g) => g && !NON_JOINABLE_GROUPS.includes(g));
    return [...new Set(groups)];
  }, [data]);
  // "Join" matches the Worker's title for /join (worker/seo.ts); joinHeading is the on-page h1, not the tab title.
  usePageMeta("Join",settings.joinBody || "Sign up to join Life Robo, the robotics club at FoET, University of Lucknow.");
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<Values>(EMPTY);
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [closed, setClosed] = useState(false);

  const id = (f: Field) => `${uid}-${f}`;
  // By id: Astryx puts it on the focusable element (the <input>/<textarea>, or a Selector's trigger button).
  const focusField = (f: Field) => formRef.current?.querySelector<HTMLElement>(`#${CSS.escape(id(f))}`)?.focus();

  const setField = (f: Field, value: string) => {
    setValues((v) => ({ ...v, [f]: value }));
    if (errors[f]) setErrors((er) => ({ ...er, [f]: undefined }));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === "submitting") return;
    const errs = validate(values);
    setErrors(errs);
    const firstBad = FIELDS.find((f) => errs[f]);
    if (firstBad) {
      const n = Object.keys(errs).length;
      setMessage(`Please fix ${n} ${n === 1 ? "field" : "fields"} highlighted below.`);
      focusField(firstBad);
      return;
    }
    setStatus("submitting");
    setMessage("Sending your sign-up…");
    const body: SignupInput = {
      name: values.name.trim(),
      email: values.email.trim(),
      ...studentPayload(values),
      team: values.team,
      interests: values.interests.trim(),
      website,
    };
    try {
      await api<{ ok: true }>("/api/signup", { method: "POST", body: JSON.stringify(body) });
      setStatus("success");
      setMessage("Sign-up received. Welcome to Life Robo.");
    } catch (err) {
      setStatus("idle");
      if (err instanceof ApiError && err.status === 400 && err.issues?.length) {
        const mapped: Errors = {};
        for (const issue of err.issues) {
          const key = (Array.isArray(issue.path) ? issue.path[0] : issue.path?.split(".")[0]) as Field | undefined;
          if (key && FIELDS.includes(key) && !mapped[key]) mapped[key] = issue.message;
        }
        setErrors(mapped);
        const first = FIELDS.find((f) => mapped[f]);
        setMessage(first ? "Please check the highlighted fields." : err.message);
        if (first) focusField(first);
      } else if (err instanceof ApiError && err.status === 429) {
        setMessage("Too many sign-ups from your network in the last hour. Please try again a little later.");
      } else if (err instanceof ApiError && err.status === 403) {
        setClosed(true);
        setMessage("Sign-ups have just closed. Follow us to hear when they reopen.");
      } else {
        setMessage(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      }
    }
  };

  const fieldProps = (f: Field) => ({
    id: id(f),
    htmlName: f,
    value: values[f],
    onChange: (v: string) => setField(f, v),
    status: errors[f] ? { type: "error" as const, message: errors[f] } : undefined,
    isReadOnly: status === "submitting",
    width: "100%",
  });

  const isClosed = !settings.joinOpen || closed;
  const submitting = status === "submitting";

  return (
    <>
      <PageHero eyebrow="Membership" title={noStop(settings.joinHeading) || "Join Life Robo"} intro={settings.joinBody || undefined} figure="lockers" figureTone="accent" />
      <section className="container-x pb-24 md:pb-32" aria-label="Sign-up">
        <div className="mx-auto max-w-2xl">
          <p role="status" aria-live="polite" className={cx(message && status !== "success" ? "mb-6 rounded-2xl border border-line bg-elev px-5 py-4 text-[15px] text-fg" : "sr-only")}>
            {message}
          </p>
          {status === "success" ? (
            <Block>
              <Success name={values.name} />
            </Block>
          ) : isClosed ? (
            <EmptyState
              title="Sign-ups are closed right now"
              body="We open recruitment at the start of each semester. Follow us to hear the moment it reopens."
              instagram={settings.socials?.instagram}
              figure="padlock"
              action={
                <Button href="/events" variant="ghost" label="See events" />
              }
            />
          ) : (
            <Block>
              <form ref={formRef} onSubmit={onSubmit} noValidate aria-busy={submitting}>
                <Card padding={0} className="space-y-6 p-6 sm:p-10">
                  <div className="grid gap-6 sm:grid-cols-2">
                    <TextInput label="Full name" type="text" autoComplete="name" {...native({ maxLength: 120, required: true })} {...fieldProps("name")} />
                    <TextInput
                      label="Email"
                      type="email"
                      autoComplete="email"
                      inputMode="email"
                      {...native({ maxLength: 200, required: true })}
                      {...fieldProps("email")}
                    />
                    <StudentFields uid={uid} values={values} errors={errors} onChange={setField} disabled={submitting} />
                    <div className="min-w-0 sm:col-span-2">
                      <Selector
                        label="Team you're interested in"
                        placeholder="Select a team"
                        options={[...teams, "Not sure yet"]}
                        {...fieldProps("team")}
                      />
                    </div>
                  </div>
                  <div>
                    <TextArea
                      label="What are you interested in?"
                      isOptional
                      rows={4}
                      htmlMaxLength={1500}
                      {...fieldProps("interests")}
                      aria-describedby={errors.interests ? undefined : `${id("interests")}-hint`}
                    />
                    {!errors.interests && (
                      <p id={`${id("interests")}-hint`} className="mt-2 text-[13px] text-dim">
                        Robotics, embedded, AI, design, events: anything goes.
                      </p>
                    )}
                  </div>

                  {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
                  <div aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
                    <label htmlFor={`${uid}-website`}>Website</label>
                    <input
                      id={`${uid}-website`}
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>

                  <div className="flex flex-col-reverse gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-[13px] text-dim">We only use your details to contact you about the club.</p>
                    <Button
                      type="submit"
                      variant="primary"
                      className="min-w-[160px]"
                      label={submitting ? "Sending…" : "Sign me up"}
                      isLoading={submitting}
                      endContent={<ArrowRight size={18} />}
                    />
                  </div>
                </Card>
              </form>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <span className="text-[14px] text-dim">Bring a friend</span>
                <ShareButton
                  title="Join Life Robo"
                  text="Join Life Robo, the robotics club at FoET, University of Lucknow."
                  url={`${window.location.origin}/join`}
                />
                <QrButton path="/join" title="Join Life Robo" fileName="life-robo-join" />
              </div>
            </Block>
          )}
        </div>
      </section>
    </>
  );
}

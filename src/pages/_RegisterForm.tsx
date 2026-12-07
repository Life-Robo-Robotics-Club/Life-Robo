import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { TextArea } from "@astryxdesign/core/TextArea";
import { TextInput } from "@astryxdesign/core/TextInput";
import type { ClubEvent, RegistrationInput } from "@shared/types";
import { ApiError, api } from "@/lib/api";
import { ArrowRight, Check } from "@/components/icons";
import { EMPTY_STUDENT, STUDENT_FIELDS, studentPayload, validateStudent, type StudentField, type StudentValues } from "@/lib/student";
import { StudentFields } from "./_StudentFields";

type Field = "name" | "email" | "expectations" | StudentField;
type Values = StudentValues & { name: string; email: string; expectations: string };
type Errors = Partial<Record<Field, string>>;

const FIELDS: Field[] = ["name", "email", ...STUDENT_FIELDS, "expectations"];
const EMPTY: Values = { name: "", email: "", expectations: "", ...EMPTY_STUDENT };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(v: Values): Errors {
  const e: Errors = validateStudent(v);
  if (v.name.trim().length < 2) e.name = "Please enter your name.";
  if (!EMAIL_RE.test(v.email.trim())) e.email = "Please enter a valid email address.";
  if (v.expectations.trim().length > 1000) e.expectations = "Keep this under 1000 characters.";
  return e;
}

/** Native attributes Astryx forwards to the <input> but does not type (maxLength, required). */
const native = (attrs: { maxLength?: number; required?: boolean }) => attrs as Record<string, unknown>;

/** On-site registration for one event. Confirmation goes out by email from the Worker. */
export function RegisterForm({ event, aside }: { event: ClubEvent; aside?: ReactNode }) {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<Values>(EMPTY);
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [done, setDone] = useState<{ emailed: boolean } | null>(null);

  const id = (f: Field) => `${uid}-${f}`;
  const setField = (f: Field, value: string) => {
    setValues((v) => ({ ...v, [f]: value }));
    if (errors[f]) setErrors((er) => ({ ...er, [f]: undefined }));
  };
  // By id: Astryx puts it on the focusable element (the <input>/<textarea>, or a Selector's trigger button).
  const focus = (f: Field) => formRef.current?.querySelector<HTMLElement>(`#${CSS.escape(id(f))}`)?.focus();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const errs = validate(values);
    setErrors(errs);
    const bad = FIELDS.find((f) => errs[f]);
    if (bad) {
      setMessage("Please check the highlighted fields.");
      focus(bad);
      return;
    }
    setBusy(true);
    setMessage("");
    const body: RegistrationInput = {
      name: values.name.trim(),
      email: values.email.trim(),
      ...studentPayload(values),
      expectations: values.expectations.trim(),
      website,
    };
    try {
      const res = await api<{ ok: true; emailed?: boolean }>(`/api/events/${encodeURIComponent(event.slug)}/register`, {
        method: "POST",
        body: JSON.stringify(body),
      });
      setDone({ emailed: res.emailed !== false });
    } catch (err) {
      if (err instanceof ApiError && err.status === 400 && err.issues?.length) {
        const mapped: Errors = {};
        for (const issue of err.issues) {
          const key = (Array.isArray(issue.path) ? issue.path[0] : issue.path?.split(".")[0]) as Field | undefined;
          if (key && FIELDS.includes(key) && !mapped[key]) mapped[key] = issue.message;
        }
        setErrors(mapped);
        const first = FIELDS.find((f) => mapped[f]);
        setMessage("Please check the highlighted fields.");
        if (first) focus(first);
      } else {
        setMessage(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      }
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <Card padding={0} className="flex gap-4 p-6" role="status">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-success/15 text-success">
          <Check size={20} />
        </span>
        <div>
          <p className="text-[19px] font-semibold">You're registered.</p>
          <p className="mt-1 text-[15px] text-muted">
            {done.emailed
              ? `We've sent a confirmation to ${values.email.trim()}. Check your spam folder if it isn't there in a few minutes.`
              : "Your spot is saved. Just give your name at the desk when you arrive."}{" "}
            Attendance is taken at the venue, and everyone marked present gets a certificate by email.
          </p>
        </div>
      </Card>
    );
  }

  const props = (f: Field) => ({
    id: id(f),
    htmlName: f,
    value: values[f],
    onChange: (v: string) => setField(f, v),
    isReadOnly: busy,
    status: errors[f] ? { type: "error" as const, message: errors[f] } : undefined,
    width: "100%",
  });

  return (
    <form ref={formRef} onSubmit={submit} noValidate aria-busy={busy} aria-labelledby={`${uid}-title`}>
      <Card padding={0} className="space-y-5 p-6 sm:p-8">
        <div>
          <h2 id={`${uid}-title`} className="text-[21px] font-semibold tracking-tight">
            Register for this event
          </h2>
          <p className="mt-1 text-[14px] text-dim">Free. You'll get a confirmation email, and a certificate after you attend.</p>
        </div>
        {message && (
          <p role="alert" className="rounded-2xl border border-line bg-elev-2 px-4 py-3 text-[15px]">
            {message}
          </p>
        )}
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="min-w-0">
            <TextInput
              label="Full name"
              type="text"
              autoComplete="name"
              {...native({ maxLength: 120, required: true })}
              {...props("name")}
              aria-describedby={errors.name ? undefined : `${id("name")}-hint`}
            />
            {!errors.name && (
              <p id={`${id("name")}-hint`} className="mt-2 text-[13px] text-dim">
                As it should appear on your certificate.
              </p>
            )}
          </div>
          <TextInput
            label="Email"
            type="email"
            autoComplete="email"
            inputMode="email"
            {...native({ maxLength: 200, required: true })}
            {...props("email")}
          />
          <StudentFields uid={uid} values={values} errors={errors} onChange={setField} disabled={busy} />
          <div className="min-w-0 sm:col-span-2">
            <TextArea
              label="Minimum expectations"
              isOptional
              rows={3}
              htmlMaxLength={1000}
              placeholder="What do you want to get out of this session at the very least?"
              {...props("expectations")}
            />
          </div>
        </div>
        {/* Honeypot */}
        <div aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
          <label htmlFor={`${uid}-website`}>Website</label>
          <input id={`${uid}-website`} type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button
            type="submit"
            variant="primary"
            className="w-full sm:w-auto"
            label={busy ? "Registering…" : "Register"}
            isLoading={busy}
            endContent={<ArrowRight size={18} />}
          />
          {aside}
        </div>
      </Card>
    </form>
  );
}

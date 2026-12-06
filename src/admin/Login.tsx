import { useEffect, useId, useRef, useState } from "react";
import { Badge } from "@/components/Brand";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ApiError, adminApi } from "./adminApi";
import { Spinner } from "./ui";

interface SignInRole {
  key: string;
  name: string;
}

// What each role opens, shown under its name so people pick the right one.
const ROLE_HINTS: Record<string, string> = {
  developer: "Everything, including roles and passwords",
  "core-team": "Every section except roles",
  "photos-events": "Events, photos, attendance and quizzes",
  blogging: "Blog posts and the media library",
};

const LAST_ROLE = "lr-admin-role";

export default function Login({ onSuccess, expired }: { onSuccess: () => void; expired?: boolean }) {
  const id = useId();
  const passwordRef = useRef<HTMLInputElement>(null);
  const [roles, setRoles] = useState<SignInRole[] | null>(null);
  const [rolesError, setRolesError] = useState(false);
  const [role, setRole] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ message: string; locked?: boolean } | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    adminApi
      .get<{ items: SignInRole[] }>("/api/admin/login-roles", ctrl.signal)
      .then(({ items }) => {
        setRoles(items);
        let last = "";
        try {
          last = localStorage.getItem(LAST_ROLE) ?? "";
        } catch {
          /* storage blocked */
        }
        const pick = items.find((r) => r.key === last) ?? (items.length === 1 ? items[0] : undefined);
        if (pick) setRole(pick.key);
      })
      .catch((err) => {
        if (!ctrl.signal.aborted) setRolesError(true);
        return err;
      });
    return () => ctrl.abort();
  }, []);

  const roleName = roles?.find((r) => r.key === role)?.name ?? "";

  const choose = (key: string) => {
    setRole(key);
    setError(null);
    requestAnimationFrame(() => passwordRef.current?.focus());
  };

  const submit = async (e: { preventDefault(): void }) => {
    e.preventDefault();
    if (!role || !password || busy) return;
    setBusy(true);
    setError(null);
    try {
      await adminApi.post("/api/admin/login", { role, password });
      try {
        localStorage.setItem(LAST_ROLE, role);
      } catch {
        /* storage blocked */
      }
      onSuccess();
    } catch (err) {
      if (err instanceof ApiError && err.status === 429) {
        setError({ message: err.message || "Too many attempts. Try again in 15 minutes.", locked: true });
      } else if (err instanceof ApiError && err.status === 401) {
        setError({ message: `That isn't the ${roleName || "role"} password. Try again.` });
      } else {
        setError({ message: err instanceof Error ? err.message : "Couldn't sign in." });
      }
      setPassword("");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-canvas px-4 py-12">
      <div className="tech-grid mask-fade-b pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
      <ThemeToggle className="absolute right-3 top-3 z-10" />
      <div className="relative w-full max-w-[380px]">
        <div className="mb-8 flex flex-col items-center text-center">
          <Badge size={72} />
          <h1 className="mt-5 text-[26px] font-semibold tracking-[-0.02em]">Life Robo Admin</h1>
          <p className="mt-1 text-[15px] text-muted">Pick your role, then enter its password</p>
        </div>
        <form onSubmit={submit} className="rounded-[22px] border border-line bg-elev p-5 shadow-2xl sm:p-6" noValidate>
          {expired && !error && (
            <p className="mb-4 rounded-xl bg-warn/10 px-3 py-2 text-[14px] text-warn" role="status">
              Your session expired. Please sign in again.
            </p>
          )}
          <fieldset disabled={busy}>
            <legend className="label">Your role</legend>
            {!roles && !rolesError && (
              <div className="space-y-2" aria-hidden="true">
                <div className="skeleton h-[60px] rounded-xl" />
                <div className="skeleton h-[60px] rounded-xl" />
              </div>
            )}
            {rolesError && (
              <p className="rounded-xl bg-danger/10 px-3 py-2 text-[14px] text-danger-fg" role="alert">
                Couldn't load the roles. Check your connection and reload the page.
              </p>
            )}
            {roles && (
              <div className="space-y-2">
                {roles.map((r) => (
                  <label
                    key={r.key}
                    className={`flex min-h-[60px] cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors ${
                      role === r.key ? "border-accent bg-accent/5" : "border-line hover:border-line-strong"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`${id}-role`}
                      value={r.key}
                      checked={role === r.key}
                      onChange={() => choose(r.key)}
                      className="size-4 shrink-0 accent-[var(--color-accent)]"
                    />
                    <span className="min-w-0">
                      <span className="block text-[15px] font-medium">{r.name}</span>
                      {ROLE_HINTS[r.key] && <span className="block text-[13px] text-muted">{ROLE_HINTS[r.key]}</span>}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </fieldset>
          <label htmlFor={id} className="label mt-5">
            {roleName ? `${roleName} password` : "Password"}
          </label>
          <div className="relative">
            <input
              id={id}
              type={show ? "text" : "password"}
              ref={passwordRef}
              autoComplete="current-password"
              required
              className={`field !min-h-[44px] pr-16 ${error && !error.locked ? "border-danger" : ""}`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${id}-err` : undefined}
              disabled={busy || !role}
              placeholder={role ? undefined : "Choose a role first"}
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-[13px] text-accent hover:bg-overlay/5"
              aria-pressed={show}
              aria-label={show ? "Hide password" : "Show password"}
            >
              {show ? "Hide" : "Show"}
            </button>
          </div>
          {error && (
            <div
              id={`${id}-err`}
              role="alert"
              className={`mt-3 rounded-xl px-3 py-2 text-[14px] ${error.locked ? "bg-warn/10 text-warn" : "bg-danger/10 text-danger-fg"}`}
            >
              {error.locked && <strong className="block">Sign-in temporarily locked</strong>}
              {error.message}
            </div>
          )}
          <button type="submit" className="btn btn-primary mt-5 w-full" disabled={busy || !role || !password}>
            {busy && <Spinner size={16} />}
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <p className="mt-6 text-center text-[13px] text-dim">
          <a href="/" className="hover:text-fg">
            ← Back to the site
          </a>
        </p>
      </div>
    </main>
  );
}

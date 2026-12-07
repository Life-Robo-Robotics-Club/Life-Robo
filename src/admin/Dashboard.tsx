import type { ReactNode } from "react";
import { Link } from "react-router";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import type { Alert, ClubEvent, GalleryImage, Signup, TeamMember } from "@shared/types";
import { fmtDate } from "@/lib/format";
import { ArrowRight, Plus } from "@/components/icons";
import { Skeleton } from "@/components/ui";
import { useAccess } from "./access";
import { useAdminData } from "./hooks";
import { AlertStrip } from "./AlertPreview";
import { PageHeader } from "./ui";
import { countSince, pickLiveAlert } from "./utils";

type L<T> = { items: T[] };

function Stat({ label, value, sub, to, loading }: { label: string; value: ReactNode; sub?: ReactNode; to: string; loading: boolean }) {
  return (
    <Link to={to} className="group block h-full rounded-2xl">
      <Card padding={0} className="flex h-full flex-col rounded-2xl p-4 transition-colors group-hover:border-line-strong sm:p-5">
        <span className="text-[13px] font-medium text-muted">{label}</span>
        {loading ? (
          <div role="status" aria-label="Loading" className="mt-2">
            <Skeleton className="h-9 w-16 !rounded-md" />
          </div>
        ) : (
          <span className="mt-1 text-[34px] font-semibold leading-tight tracking-[-0.02em] tabular-nums">{value}</span>
        )}
        <span className="mt-1 min-h-[1.25rem] text-[13px] text-dim">{loading ? "" : sub}</span>
      </Card>
    </Link>
  );
}

export default function Dashboard() {
  // Each role sees only the numbers, cards and shortcuts for the sections it can open.
  const { can, me } = useAccess();
  const events = useAdminData<L<ClubEvent>>(can("events") ? "/api/admin/events" : null);
  const signups = useAdminData<L<Signup>>(can("signups") ? "/api/admin/signups" : null);
  const team = useAdminData<L<TeamMember>>(can("team") ? "/api/admin/team" : null);
  const gallery = useAdminData<L<GalleryImage>>(can("gallery") ? "/api/admin/gallery" : null);
  const alerts = useAdminData<L<Alert>>(can("alerts") ? "/api/admin/alerts" : null);
  const stats = [can("events"), can("signups"), can("team"), can("gallery")].filter(Boolean).length;

  const ev = events.data?.items ?? [];
  const upcoming = ev.filter((e) => e.status === "upcoming");
  const nextEvent = upcoming.slice().sort((a, b) => a.startsAt.localeCompare(b.startsAt))[0];
  const su = signups.data?.items ?? [];

  const recent = countSince(su, 7);
  const tm = team.data?.items ?? [];
  const gl = gallery.data?.items ?? [];
  const live = alerts.data ? pickLiveAlert(alerts.data.items) : null;
  const failed = [events, signups, team, gallery].some((d) => d.error && !d.data);

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle={`Signed in as ${me?.role.name ?? "admin"}. Here's what you can work on.`}
        actions={
          <>
            {can("events") && (
              <Button href="/admin/events/new" variant="primary" size="sm" icon={<Plus size={16} />} label="New event" />
            )}
            {!can("events") && can("blog") && (
              <Button href="/admin/blog/new" variant="primary" size="sm" icon={<Plus size={16} />} label="New blog post" />
            )}
            {can("alerts") && (
              <Button href="/admin/alerts" variant="ghost" size="sm" label="Edit alert banner" />
            )}
          </>
        }
      />
      {failed && (
        <p role="alert" className="mb-4 rounded-xl bg-danger/10 px-4 py-3 text-[14px] text-danger-fg">
          Some numbers couldn't be loaded. Refresh to try again.
        </p>
      )}
      {stats > 0 && (
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {can("events") && (
        <Stat
          label="Upcoming events"
          value={upcoming.length}
          sub={`${ev.length - upcoming.length} past`}
          to="/admin/events"
          loading={events.loading && !events.data}
        />
        )}
        {can("signups") && <Stat label="Signups" value={su.length} sub={`${recent} in the last 7 days`} to="/admin/signups" loading={signups.loading && !signups.data} />}
        {can("team") && (
        <Stat
          label="Team"
          value={tm.length}
          sub={`${tm.filter((t) => t.active).length} shown on site`}
          to="/admin/team"
          loading={team.loading && !team.data}
        />
        )}
        {can("gallery") && (
        <Stat
          label="Gallery"
          value={gl.length}
          sub={`${gl.filter((g) => g.featured).length} featured`}
          to="/admin/gallery"
          loading={gallery.loading && !gallery.data}
        />
        )}
      </div>
      )}

      {(can("alerts") || can("events")) && (
      <div className={stats > 0 ? "mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2" : "grid grid-cols-1 gap-6 lg:grid-cols-2"}>
        {can("alerts") && (
        <Card padding={0} role="region" className="rounded-2xl p-4 sm:p-5" aria-labelledby="dash-alert">
          <div className="mb-3 flex items-baseline justify-between gap-2">
            <h2 id="dash-alert" className="text-[15px] font-semibold">
              Alert banner
            </h2>
            <Link to="/admin/alerts" className="inline-flex items-center gap-1 text-[14px] text-accent hover:underline">
              Manage <ArrowRight size={14} />
            </Link>
          </div>
          {alerts.loading && !alerts.data ? (
            <Skeleton className="h-12 w-full" />
          ) : live ? (
            <AlertStrip message={live.message} linkLabel={live.linkLabel} linkUrl={live.linkUrl} image={live.image} tone={live.tone} />
          ) : (
            <p className="text-[14px] text-muted">No alert is live, so the site shows the default “Join” strip while sign-ups are open.</p>
          )}
        </Card>
        )}
        {can("events") && (
        <Card padding={0} role="region" className="rounded-2xl p-4 sm:p-5" aria-labelledby="dash-next">
          <div className="mb-3 flex items-baseline justify-between gap-2">
            <h2 id="dash-next" className="text-[15px] font-semibold">
              Next event
            </h2>
            <Link to="/admin/events" className="inline-flex items-center gap-1 text-[14px] text-accent hover:underline">
              All events <ArrowRight size={14} />
            </Link>
          </div>
          {events.loading && !events.data ? (
            <Skeleton className="h-12 w-full" />
          ) : nextEvent ? (
            <Link to={`/admin/events/${nextEvent.id}`} className="block rounded-xl p-2 -m-2 hover:bg-wash/[0.04]">
              <p className="text-[16px] font-medium">{nextEvent.title}</p>
              <p className="text-[14px] text-muted">
                {fmtDate(nextEvent.startsAt, { weekday: "short" })}
                {nextEvent.venue ? ` · ${nextEvent.venue}` : ""}
                {!nextEvent.published ? " · Draft" : ""}
              </p>
            </Link>
          ) : (
            <p className="text-[14px] text-muted">
              Nothing scheduled.{" "}
              <Link to="/admin/events/new" className="text-accent underline underline-offset-2">
                Create an event
              </Link>
            </p>
          )}
        </Card>
        )}
      </div>
      )}

      <section className="mt-8" aria-labelledby="dash-quick">
        <h2 id="dash-quick" className="mb-2 px-1 text-[15px] font-semibold">
          Quick actions
        </h2>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {(
            [
              { to: "/admin/events/new", label: "New event", section: "events" },
              { to: "/admin/alerts", label: "Edit alert banner", section: "alerts" },
              { to: "/admin/gallery", label: "Upload gallery photos", section: "gallery" },
              { to: "/admin/attendance", label: "Take attendance", section: "attendance" },
              { to: "/admin/blog/new", label: "Write a blog post", section: "blog" },
              { to: "/admin/media", label: "Open the media library", section: "media" },
              { to: "/admin/content", label: "Edit home page content", section: "content" },
              { to: "/admin/signups", label: "Export signups", section: "signups" },
              { to: "/admin/roles", label: "Manage roles and passwords", section: "developer" },
            ] as const
          )
            .filter((a) => can(a.section))
            .map((a) => (
            <Link
              key={a.to + a.label}
              to={a.to}
              className="flex min-h-[48px] items-center justify-between rounded-xl border border-line bg-elev px-4 text-[15px] hover:border-line-strong"
            >
              {a.label} <ArrowRight size={16} className="text-dim" />
            </Link>
            ))}
        </div>
      </section>
    </div>
  );
}

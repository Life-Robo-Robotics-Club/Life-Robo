import { useMemo } from "react";
import { Link } from "react-router";
import type { ClubEvent, ListResponse } from "@shared/types";
import { useApi } from "@/lib/useApi";
import { useSite } from "@/lib/site";
import { usePageMeta } from "@/lib/seo";
import { fmtDate, fmtTime, partNo, safeHref } from "@/lib/format";
import { ArrowRight, ArrowUpRight, Calendar, Clock, Instagram, LinkedIn, Pin } from "@/components/icons";
import { Block, CardSkeletons, EmptyState, Enter, ErrorState, Img, SmartLink } from "@/components/ui";
import { Figure } from "@/components/Figure";
import { ImageGrid } from "./_shared";

const linkIcon = (label: string) => (/insta/i.test(label) ? Instagram : /linked/i.test(label) ? LinkedIn : ArrowUpRight);

function SessionRow({ event }: { event: ClubEvent }) {
  const upcoming = event.status === "upcoming";
  return (
    <Link
      to={`/events/${event.slug}`}
      className="card group grid gap-0 transition-colors hover:border-line-strong md:grid-cols-12"
    >
      <div className="relative md:col-span-4">
        <Img src={event.cover} alt={event.coverAlt || event.title} aspect="4/3" className="h-full" />
        {upcoming && (
          <span className="absolute right-4 top-4 rounded-full bg-accent-strong px-3 py-1 text-[12px] font-medium text-white">Upcoming</span>
        )}
      </div>
      <div className="flex flex-col p-6 sm:p-8 md:col-span-8">
        <p className="part-no">{partNo("WS", event.id)}</p>
        <h3 className="mt-2 text-[22px] font-medium leading-tight tracking-tight md:text-[26px]">{event.title.replace(/^Vortex\s+/i, "")}</h3>
        {event.summary && <p className="mt-3 text-[15px] text-muted md:text-[17px]">{event.summary}</p>}
        <ul className="mt-auto flex flex-wrap gap-x-6 gap-y-2 pt-6 text-[14px] text-dim">
          <li className="flex items-center gap-2">
            <Calendar size={16} /> {fmtDate(event.startsAt)}
          </li>
          <li className="flex items-center gap-2">
            <Clock size={16} /> {fmtTime(event.startsAt)} IST
          </li>
          {event.venue && (
            <li className="flex items-center gap-2">
              <Pin size={16} /> {event.venue}
            </li>
          )}
        </ul>
        <span className="mt-6 inline-flex items-center gap-1 text-[15px] font-medium text-accent">
          {upcoming && event.registrationOpen ? "Register" : "Read more"} <ArrowRight size={16} />
        </span>
      </div>
    </Link>
  );
}

export default function Vortex() {
  const { settings } = useSite();
  const name = settings.seriesName || "Vortex";
  const key = settings.seriesKey || "vortex";
  usePageMeta(name, settings.seriesTagline ? `${name}: ${settings.seriesTagline}. The robotics workshop series by ${settings.shortName}.` : undefined);
  const { data, error, loading, retry } = useApi<ListResponse<ClubEvent>>(`/api/events?series=${encodeURIComponent(key)}`);

  const events = useMemo(() => data?.items ?? [], [data]);
  const next = events.find((e) => e.status === "upcoming");
  const done = events.filter((e) => e.status !== "upcoming").length;
  const photos = useMemo(() => {
    const all = [...settings.seriesImages, ...events.flatMap((e) => e.images)].filter(Boolean);
    return Array.from(new Set(all));
  }, [settings.seriesImages, events]);
  const paragraphs = settings.seriesBody.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const links = settings.seriesLinks.filter((l) => safeHref(l.url));

  return (
    <>
      <header className="flex min-h-[88svh] items-center pb-16 pt-32 md:pt-40">
        <div className="container-x text-center">
          <Enter>
            <Figure name="turntable" tone="violet" width={160} className="mx-auto mb-6" />
            <p className="eyebrow mb-6">{settings.shortName} presents</p>
            <h1 className="font-vortex vortex-word text-[clamp(3.5rem,17vw,13rem)] font-semibold leading-[0.9] tracking-[0.06em]">
              {name.toUpperCase()}
            </h1>
            {settings.seriesTagline && (
              <p className="font-vortex mt-6 text-[clamp(0.875rem,2.2vw,1.125rem)] tracking-[0.04em] text-muted">
                {settings.seriesTagline}
              </p>
            )}
            <p className="mx-auto mt-8 max-w-2xl text-lg text-fg/85 md:text-xl">
              The robotics workshop series by {settings.shortName}. One idea per session, worked through from the basics to something you can build.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              {next ? (
                <>
                  <Link to={`/events/${next.slug}`} className="btn btn-primary">
                    Next: {fmtDate(next.startsAt)} <ArrowRight size={18} />
                  </Link>
                  <a href="#sessions" className="btn btn-ghost">
                    See the sessions
                  </a>
                </>
              ) : (
                <a href="#sessions" className="btn btn-primary">
                  See the sessions <ArrowRight size={18} />
                </a>
              )}
            </div>
            {events.length > 0 && (
              <dl className="mx-auto mt-14 grid max-w-xl grid-cols-3 gap-4 text-center">
                <div>
                  <dt className="eyebrow">Sessions</dt>
                  <dd className="font-vortex mt-2 text-[28px] font-medium tabular-nums md:text-[36px]">{done}</dd>
                </div>
                <div>
                  <dt className="eyebrow">Photos</dt>
                  <dd className="font-vortex mt-2 text-[28px] font-medium tabular-nums md:text-[36px]">{photos.length}</dd>
                </div>
                <div>
                  <dt className="eyebrow">Next</dt>
                  <dd className="font-vortex mt-2 text-[28px] font-medium tabular-nums md:text-[36px]">{next ? fmtDate(next.startsAt, { year: undefined }) : "Soon"}</dd>
                </div>
              </dl>
            )}
          </Enter>
        </div>
      </header>

      {paragraphs.length > 0 && (
        <section className="container-x pb-20 md:pb-28" aria-labelledby="vortex-about">
          <Block className="grid gap-8 md:grid-cols-12 md:gap-14">
            <h2 id="vortex-about" className="title md:col-span-4">
              What is <span className="font-vortex text-violet">{name}</span>?
            </h2>
            <div className="space-y-5 text-[17px] leading-relaxed text-fg/85 md:col-span-8">
              {paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </Block>
        </section>
      )}

      <section id="sessions" className="container-x scroll-mt-24 pb-20 md:pb-28" aria-labelledby="vortex-sessions">
        <Block>
          <h2 id="vortex-sessions" className="title mb-8 md:mb-10">
            The sessions
          </h2>
        </Block>
        {loading ? (
          <CardSkeletons count={2} aspect="4/3" />
        ) : error ? (
          <ErrorState error={error} onRetry={retry} />
        ) : events.length === 0 ? (
          <EmptyState title="First session announced soon" body={`Follow ${name} on Instagram and LinkedIn for the date.`} figure="plot" />
        ) : (
          <ol className="space-y-5">
            {events.map((e) => (
              <Block as="li" key={e.id}>
                <SessionRow event={e} />
              </Block>
            ))}
          </ol>
        )}
      </section>

      {photos.length > 0 && (
        <section className="container-x pb-20 md:pb-28" aria-labelledby="vortex-photos">
          <Block>
            <h2 id="vortex-photos" className="title mb-8 md:mb-10">
              From the room
            </h2>
          </Block>
          <ImageGrid images={photos} title={name} />
        </section>
      )}

      <section className="container-x pb-24 md:pb-32">
        <Block className="card p-8 text-center sm:p-12">
          <div>
            <p className="eyebrow">Be in the next one</p>
            <h2 className="title mx-auto mt-4 max-w-xl">Open to every branch and year, no experience needed</h2>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to="/join" className="btn btn-primary">
                Join {settings.shortName} <ArrowRight size={18} />
              </Link>
              <Link to="/events" className="btn btn-ghost">
                All events
              </Link>
            </div>
            {links.length > 0 && (
              <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[15px]">
                {links.map((l) => {
                  const Icon = linkIcon(l.label);
                  return (
                    <li key={l.url}>
                      <SmartLink href={l.url} className="link" ariaLabel={`${name} on ${l.label}`}>
                        <Icon size={16} /> {l.label}
                      </SmartLink>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </Block>
      </section>
    </>
  );
}

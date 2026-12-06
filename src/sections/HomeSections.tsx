/*
  Home page sections. Each export is self-contained (reads from useSite) so sections can be
  reordered, restyled, or swapped independently as new design references arrive.
*/
import { useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router";
import { useReducedMotion } from "motion/react";
import { useSite } from "@/lib/site";
import { cx, fmtDate, fmtTime, noStop, partNo, safeHref } from "@/lib/format";
import { EventCard, PostCard, ProjectCard } from "@/components/Cards";
import { EmptyState, Img, Block, SectionHeader, SmartLink } from "@/components/ui";
import { ArrowRight, Calendar, ChevronLeft, ChevronRight, Clock, Pin } from "@/components/icons";

const MoreLink = ({ to, children }: { to: string; children: string }) => (
  <Link to={to} className="link text-[17px]">
    {children} <ArrowRight size={16} />
  </Link>
);

/* ---------- Alert card (larger home version of the banner, only when the alert has an image) ---------- */
export function AlertCard() {
  const { data } = useSite();
  const a = data?.alert;
  if (!a || !a.image) return null;
  const href = safeHref(a.linkUrl);
  return (
    <section className="container-x -mt-4 mb-8 md:mb-16" aria-label="Club announcement">
      <Block className="card grid items-center gap-0 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <Img src={a.image} alt={a.linkLabel || a.message} aspect="4/3" />
        <div className="p-7 md:p-10">
          <p className="eyebrow">Announcement</p>
          <p className="title mt-3">{a.message}</p>
          {href && (
            <SmartLink href={href} className="btn btn-primary mt-6">
              {a.linkLabel || "Learn more"} <ArrowRight size={18} />
            </SmartLink>
          )}
        </div>
      </Block>
    </section>
  );
}

/* ---------- Stats: four quiet figures (the looping marquee only repeated the track names shown below) ---------- */
export function Stats() {
  const { settings } = useSite();
  if (!settings.stats.length) return null;
  return (
    <section aria-label="Club at a glance" className="border-y border-line bg-ink">
      <dl className="container-x grid grid-cols-2 gap-x-4 gap-y-8 py-12 md:grid-cols-4 md:py-16">
        {settings.stats.map((s, i) => (
          <div key={i} className="flex flex-col-reverse">
            <dt className="mt-2 text-[15px] text-muted">{s.label}</dt>
            <dd className="text-[clamp(2rem,4vw,3rem)] font-medium leading-none tracking-[-0.03em] tabular-nums text-fg">{s.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/* ---------- Statement: big tagline, short blue bar, about copy ---------- */
export function Statement() {
  const { settings } = useSite();
  return (
    <section id="about" className="scroll-mt-20 py-24 md:py-32" aria-labelledby="about-title">
      <div className="container-x grid gap-12 md:grid-cols-12">
        <Block className="md:col-span-7">
          <p className="eyebrow">About Life Robo</p>
          <h2 id="about-title" className="mt-4 text-balance text-[clamp(2.5rem,6vw,5rem)] font-medium leading-[1] tracking-[-0.03em]">
            {noStop(settings.tagline)}
          </h2>
          <span className="mt-8 block h-1 w-16 rounded-full bg-accent" aria-hidden="true" />
        </Block>
        <Block className="md:col-span-5 md:pt-14">
          <p className="text-[clamp(1.25rem,2vw,1.5rem)] font-medium leading-snug tracking-tight text-fg">{noStop(settings.aboutHeading)}</p>
          {settings.aboutBody && <p className="mt-5 whitespace-pre-line text-[17px] leading-relaxed text-muted md:text-[19px]">{settings.aboutBody}</p>}
        </Block>
        {settings.aboutImage && (
          <Block className="md:col-span-12">
            <Img src={settings.aboutImage} alt="Life Robo members at a club session" aspect="21/9" className="rounded-[20px]" />
          </Block>
        )}
      </div>
    </section>
  );
}

/* ---------- Vision / mission glass card (blue → maroon) ---------- */
export function VisionCard() {
  const { settings } = useSite();
  if (!settings.vision && !settings.mission) return null;
  return (
    <section className="pb-24 md:pb-32" aria-labelledby="vision-title">
      <div className="container-x">
        <Block className="card p-8 sm:p-12 md:p-16">
          <div className="grid gap-10 md:grid-cols-2 md:gap-16">
            {settings.vision && (
              <div>
                <p className="eyebrow">Our vision</p>
                <h2 id="vision-title" className="mt-4 text-[clamp(1.6rem,3vw,2.5rem)] font-medium leading-[1.1] tracking-[-0.02em] text-fg">{noStop(settings.vision)}</h2>
              </div>
            )}
            {settings.mission && (
              <div className={cx(!settings.vision && "md:col-span-2")}>
                <p className="eyebrow">Our mission</p>
                {!settings.vision && <h2 id="vision-title" className="sr-only">Our mission</h2>}
                <p className="mt-4 text-[17px] leading-relaxed text-muted md:text-[19px]">{settings.mission}</p>
              </div>
            )}
          </div>
        </Block>
      </div>
    </section>
  );
}

/* ---------- Tracks bento ---------- */
const bentoSpans = [
  "md:col-span-4 md:row-span-2",
  "md:col-span-2",
  "md:col-span-2",
  "md:col-span-3",
  "md:col-span-3",
  "md:col-span-2",
];
// The club has four tracks: one large card, two beside it, and the last across the full row, so no gap is left.
const spanFor = (i: number, count: number) => (count === 4 && i === 3 ? "md:col-span-6" : bentoSpans[i % bentoSpans.length]);
// Club photos used behind each "What we do" card when a track has no image of its own.
// `pos` keeps the subject in frame when a card is much wider than the photo (the last card spans the row).
const TRACK_PHOTOS = [
  { src: "/photos/social/ig-vortex-2026-10-03-13.webp", pos: "50% 50%" },
  { src: "/photos/projects/robot-arm-lab.jpg", pos: "50% 40%" },
  { src: "/photos/team-line-final.jpg", pos: "50% 50%" },
  { src: "/photos/social/ig-liferobo-2026-10-06-2.webp", pos: "50% 45%" },
];
export function Tracks() {
  const { settings } = useSite();
  if (!settings.tracks.length) return null;
  return (
    <section className="py-24 md:py-32" aria-labelledby="tracks-title">
      <div className="container-x">
        <SectionHeader id="tracks-title" eyebrow="What we do" title="Learn it, build it, ship it" />
        <div className="grid auto-rows-[minmax(220px,auto)] gap-4 md:grid-cols-6">
          {settings.tracks.map((t, i) => {
            // The last of four cards spans the whole row: text on the left, the photo whole on the right,
            // instead of a thin dimmed slice of it behind the text.
            const wide = settings.tracks.length === 4 && i === 3;
            return (
            <Block key={i} className={cx("card relative flex flex-col justify-end p-6 md:p-8", spanFor(i, settings.tracks.length), wide && "md:min-h-[300px] md:justify-center md:pr-[52%]")}>
              {(t.image || TRACK_PHOTOS[i % TRACK_PHOTOS.length]) && (
                <>
                  <Img
                    src={t.image || TRACK_PHOTOS[i % TRACK_PHOTOS.length].src}
                    alt=""
                    className={cx("!absolute inset-0 opacity-50", wide && "md:!left-auto md:w-[48%] md:opacity-100")}
                    style={t.image ? undefined : ({ "--img-pos": TRACK_PHOTOS[i % TRACK_PHOTOS.length].pos } as CSSProperties)}
                    imgClassName="[object-position:var(--img-pos,50%_50%)]"
                  />
                  <div
                    className={cx(
                      "absolute inset-0 bg-gradient-to-t from-black via-black/70 to-black/10 light:from-elev light:via-elev/70 light:to-elev/10",
                      wide && "md:bg-gradient-to-r md:from-black md:from-52% md:via-black/30 md:via-60% md:to-transparent light:md:from-elev light:md:via-elev/30 light:md:to-transparent",
                    )}
                    aria-hidden="true"
                  />
                </>
              )}
              <div className="relative">
                <p className="part-no">{partNo("TRK", i + 1)}</p>
                <h3 className={cx("mt-2 font-medium tracking-tight", i === 0 ? "text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.05]" : "text-[24px] leading-tight")}>{t.title}</h3>
                <p className={cx("mt-3 text-muted", i === 0 ? "max-w-md text-[17px]" : "text-[15px]")}>{t.description}</p>
              </div>
            </Block>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------- Process: heading on the left, every step readable on the right ---------- */
// One photo per step: real club moments, plus one Unsplash photo (Shivansh Upadhyay) where the club has none yet.
const STEP_PHOTOS = [
  { src: "/photos/social/ig-vortex-2026-10-03-15.webp", alt: "New members at the Life Robo orientation ceremony" },
  { src: "/photos/social/ig-liferobo-2026-10-06-6.webp", alt: "Members planning a build around a laptop" },
  { src: "/photos/team-arduino-arm.jpg", alt: "An Arduino robot arm built by the club" },
  { src: "/photos/stock/robot-competition-field.webp", alt: "A competition robot on a field mat" },
];
export function Process() {
  const { settings } = useSite();
  const steps = settings.process;
  if (!steps.length) return null;
  return (
    <section className="border-t border-line bg-ink py-24 md:py-32" aria-labelledby="process-title">
      <div className="container-x grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="md:sticky md:top-32">
            <p className="eyebrow">How it works</p>
            <h2 id="process-title" className="headline mt-4">From first spark to the arena</h2>
          </div>
        </div>
        <ol className="space-y-4 md:col-span-6 md:col-start-7">
          {steps.map((s, i) => (
            <li key={i} className="card flex flex-col gap-5 p-4 sm:flex-row sm:items-center sm:p-5">
              {STEP_PHOTOS[i] && (
                <Img src={STEP_PHOTOS[i].src} alt={STEP_PHOTOS[i].alt} aspect="4 / 3" className="w-full shrink-0 rounded-xl sm:w-44" sizes="(min-width: 640px) 176px, 100vw" />
              )}
              <div className="px-2 pb-2 sm:px-0 sm:pb-0">
                <p className="part-no">{partNo("STEP", i + 1)}</p>
                <h3 className="mt-2 text-[clamp(1.5rem,2.6vw,2rem)] font-medium leading-tight tracking-tight">{s.title}</h3>
                <p className="mt-2 text-[17px] text-muted">{s.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- Featured projects ---------- */
export function FeaturedProjects() {
  const { data } = useSite();
  const items = data?.featuredProjects ?? [];
  if (!items.length) return null;
  return (
    <section className="py-24 md:py-32" aria-labelledby="projects-title">
      <div className="container-x">
        <SectionHeader id="projects-title" eyebrow="Projects" title="Built by members" figure={{ name: "phone" }} action={<MoreLink to="/projects">All projects</MoreLink>} />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.slice(0, 3).map((p) => (
            <Block key={p.id}>
              <ProjectCard project={p} />
            </Block>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Events: featured upcoming card + past ---------- */
export function EventsSection() {
  const { data, settings } = useSite();
  const upcoming = data?.upcomingEvents ?? [];
  const past = (data?.featuredEvents ?? []).filter((e) => e.status === "past").slice(0, 3);
  const next = upcoming[0];
  return (
    <section className="border-t border-line bg-ink py-24 md:py-32" aria-labelledby="events-title">
      <div className="container-x">
        <SectionHeader id="events-title" eyebrow="Events" title="On the calendar" figure={{ name: "keyboard", surface: "ink" }} action={<MoreLink to="/events">All events</MoreLink>} />
        {next ? (
          <Block>
            <Link to={`/events/${next.slug}`} className="card group grid overflow-hidden md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
              <Img src={next.cover} alt={next.coverAlt || next.title} aspect="4/5" />
              <div className="flex flex-col justify-center p-8 md:p-14">
                <p className="flex items-baseline gap-3">
                  <span className="eyebrow">Next up</span>
                  <span className="part-no">{partNo("WS", next.id)}</span>
                </p>
                <h3 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-medium leading-[1.05] tracking-[-0.03em]">{next.title}</h3>
                <p className="mt-4 text-[17px] text-muted md:text-[19px]">{next.summary}</p>
                <dl className="mt-8 grid gap-3 text-[15px] sm:grid-cols-2">
                  <div className="flex items-center gap-2 text-fg/85"><Calendar size={16} /><dt className="sr-only">Date</dt><dd>{fmtDate(next.startsAt, { weekday: "short" })}</dd></div>
                  <div className="flex items-center gap-2 text-fg/85"><Clock size={16} /><dt className="sr-only">Time</dt><dd>{fmtTime(next.startsAt)}{next.endsAt ? ` – ${fmtTime(next.endsAt)}` : ""}</dd></div>
                  {next.venue && <div className="flex items-center gap-2 text-fg/85 sm:col-span-2"><Pin size={16} /><dt className="sr-only">Venue</dt><dd>{next.venue}</dd></div>}
                </dl>
                <span className="link mt-8 text-[17px]">Event details <ArrowRight size={16} /></span>
              </div>
            </Link>
          </Block>
        ) : (
          <EmptyState
            title="No upcoming events right now"
            body="New workshops and talks are announced on Instagram first, so follow us so you don't miss the next one."
            instagram={settings.socials.instagram}
            figure="plot"
          />
        )}
        {upcoming.length > 1 && (
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.slice(1, 4).map((e) => (
              <Block key={e.id}><EventCard event={e} /></Block>
            ))}
          </div>
        )}
        {past.length > 0 && (
          <>
            <h3 className="mb-6 mt-20 text-[24px] font-medium tracking-tight">Recently</h3>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {past.map((e) => (
                <Block key={e.id}><EventCard event={e} /></Block>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

// Aligns a full-bleed scroller with the 1200px container edge.
const GUTTER = "max(16px, calc((100vw - 1200px) / 2 + 32px))";

/* ---------- Highlights gallery: swipeable snap carousel with pill pagination ---------- */
export function Highlights() {
  const { data } = useSite();
  const items = (data?.gallery ?? []).slice(0, 10);
  const track = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();

  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    const kids = Array.from(el.children) as HTMLElement[];
    const left = el.scrollLeft + el.clientWidth * 0.3;
    let idx = 0;
    kids.forEach((k, i) => {
      if (k.offsetLeft - el.offsetLeft <= left) idx = i;
    });
    if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) idx = kids.length - 1;
    setActive(idx);
  };
  const go = (i: number) => {
    const el = track.current;
    const kid = el?.children[i] as HTMLElement | undefined;
    if (!el || !kid) return;
    el.scrollTo({ left: kid.offsetLeft - el.offsetLeft - parseFloat(getComputedStyle(el).paddingLeft), behavior: reduce ? "auto" : "smooth" });
  };

  if (!items.length) return null;
  return (
    <section className="py-24 md:py-32" aria-labelledby="highlights-title" aria-roledescription="carousel">
      <div className="container-x">
        <SectionHeader
          id="highlights-title"
          eyebrow="Highlights gallery"
          title="Moments from the lab"
          action={
            <div className="flex items-center gap-4">
              <div className="hidden gap-2 md:flex">
                <button type="button" className="flex h-11 w-11 items-center justify-center rounded-full bg-overlay/[0.08] text-fg hover:bg-overlay/[0.14] disabled:opacity-30" onClick={() => go(Math.max(0, active - 1))} disabled={active === 0} aria-label="Previous photo">
                  <ChevronLeft size={20} />
                </button>
                <button type="button" className="flex h-11 w-11 items-center justify-center rounded-full bg-overlay/[0.08] text-fg hover:bg-overlay/[0.14] disabled:opacity-30" onClick={() => go(Math.min(items.length - 1, active + 1))} disabled={active === items.length - 1} aria-label="Next photo">
                  <ChevronRight size={20} />
                </button>
              </div>
              <MoreLink to="/gallery">Open gallery</MoreLink>
            </div>
          }
        />
      </div>
      <Block>
        <ul
          ref={track}
          onScroll={onScroll}
          className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
          style={{ paddingInline: GUTTER, scrollPaddingInline: GUTTER }}
          tabIndex={0}
          aria-label="Highlight photos, scroll horizontally"
        >
          {items.map((g, i) => (
            <li key={g.id} className="w-[84vw] shrink-0 snap-start sm:w-[560px] lg:w-[680px]" aria-roledescription="slide" aria-label={`${i + 1} of ${items.length}`}>
              <Link to="/gallery" className="group block">
                <Img src={g.url} alt={g.alt || g.caption || "Life Robo event photo"} aspect="3/2" className="rounded-[20px]" />
                {g.caption && <p className="mt-3 text-[14px] text-muted">{g.caption}</p>}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex justify-center gap-1" role="tablist" aria-label="Choose photo">
          {items.map((g, i) => (
            // 24px tap target around a small visual dot (WCAG 2.5.8).
            <button
              key={g.id}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={`Show photo ${i + 1}`}
              onClick={() => go(i)}
              className="group flex h-6 min-w-6 items-center justify-center"
            >
              <span
                aria-hidden="true"
                className={cx(
                  "h-2 w-2 rounded-full transition-colors duration-150",
                  i === active ? "bg-fg" : "bg-overlay/25 group-hover:bg-overlay/45",
                )}
              />
            </button>
          ))}
        </div>
      </Block>
    </section>
  );
}

/* ---------- Team preview ---------- */
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

export function TeamPreview() {
  const { data } = useSite();
  const team = (data?.team ?? []).slice(0, 8);
  if (!team.length) return null;
  return (
    <section className="border-t border-line bg-ink py-24 md:py-32" aria-labelledby="team-title">
      <div className="container-x">
        <SectionHeader id="team-title" eyebrow="The team" title="The people behind the bots" action={<MoreLink to="/team">Meet everyone</MoreLink>} />
        <ul className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
          {team.map((m) => (
            <Block as="li" key={m.id} className="text-center">
              {m.photo ? (
                <Img src={m.photo} alt={m.name} aspect="1/1" className="mx-auto w-full max-w-[200px] rounded-full" />
              ) : (
                <div
                  className="mx-auto flex aspect-square w-full max-w-[200px] items-center justify-center rounded-full border border-line bg-elev-2 text-[clamp(1.5rem,4vw,2.5rem)] font-medium tracking-tight text-muted"
                  role="img"
                  aria-label={m.name}
                >
                  {initials(m.name)}
                </div>
              )}
              <p className="mt-4 text-[17px] font-medium">{m.name}</p>
              <p className="text-[14px] text-muted">{m.role}</p>
            </Block>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Latest posts ---------- */
export function LatestPosts() {
  const { data } = useSite();
  const posts = data?.latestPosts ?? [];
  if (!posts.length) return null;
  return (
    <section className="py-24 md:py-32" aria-labelledby="posts-title">
      <div className="container-x">
        <SectionHeader id="posts-title" eyebrow="From the blog" title="Notes from the workbench" figure={{ name: "terminal" }} action={<MoreLink to="/blog">All posts</MoreLink>} />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {posts.slice(0, 3).map((p) => (
            <Block key={p.id}><PostCard post={p} /></Block>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Join CTA ---------- */
export function JoinCta() {
  const { settings } = useSite();
  return (
    <section className="border-t border-line py-24 md:py-32" aria-labelledby="join-title">
      <Block className="container-x text-center">
        <p className="eyebrow">{noStop(settings.tagline)}</p>
        <h2 id="join-title" className="display mx-auto mt-4 max-w-4xl">
          {noStop(settings.joinHeading)}
        </h2>
        {settings.joinBody && <p className="mx-auto mt-6 max-w-xl text-lg text-muted md:text-xl">{settings.joinBody}</p>}
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link to="/join" className="btn btn-primary">
            {settings.joinOpen ? "Apply to join" : "Register interest"} <ArrowRight size={18} />
          </Link>
          <a href="#contact" className="btn btn-secondary">Talk to us</a>
        </div>
      </Block>
    </section>
  );
}

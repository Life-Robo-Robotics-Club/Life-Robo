import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import type { ClubEvent, ListResponse } from "@shared/types";
import { useApi } from "@/lib/useApi";
import { useSite } from "@/lib/site";
import { usePageMeta } from "@/lib/seo";
import { fmtDate, fmtTime, partNo } from "@/lib/format";
import { EventCard } from "@/components/Cards";
import { ArrowRight, Calendar, Clock, Pin } from "@/components/icons";
import { CardSkeletons, EmptyState, ErrorState, Img, PageHero, Block, SectionHeader, Skeleton } from "@/components/ui";

function FeaturedEvent({ event }: { event: ClubEvent }) {
  return (
    <Block>
      <article aria-labelledby={`fe-${event.id}`}>
        <Card padding={0} className="grid md:grid-cols-2">
          <div className="order-2 flex flex-col justify-center gap-6 p-6 sm:p-10 md:order-1 md:p-12">
            <p className="flex items-baseline gap-3">
              <span className="eyebrow">Featured event</span>
              <span className="part-no">{partNo("WS", event.id)}</span>
            </p>
            <h3 id={`fe-${event.id}`} className="title">
              {event.title}
            </h3>
            <ul className="space-y-2 text-[15px] text-muted">
              <li className="flex items-center gap-3">
                <Calendar size={16} className="shrink-0 text-dim" />
                <span>{fmtDate(event.startsAt, { weekday: "long" })}</span>
              </li>
              <li className="flex items-center gap-3">
                <Clock size={16} className="shrink-0 text-dim" />
                <span>
                  {fmtTime(event.startsAt)}
                  {event.endsAt ? ` – ${fmtTime(event.endsAt)}` : ""}
                </span>
              </li>
              {event.venue && (
                <li className="flex items-center gap-3">
                  <Pin size={16} className="shrink-0 text-dim" />
                  <span>{event.venue}</span>
                </li>
              )}
            </ul>
            {event.summary && <p className="text-[17px] text-muted">{event.summary}</p>}
            <div>
              <Button href={`/events/${event.slug}`} variant="primary" label={`Details: ${event.title}`} endContent={<ArrowRight size={18} />}>
                Details
              </Button>
            </div>
          </div>
          <div className="order-1 md:order-2">
            <Img src={event.cover} alt={event.coverAlt || event.title} aspect="4/5" priority className="h-full" />
          </div>
        </Card>
      </article>
    </Block>
  );
}

function FeaturedSkeleton() {
  return (
    <Card padding={0} className="grid md:grid-cols-2" role="status" aria-label="Loading">
      <div className="order-2 space-y-5 p-6 sm:p-10 md:order-1 md:p-12">
        <Skeleton className="h-7 w-36" />
        <Skeleton className="h-12 w-4/5" />
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-5 w-2/5" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-11 w-32" />
      </div>
      <Skeleton className="order-1 !h-auto !rounded-none md:order-2" style={{ aspectRatio: "4/5" }} />
    </Card>
  );
}

function Upcoming() {
  const { settings } = useSite();
  const { data, error, loading, retry } = useApi<ListResponse<ClubEvent>>("/api/events?status=upcoming");
  const items = data?.items ?? [];
  const featured = items.find((e) => e.featured) ?? items[0];
  const rest = items.filter((e) => e !== featured);

  return (
    <section className="container-x pb-20 md:pb-28" aria-labelledby="upcoming-title">
      <SectionHeader eyebrow="Upcoming" title="What's next" id="upcoming-title" />
      {loading ? (
        <FeaturedSkeleton />
      ) : error ? (
        <ErrorState error={error} onRetry={retry} />
      ) : !featured ? (
        <EmptyState
          title="No upcoming events right now"
          body="New workshops and competitions are announced regularly. Follow us so you don't miss the next one."
          instagram={settings.socials?.instagram}
          figure="plot"
        />
      ) : (
        <>
          <FeaturedEvent event={featured} />
          {rest.length > 0 && (
            <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((e) => (
                <Block as="li" key={e.id}>
                  <EventCard event={e} />
                </Block>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}

function Past() {
  const { data, error, loading, retry } = useApi<ListResponse<ClubEvent>>("/api/events?status=past");
  const items = data?.items ?? [];
  return (
    <section className="border-t border-line bg-ink py-20 md:py-28" aria-labelledby="past-title">
      <div className="container-x">
        <SectionHeader eyebrow="Archive" title="Past events" intro="Workshops, competitions and build nights we've run so far." id="past-title" />
        {loading ? (
          <CardSkeletons count={6} aspect="4/5" />
        ) : error ? (
          <ErrorState error={error} onRetry={retry} />
        ) : items.length === 0 ? (
          <EmptyState title="No past events yet" body="Once our first events wrap up, you'll find them here." />
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((e) => (
              <Block as="li" key={e.id}>
                <EventCard event={e} />
              </Block>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export default function Events() {
  usePageMeta("Events", "Workshops, competitions and build nights from Life Robo, the robotics club at FoET, University of Lucknow.");
  return (
    <>
      <PageHero
        eyebrow="Events"
        title={
          <>
            Build, compete, repeat
          </>
        }
        intro="Hands-on workshops, robotics competitions and build nights, open to every student at FoET."
        figure="keyboard"
      />
      <Upcoming />
      <Past />
    </>
  );
}

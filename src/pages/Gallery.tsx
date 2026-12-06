import { useMemo } from "react";
import type { ClubEvent, GalleryImage, ListResponse } from "@shared/types";
import { useApi } from "@/lib/useApi";
import { useSite } from "@/lib/site";
import { usePageMeta } from "@/lib/seo";
import { EmptyState, ErrorState, PageHero, Skeleton } from "@/components/ui";
import { ImageGallery, type GalleryItem } from "@/components/ImageGallery";

/** Photos without an event go here, after every event. */
const NO_EVENT = "Club moments";
/** Every tile reserves a 4:3 box before its photo loads, so nothing shifts. */
const TILE_RATIO = 4 / 3;

/** "Vortex Workshop 2: The Mathematics of Motion" -> "Vortex Workshop 2". Keeps filter chips short. */
const shortTitle = (title: string) => title.split(":")[0].trim() || title;

export default function Gallery() {
  usePageMeta("Gallery", "Photos from Life Robo workshops, competitions and build nights.");
  const { settings } = useSite();
  const gallery = useApi<ListResponse<GalleryImage>>("/api/gallery");
  // Event names only label the photos; if this call fails the gallery still shows, unfiltered.
  const events = useApi<ListResponse<ClubEvent>>("/api/events");

  const { items, categories } = useMemo(() => {
    const images = (gallery.data?.items ?? []).filter((g) => g.url);
    const used = new Set(images.map((g) => g.eventId));
    // Newest event first; only events that have photos become filters.
    const sorted = [...(events.data?.items ?? [])]
      .filter((e) => used.has(e.id))
      .sort((a, b) => b.startsAt.localeCompare(a.startsAt));
    const names = new Map<number, string>();
    const taken = new Set<string>([NO_EVENT]);
    for (const e of sorted) {
      const short = shortTitle(e.title);
      const name = taken.has(short) ? e.title : short;
      taken.add(name);
      names.set(e.id, name);
    }
    const list: GalleryItem[] = images.map((g) => ({
      id: String(g.id),
      title: g.caption || g.alt || "Life Robo photo",
      alt: g.alt || g.caption || "Life Robo photo",
      caption: g.caption && g.alt && g.alt !== g.caption ? g.alt : undefined,
      category: (g.eventId !== null && names.get(g.eventId)) || NO_EVENT,
      aspectRatio: TILE_RATIO,
      src: g.url,
    }));
    const cats = [...names.values()];
    if (list.some((i) => i.category === NO_EVENT)) cats.push(NO_EVENT);
    return { items: list, categories: cats };
  }, [gallery.data, events.data]);

  const loading = gallery.loading || events.loading;

  return (
    <>
      <PageHero
        eyebrow="Gallery"
        title="Moments from the lab"
        intro="Workshops, competitions and late-night builds, captured along the way."
      />
      <section className="container-x pb-24 md:pb-32" aria-label="Photo gallery">
        {loading ? (
          <div role="status" aria-label="Loading">
            {/* Same footprint as the filter row and the 4:3 tiles that replace it. */}
            <div className="mb-8 flex gap-2 overflow-hidden py-1 md:flex-wrap">
              {[56, 160, 160, 160, 180, 210, 230, 140].map((w, i) => (
                <Skeleton key={i} className="h-11 shrink-0 !rounded-full" style={{ width: w }} />
              ))}
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }, (_, i) => (
                <Skeleton key={i} className="!rounded-2xl" style={{ aspectRatio: TILE_RATIO }} />
              ))}
            </div>
          </div>
        ) : gallery.error ? (
          <ErrorState error={gallery.error} onRetry={gallery.retry} />
        ) : items.length === 0 ? (
          <EmptyState
            title="No photos yet"
            body="Our next event will fill this page up. Meanwhile, follow along on Instagram."
            instagram={settings.socials?.instagram}
          />
        ) : (
          <ImageGallery items={items} categories={categories} label="Photos" minColumnWidth={260} />
        )}
      </section>
    </>
  );
}

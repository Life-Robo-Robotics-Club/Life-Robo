// Adapted from "Image Gallery" by @karaui on 21st.dev (https://21st.dev/@my/components/image-gallery),
// restyled to Life Robo tokens (light + dark), site icons and cx(). Behaviour kept: masonry lanes,
// filter chips with a gliding pill, a lightbox that grows from the clicked tile, arrows/Escape/swipe,
// focus trap and focus return, reduced-motion fallbacks.
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
  type PanInfo,
  type Transition,
  type Variants,
} from "motion/react";
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { cx } from "@/lib/format";
import { ChevronLeft, ChevronRight, Close } from "./icons";
import { Img } from "./ui";

export interface GalleryItem {
  /** Stable id; also scopes the shared-layout morph into the lightbox. */
  id: string;
  title: string;
  caption?: ReactNode;
  /** Filter group, e.g. the event the photo is from. */
  category?: string;
  /** Width / height. Drives masonry heights and the lightbox frame. Default 1. */
  aspectRatio?: number;
  src: string;
  alt?: string;
}

interface Props {
  items: GalleryItem[];
  columns?: number;
  minColumnWidth?: number;
  categories?: string[];
  allLabel?: string;
  label?: string;
  className?: string;
}

const GAP_PX = 16;
const SWIPE_DISTANCE = 80;
const SWIPE_VELOCITY = 400;
const EASE_OUT = [0.28, 0.11, 0.32, 1] as const; // --ease-apple
const EASE_OUT_CSS = "cubic-bezier(0.28, 0.11, 0.32, 1)";
const SPRING_LAYOUT: Transition = { type: "spring", stiffness: 380, damping: 38, mass: 0.9 };
const SPRING_PANEL: Transition = { type: "spring", stiffness: 320, damping: 34 };
const FADE: Transition = { duration: 0.2, ease: EASE_OUT };
const EXIT: Transition = { duration: 0.14, ease: EASE_OUT };

const SLIDE: Variants = {
  enter: (offset: number) => ({ opacity: 0, x: offset }),
  center: { opacity: 1, x: 0 },
  exit: (offset: number) => ({ opacity: 0, x: -offset, transition: EXIT }),
};

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),[tabindex]:not([tabindex="-1"])';

function useHoverCapable() {
  const [can, setCan] = useState(() => typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches);
  useEffect(() => {
    const m = window.matchMedia("(hover: hover) and (pointer: fine)");
    const on = () => setCan(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return can;
}

function useLaneCount(ref: RefObject<HTMLDivElement | null>, max: number, minWidth: number) {
  const [lanes, setLanes] = useState(max);
  // Measured before paint, so a phone never flashes three lanes on first render.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setLanes(Math.max(1, Math.min(max, Math.floor((el.clientWidth + GAP_PX) / (minWidth + GAP_PX)))));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, max, minWidth]);
  return lanes;
}

/** Greedy shortest-lane placement, deterministic for a given order. */
function distribute(items: GalleryItem[], lanes: number) {
  const out: GalleryItem[][] = Array.from({ length: lanes }, () => []);
  const heights = new Array<number>(lanes).fill(0);
  for (const item of items) {
    let t = 0;
    for (let i = 1; i < lanes; i++) if (heights[i] < heights[t]) t = i;
    out[t].push(item);
    heights[t] += 1 / (item.aspectRatio ?? 1);
  }
  return out;
}

/** The site's Img: lazy, fades in on load, falls back to the wordmark if the file is missing. */
function Media({ item, eager, contain }: { item: GalleryItem; eager?: boolean; contain?: boolean }) {
  return (
    <Img
      src={item.src}
      alt={item.alt ?? item.title}
      priority={eager}
      fit={contain ? "contain" : "cover"}
      sizes={contain ? "(min-width: 1100px) 64rem, 88vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
      className={cx("h-full w-full", contain && "!bg-black")}
      imgClassName="pointer-events-none select-none"
    />
  );
}

export function ImageGallery({ items, columns = 3, minColumnWidth = 240, categories: categoriesProp, allLabel = "All", label = "Gallery", className }: Props) {
  const reduce = useReducedMotion() ?? false;
  const canHover = useHoverCapable();
  const uid = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const lanes = useLaneCount(rootRef, columns, minColumnWidth);

  const categories = useMemo(() => {
    if (categoriesProp) return categoriesProp;
    const seen: string[] = [];
    for (const it of items) if (it.category && !seen.includes(it.category)) seen.push(it.category);
    return seen;
  }, [items, categoriesProp]);
  const showFilters = categories.length > 1;

  const [active, setActive] = useState(allLabel);
  const visible = useMemo(() => (active === allLabel ? items : items.filter((i) => i.category === active)), [items, active, allLabel]);

  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [originId, setOriginId] = useState<string | null>(null);
  const [direction, setDirection] = useState<1 | -1>(1);
  const current = openIndex === null ? null : (visible[openIndex] ?? null);

  const open = (index: number) => {
    setOriginId(visible[index]?.id ?? null);
    setDirection(1);
    setOpenIndex(index);
  };
  const step = useCallback(
    (dir: 1 | -1) => {
      if (openIndex === null || visible.length < 2) return;
      setDirection(dir);
      setOriginId(null);
      setOpenIndex((openIndex + dir + visible.length) % visible.length);
    },
    [openIndex, visible.length],
  );
  const close = useCallback(() => setOpenIndex(null), []);

  // If the filtered list ever shrinks under an open index, `current` is null and the viewer closes.

  const shared = (id: string) => (reduce ? undefined : `${uid}-media-${id}`);
  const layoutTransition = reduce ? { duration: 0 } : SPRING_LAYOUT;
  const zoom = canHover && !reduce;
  const indexOf = new Map(visible.map((it, i) => [it.id, i]));
  const uniform = visible.every((it) => (it.aspectRatio ?? 1) === (visible[0]?.aspectRatio ?? 1));

  const tile = (item: GalleryItem, index: number) => (
    <motion.li
      key={item.id}
      layoutId={reduce ? undefined : `${uid}-tile-${item.id}`}
      initial={{ opacity: 0, scale: reduce ? 1 : 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: reduce ? 1 : 0.96, transition: EXIT }}
      transition={{ layout: layoutTransition, ...FADE }}
      className="list-none"
    >
      <button
        type="button"
        onClick={() => open(index)}
        // Name starts with the visible label (WCAG 2.5.3); haspopup tells screen readers it opens a viewer.
        aria-label={item.category ? `${item.title}, ${item.category}` : item.title}
        aria-haspopup="dialog"
        className="group/tile relative block w-full overflow-hidden rounded-2xl border border-line bg-elev text-left"
        style={{ aspectRatio: item.aspectRatio ?? 1 }}
      >
        <motion.span layoutId={shared(item.id)} transition={layoutTransition} className="absolute inset-0 block overflow-hidden">
          <span
            className={cx("block h-full w-full transition-transform duration-500", zoom && "group-hover/tile:scale-[1.03]")}
            style={{ transitionTimingFunction: EASE_OUT_CSS }}
          >
            <Media item={item} />
          </span>
        </motion.span>
        {/* Photos are light or dark whatever the theme, so the label and its text stay fixed. A solid
            plate, like a tag on a bench part, rather than a gradient scrim. */}
        <span
          className={cx(
            "pointer-events-none absolute inset-x-2 bottom-2 flex flex-col gap-0.5 rounded-xl bg-black/75 px-3 py-2 text-white transition-[opacity,transform] duration-300",
            canHover ? "opacity-0 group-hover/tile:opacity-100 group-focus-visible/tile:opacity-100" : "opacity-100",
            zoom && "translate-y-1 group-hover/tile:translate-y-0 group-focus-visible/tile:translate-y-0",
          )}
          style={{ transitionTimingFunction: EASE_OUT_CSS }}
        >
          <span className="truncate text-[14px] font-medium">{item.title}</span>
          {/* Keeps the two lines separate words in the visible text the accessible name must match. */}
          {" "}
          {item.category && <span className="truncate font-mono text-[12px] text-white/75">{item.category}</span>}
        </span>
      </button>
    </motion.li>
  );

  return (
    <div aria-label={label} role="region" className={cx("w-full", className)}>
      <LayoutGroup id={uid}>
        {showFilters && (
          <fieldset className="no-scrollbar -mx-1 mb-8 flex min-w-0 gap-2 overflow-x-auto border-0 px-1 py-1 md:flex-wrap md:overflow-visible">
            <legend className="sr-only">Filter photos by event</legend>
            {[allLabel, ...categories].map((name) => {
              const selected = name === active;
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setActive(name)}
                  className={cx(
                    "relative min-h-11 shrink-0 rounded-full border px-4 text-[14px] font-medium transition-colors",
                    selected ? "border-transparent text-canvas" : "border-line-strong text-muted hover:text-fg",
                  )}
                >
                  {selected && (
                    <motion.span aria-hidden layoutId={`${uid}-chip`} transition={layoutTransition} className="absolute inset-0 rounded-full bg-fg" />
                  )}
                  <span className="relative">{name}</span>
                </button>
              );
            })}
          </fieldset>
        )}

        <div ref={rootRef}>
          {uniform ? (
            // Every tile has the same shape, so lanes would look like rows anyway: one list in a grid
            // keeps Tab order and screen-reader order the same as reading order.
            <ul className="m-0 grid gap-4 p-0" style={{ gridTemplateColumns: `repeat(${lanes}, minmax(0, 1fr))` }}>
              <AnimatePresence initial={false} mode="popLayout">
                {visible.map((it, i) => tile(it, i))}
              </AnimatePresence>
            </ul>
          ) : (
          <div className="flex items-start gap-4">
            {distribute(visible, lanes).map((lane, i) => (
              <ul key={i} className="m-0 flex min-w-0 flex-1 flex-col gap-4 p-0">
                <AnimatePresence initial={false} mode="popLayout">
                  {lane.map((it) => tile(it, indexOf.get(it.id) ?? 0))}
                </AnimatePresence>
              </ul>
            ))}
          </div>
          )}
          {visible.length === 0 && (
            <p className="rounded-2xl border border-dashed border-line-strong px-5 py-10 text-center text-[15px] text-muted">No photos from this event yet</p>
          )}
        </div>

        <Lightbox item={current} index={openIndex ?? 0} total={visible.length} direction={direction} sharedId={current && current.id === originId ? shared(current.id) : undefined} reduce={reduce} onStep={step} onClose={close} />
      </LayoutGroup>
    </div>
  );
}

type LightboxProps = {
  item: GalleryItem | null;
  index: number;
  total: number;
  direction: 1 | -1;
  sharedId: string | undefined;
  reduce: boolean;
  onStep: (dir: 1 | -1) => void;
  onClose: () => void;
};

function Lightbox(props: LightboxProps) {
  return createPortal(<AnimatePresence>{props.item && <LightboxSurface key="lightbox" {...props} item={props.item} />}</AnimatePresence>, document.body);
}

function LightboxSurface({ item, index, total, direction, sharedId, reduce, onStep, onClose }: LightboxProps & { item: GalleryItem }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const handlers = useRef({ onStep, onClose });
  useEffect(() => {
    handlers.current = { onStep, onClose };
  });
  const multiple = total > 1;
  // Tiles crop to a fixed box; the viewer shows the whole photo, so it frames it at its real shape
  // once known (usually at once: the tile already loaded the same file).
  const [natural, setNatural] = useState<Record<string, number>>({});
  useEffect(() => {
    if (natural[item.src]) return;
    let live = true;
    const probe = new Image();
    probe.src = item.src;
    probe
      .decode()
      .then(() => {
        if (live && probe.naturalWidth && probe.naturalHeight) setNatural((m) => ({ ...m, [item.src]: probe.naturalWidth / probe.naturalHeight }));
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [item.src, natural]);
  const ratio = natural[item.src] ?? item.aspectRatio ?? 1;

  // Focus, keyboard, focus trap, scroll lock and focus return, once per open.
  useEffect(() => {
    const returnTo = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = requestAnimationFrame(() => closeRef.current?.focus({ preventScroll: true }));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handlers.current.onClose();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handlers.current.onStep(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlers.current.onStep(-1);
      } else if (e.key === "Tab") {
        const panel = panelRef.current;
        if (!panel) return;
        const f = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE));
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        const a = document.activeElement;
        const outside = !panel.contains(a);
        if (e.shiftKey && (a === first || outside)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (a === last || outside)) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      if (returnTo?.isConnected) returnTo.focus({ preventScroll: true });
    };
  }, []);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (!multiple) return;
    if (info.offset.x < -SWIPE_DISTANCE || info.velocity.x < -SWIPE_VELOCITY) onStep(1);
    else if (info.offset.x > SWIPE_DISTANCE || info.velocity.x > SWIPE_VELOCITY) onStep(-1);
  };

  const slide = reduce ? 0 : 48 * direction;
  // The viewer is always dark (photos read best on black), so its controls use fixed colours.
  const ctrl = "grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur transition-colors hover:bg-white/20";

  return (
    <div ref={panelRef} role="dialog" aria-modal="true" aria-label={`${item.title}, photo ${index + 1} of ${total}`} className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.button
        type="button"
        tabIndex={-1}
        aria-label="Close"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: EXIT }}
        transition={FADE}
        className="absolute inset-0 h-full w-full cursor-default bg-black/90 backdrop-blur-md"
      />
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: EXIT }} transition={FADE} className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between p-4">
        <p aria-live="polite" className="rounded-full border border-white/15 bg-white/10 px-3 py-1 font-mono text-[12px] tabular-nums text-white backdrop-blur">
          {index + 1} / {total}
        </p>
        <button ref={closeRef} type="button" aria-label="Close photo" onClick={onClose} className={cx("pointer-events-auto", ctrl)}>
          <Close size={18} />
        </button>
      </motion.div>

      <figure className="pointer-events-none relative z-0 m-0 flex max-h-full flex-col items-center gap-3">
        <AnimatePresence initial={false} mode="popLayout" custom={slide}>
          <motion.div key={item.id} custom={slide} variants={SLIDE} initial={sharedId ? false : "enter"} animate="center" exit="exit" transition={reduce ? FADE : SPRING_PANEL} className="pointer-events-auto">
            <motion.div drag={multiple && !reduce ? "x" : false} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.6} onDragEnd={onDragEnd} className="touch-pan-y">
              <motion.div layoutId={sharedId} transition={SPRING_LAYOUT} className="overflow-hidden rounded-2xl bg-black" style={{ aspectRatio: ratio, width: `min(88vw, 64rem, calc(76dvh * ${ratio}))` }}>
                <Media item={item} eager contain />
              </motion.div>
            </motion.div>
          </motion.div>
        </AnimatePresence>
        <motion.figcaption key={`cap-${item.id}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: EXIT }} transition={{ ...FADE, delay: 0.08 }} className="pointer-events-auto max-w-xl px-2 text-center">
          <span className="block text-[15px] font-medium text-white">{item.title}</span>
          {item.caption && <span className="mt-0.5 block text-[13px] leading-5 text-white/70">{item.caption}</span>}
        </motion.figcaption>
      </figure>

      {multiple && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: EXIT }} transition={FADE} className="pointer-events-none absolute inset-x-0 top-1/2 z-10">
          <button type="button" aria-label="Previous photo" onClick={() => onStep(-1)} className={cx("pointer-events-auto absolute left-3 -translate-y-1/2 sm:left-6", ctrl)}>
            <ChevronLeft size={18} />
          </button>
          <button type="button" aria-label="Next photo" onClick={() => onStep(1)} className={cx("pointer-events-auto absolute right-3 -translate-y-1/2 sm:right-6", ctrl)}>
            <ChevronRight size={18} />
          </button>
        </motion.div>
      )}
    </div>
  );
}

export default ImageGallery;

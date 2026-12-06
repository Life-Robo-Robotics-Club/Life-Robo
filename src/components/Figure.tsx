import {
  Basket,
  Drawer,
  Hub,
  Keyboard,
  Lockers,
  Padlock,
  Patch,
  Phone,
  Plot,
  Plug,
  Query,
  Rail,
  Terminal,
  Turntable,
  type HairlineProps,
} from "@lucasmarkes/hairline/react";
import type { ComponentType } from "react";
import { cx } from "@/lib/format";

/*
  Hairline line figures (@lucasmarkes/hairline), dressed in the site's tokens.
  Decorative only: the wrapper is aria-hidden and has a fixed box, so nothing shifts while the svg mounts.
  Colours come from `.hl-figure` in index.css; the figure answers the pointer on hover and holds still
  under prefers-reduced-motion. Riffle (focusable), Phosphor and Slow (self-playing loops) are left out on purpose.
*/
const FIGURES = {
  basket: Basket,
  drawer: Drawer,
  hub: Hub,
  keyboard: Keyboard,
  lockers: Lockers,
  padlock: Padlock,
  patch: Patch,
  phone: Phone,
  plot: Plot,
  plug: Plug,
  query: Query,
  rail: Rail,
  terminal: Terminal,
  turntable: Turntable,
} satisfies Record<string, ComponentType<HairlineProps>>;

export type FigureName = keyof typeof FIGURES;

/** The background the figure sits on: Hairline fills its plates with it so back lines stay hidden. */
type Surface = "canvas" | "ink" | "elev";
type Tone = "muted" | "accent" | "violet";

const TONE: Record<Tone, string> = { muted: "text-muted", accent: "text-accent", violet: "text-violet" };

export function Figure({
  name,
  width,
  surface = "canvas",
  tone = "muted",
  className,
}: {
  name: FigureName;
  /** CSS pixels; the height follows at Hairline's fixed 5:4. */
  width: number;
  surface?: Surface;
  tone?: Tone;
  className?: string;
}) {
  const Art = FIGURES[name];
  return (
    <div
      aria-hidden="true"
      data-surface={surface}
      className={cx("hl-figure shrink-0", TONE[tone], className)}
      style={{ width, height: (width * 4) / 5 }}
    >
      <Art intensity={0.4} />
    </div>
  );
}

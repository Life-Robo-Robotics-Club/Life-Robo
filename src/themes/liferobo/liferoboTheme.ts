/*
  Life Robo on Astryx. Extends the Neutral package theme (for its icon registry and component
  fixes) and replaces every colour, font, size and radius with Life Robo's own brand tokens, so
  Astryx components look like the site rather than like Astryx.

  Tuples are [light, dark]. Keep these values equal to the site tokens in src/index.css: Astryx
  and the Tailwind @theme share three names (--color-accent, --color-success, --color-overlay is
  renamed --color-wash on the site side) and inside the Theme wrapper Astryx's value wins.

  Build after every edit:  npx @astryxdesign/cli theme build src/themes/liferobo/liferoboTheme.ts
*/
import { defineTheme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral";

export const colorModes = ["light", "dark"] as const;

const SANS =
  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Inter", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
const MONO = '"SF Mono", SFMono-Regular, Menlo, Consolas, monospace';

/* Site palette, [light, dark]. */
const canvas: [string, string] = ["#ffffff", "#000000"];
const ink: [string, string] = ["#fbfbfd", "#0a0a0b"];
const elev: [string, string] = ["#f5f5f7", "#141416"];
const elev2: [string, string] = ["#e8e8ed", "#1d1d1f"];
const fg: [string, string] = ["#1d1d1f", "#f5f5f7"];
const muted: [string, string] = ["#57575c", "#a1a1a6"];
const dim: [string, string] = ["#6e6e73", "#86868b"];
const accent: [string, string] = ["#0066cc", "#2997ff"];
const line: [string, string] = ["rgb(0 0 0 / 0.1)", "rgb(255 255 255 / 0.08)"];
const lineStrong: [string, string] = ["rgb(0 0 0 / 0.18)", "rgb(255 255 255 / 0.16)"];
const danger: [string, string] = ["#d70015", "#ff453a"];
const dangerFg: [string, string] = ["#c00012", "#ff6961"];
const success: [string, string] = ["#1d8a3a", "#30d158"];
const warn: [string, string] = ["#a05a00", "#ffd60a"];

const ld = ([l, d]: [string, string]) => `light-dark(${l}, ${d})`;
const mix = (c: [string, string], pct: number) => `color-mix(in srgb, ${ld(c)} ${pct}%, transparent)`;
const wash = (pct: number) => `color-mix(in srgb, var(--color-tint-hover) ${pct}%, transparent)`;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export const liferoboTheme = defineTheme({
  name: "liferobo",
  extends: neutralTheme,

  typography: {
    scale: { base: 16, ratio: 1.2 },
    body: { family: "-apple-system", fallbacks: SANS.replace("-apple-system, ", "") },
    heading: { family: "-apple-system", fallbacks: SANS.replace("-apple-system, ", "") },
    code: { family: "ui-monospace", fallbacks: MONO },
  },

  adaptations: {
    rules: [
      // Touch: every control is at least 44px tall, small buttons included. Running text keeps
      // the site's 17px (Neutral's inherited touch rule re-derives the type scale before this one).
      {
        when: { pointer: "coarse" },
        value: { tokens: { "--size-element-sm": "44px", "--text-body-size": "1.0625rem", "--text-body-leading": "1.5", "--text-label-size": "0.9375rem" } },
      },
    ],
  },

  // Site-only tokens: the strong blue fill and the text that sits on it (white in both modes).
  localTokens: {
    "--lr-accent-strong": "#0071e3",
    "--lr-accent-ink": "#ffffff",
  },

  tokens: {
    /* Running text reads at 17px / 1.5 as before; the Theme wrapper sets these on the whole app. */
    "--text-body-size": "1.0625rem",
    "--text-body-leading": "1.5",
    /* Field labels at 15px/500, as the site's form labels were (body-size labels read as headings). */
    "--text-label-size": "0.9375rem",
    "--text-label-leading": "1.4",

    /* Surfaces */
    "--color-background-body": canvas,
    "--color-background-surface": elev,
    "--color-background-card": elev,
    "--color-background-popover": ["#ffffff", "#1d1d1f"],
    "--color-background-muted": ink,
    "--color-background-inverted": fg,

    /* Text and icons */
    "--color-text-primary": fg,
    "--color-text-secondary": muted,
    "--color-text-disabled": dim,
    "--color-text-accent": accent,
    "--color-icon-primary": fg,
    "--color-icon-secondary": muted,
    "--color-icon-disabled": dim,
    "--color-icon-accent": accent,

    /* The one accent. Fills that carry white text use accent-strong through component overrides. */
    "--color-accent": accent,
    "--color-accent-muted": ["rgb(0 102 204 / 0.14)", "rgb(41 151 255 / 0.18)"],
    "--color-on-accent": ["#ffffff", "#000000"],

    /* Lines */
    "--color-border": line,
    "--color-border-emphasized": lineStrong,
    "--color-border-control": lineStrong,

    /* Status */
    "--color-error": danger,
    "--color-on-error": ["#ffffff", "#000000"],
    "--color-text-error": dangerFg,
    "--color-icon-error": dangerFg,
    "--color-border-error": danger,
    "--color-error-muted": ["rgb(215 0 21 / 0.12)", "rgb(255 69 58 / 0.16)"],
    "--color-on-error-muted": dangerFg,
    "--color-success": success,
    "--color-on-success": ["#ffffff", "#000000"],
    "--color-text-success": success,
    "--color-success-muted": ["rgb(29 138 58 / 0.12)", "rgb(48 209 88 / 0.16)"],
    "--color-on-success-muted": success,
    "--color-warning": warn,
    "--color-on-warning": ["#ffffff", "#000000"],
    "--color-text-warning": warn,
    "--color-warning-muted": ["rgb(160 90 0 / 0.12)", "rgb(255 214 10 / 0.16)"],
    "--color-on-warning-muted": warn,
    "--color-info": accent,
    "--color-text-info": accent,
    "--color-on-info": ["#ffffff", "#000000"],

    /* Modal scrim and hover tints (white wash on dark, black wash on light) */
    "--color-overlay": ["rgb(0 0 0 / 0.5)", "rgb(0 0 0 / 0.72)"],
    "--color-overlay-hover": ["rgb(0 0 0 / 0.05)", "rgb(255 255 255 / 0.06)"],
    "--color-overlay-pressed": ["rgb(0 0 0 / 0.1)", "rgb(255 255 255 / 0.12)"],
    "--color-tint-hover": ["#000000", "#ffffff"],
    "--color-skeleton": ["rgb(0 0 0 / 0.08)", "rgb(255 255 255 / 0.09)"],
    "--color-track": lineStrong,

    /* Focus: 2px accent ring, 3px off, as before */
    "--focus-outline-width": "2px",
    "--focus-outline-style": "solid",
    "--focus-outline-color": accent,
    "--focus-outline-offset": "3px",

    /* 44px controls by default (tap targets); sm stays usable for dense admin rows */
    "--size-element-sm": "34px",
    "--size-element-md": "44px",
    "--size-element-lg": "48px",

    /* Radius: pills for controls, 20px cards */
    "--radius-inner": "6px",
    "--radius-element": "10px",
    "--radius-container": "20px",
    "--radius-page": "28px",

    /* No glows: flat elevation in dark, a soft drop in light only */
    "--shadow-low": "0 1px 2px light-dark(rgb(0 0 0 / 0.06), transparent)",
    "--shadow-med": "0 4px 16px light-dark(rgb(0 0 0 / 0.08), rgb(0 0 0 / 0.4))",
    "--shadow-high": "0 12px 32px light-dark(rgb(0 0 0 / 0.12), rgb(0 0 0 / 0.6))",

    "--font-weight-normal": "400",
    "--font-weight-medium": "500",
    "--font-weight-semibold": "600",
    "--font-weight-bold": "700",
  },

  components: {
    /* .btn: 44px pill, 16px/500, solid fills, tint on hover, a small press. */
    button: {
      base: {
        borderRadius: "9999px",
        fontSize: "1rem",
        fontWeight: "500",
        paddingInline: "1.375rem",
        gap: "0.5rem",
        transition: `background-color 0.16s ${EASE}, color 0.16s ${EASE}, border-color 0.16s ${EASE}, transform 0.16s ${EASE}`,
      },
      "size:sm": { fontSize: "0.875rem", paddingInline: "0.875rem" },
      "size:lg": { fontSize: "1.0625rem", paddingInline: "1.75rem" },
      "variant:primary": {
        backgroundColor: "var(--lr-accent-strong)",
        color: "var(--lr-accent-ink)",
      },
      /* Icon and chrome buttons (theme toggle, menu, close, socials): no fill until hover. */
      "variant:quiet": {
        backgroundColor: "transparent",
        color: "var(--color-text-secondary)",
      },
      "variant:secondary": {
        backgroundColor: "transparent",
        color: "var(--color-accent)",
        borderWidth: "1px",
        borderStyle: "solid",
        borderColor: mix(accent, 50),
      },
      "variant:ghost": {
        backgroundColor: wash(8),
        color: "var(--color-text-primary)",
      },
      "variant:destructive": {
        backgroundColor: mix(danger, 15),
        color: ld(dangerFg),
      },
    },

    /* The .chip look for ToggleButton lives in src/index.css: ToggleButton renders a ghost Button,
       and the ghost fill above would outrank a toggle-button rule here. */

    /* .card: 20px radius, elev fill, 1px hairline, no shadow. Padding is set per use. */
    card: {
      base: {
        borderRadius: "20px",
        backgroundColor: "var(--color-background-card)",
        borderWidth: "1px",
        borderStyle: "solid",
        borderColor: "var(--color-border)",
        boxShadow: "none",
        overflow: "hidden",
      },
    },

    /* .field: 10px radius, elev-2 fill, line-strong edge. */
    "text-input": {
      base: {
        borderRadius: "10px",
        backgroundColor: ld(elev2),
        fontSize: "0.9375rem",
      },
    },
    "text-area": {
      base: {
        borderRadius: "10px",
        backgroundColor: ld(elev2),
        fontSize: "0.9375rem",
      },
    },
    selector: {
      base: {
        borderRadius: "10px",
        backgroundColor: ld(elev2),
        fontSize: "0.9375rem",
      },
    },

    dialog: {
      base: {
        borderRadius: "20px",
        backgroundColor: ld(elev),
        borderWidth: "1px",
        borderStyle: "solid",
        borderColor: "var(--color-border)",
      },
    },
    drawer: {
      base: {
        backgroundColor: ld(canvas),
      },
    },
    skeleton: {
      base: {
        borderRadius: "16px",
      },
    },
    link: {
      base: {
        color: "var(--color-accent)",
      },
    },
  },
});


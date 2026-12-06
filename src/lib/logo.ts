/** The bundled club badge. The 320px original stays for OG/JSON-LD; pages use the small copies below. */
export const DEFAULT_LOGO = "/brand/logo-badge.png";

// Smallest first. Made from the original by `node scripts/prepare-assets.mjs --logo-sizes`.
const VARIANTS: [px: number, url: string][] = [
  [64, "/brand/logo-badge-64.webp"],
  [128, "/brand/logo-badge-128.webp"],
  [320, DEFAULT_LOGO],
];

const fit = (px: number) => (VARIANTS.find(([w]) => w >= px) ?? VARIANTS[VARIANTS.length - 1])[1];

/**
 * src/srcSet for showing a logo at `size` CSS px. For the bundled badge it picks the smallest copy that covers
 * 1x and 2x screens (32px nav: 64px file; 64px footer: 64px at 1x, 128px at 2x). Any other URL (an admin
 * upload) is passed through unchanged.
 */
export function logoSources(url: string | undefined, size: number): { src: string; srcSet?: string } {
  const u = url || DEFAULT_LOGO;
  if (u !== DEFAULT_LOGO) return { src: u };
  const x1 = fit(size);
  const x2 = fit(size * 2);
  return { src: x1, srcSet: x1 === x2 ? undefined : `${x1} 1x, ${x2} 2x` };
}

import { motion, useReducedMotion } from "motion/react";
import { useSite } from "@/lib/site";
import { useIntroDone } from "@/lib/intro";
import { noStop } from "@/lib/format";
import { LinkButton } from "@/components/ui";
import { ArrowRight } from "@/components/icons";

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Full-bleed hero: a real workshop photo with the headline on its calm upper part (the ceiling),
 * the room of students left clear below. A directional scrim in the page colour sits only behind
 * the text, so the photo stays bright and the copy keeps 4.5:1 contrast in both themes.
 */
export function Hero() {
  const { settings } = useSite();
  const ready = useIntroDone();
  const reduce = useReducedMotion();

  // One short entrance for the hero copy: fade and rise 8px, 40ms apart.
  const enter = (i: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 8 },
          animate: ready ? { opacity: 1, y: 0 } : undefined,
          transition: { duration: 0.4, delay: 0.04 * i, ease },
        };

  return (
    <section className="relative flex min-h-[100svh] flex-col overflow-hidden" aria-labelledby="hero-title">
      <div className="absolute inset-0" aria-hidden="true">
        {settings.heroImage && (
          <img
            src={settings.heroImage}
            alt=""
            className="h-full w-full object-cover object-[50%_0%] dark:brightness-[0.8]"
            fetchPriority="high"
            decoding="async"
          />
        )}
        {/* Directional scrim: solid page colour behind the text at the top, clear over the room, then
            back into the page colour at the very bottom so the photo meets the next section softly. */}
        <div className="hero-scrim absolute inset-0" />
      </div>

      <div className="container-x relative grid gap-6 pb-[min(48svh,420px)] pt-28 md:pt-36 lg:grid-cols-12 lg:items-end lg:gap-x-12 lg:pb-[min(44svh,440px)]">
        <h1 id="hero-title" className="lg:col-span-7">
          <motion.span
            className="wordmark-gradient block w-fit whitespace-nowrap font-semibold leading-[0.9]"
            style={{ fontSize: "clamp(3.5rem, 8vw, 7rem)", letterSpacing: "0.02em" }}
            {...enter(0)}
          >
            {settings.shortName.toUpperCase()}
          </motion.span>
          <motion.span
            className="mt-4 block max-w-3xl text-balance text-[clamp(2rem,4vw,3.25rem)] font-medium leading-[1.06] tracking-[-0.03em] text-fg"
            {...enter(1)}
          >
            {noStop(settings.heroHeadline)}
          </motion.span>
        </h1>

        <div className="lg:col-span-5 lg:pb-1">
          <motion.p className="max-w-[36rem] text-[18px] leading-[28px] text-muted md:text-[20px] md:leading-[30px]" {...enter(2)}>
            {noStop(settings.heroSubhead)}
          </motion.p>

          <motion.div className="mt-8 flex flex-wrap gap-3" {...enter(3)}>
            <LinkButton
              href={settings.heroPrimaryCta.href}
              variant="primary"
              label={settings.heroPrimaryCta.label}
              endContent={<ArrowRight size={18} />}
            />
            <LinkButton href={settings.heroSecondaryCta.href} variant="ghost" className="border border-line-strong" label={settings.heroSecondaryCta.label} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

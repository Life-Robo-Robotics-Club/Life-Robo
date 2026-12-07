import { useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router";
import { motion, useReducedMotion } from "motion/react";
import { Button, type ButtonProps } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Skeleton as AstryxSkeleton } from "@astryxdesign/core/Skeleton";
import { cx, isExternal, safeHref } from "@/lib/format";
import { Instagram, Refresh } from "./icons";
import { Figure, type FigureName } from "./Figure";

/* ---------- Image with lazy loading, reserved aspect ratio and graceful fallback ---------- */

interface ImgProps {
  src?: string | null;
  alt: string;
  className?: string;
  imgClassName?: string;
  aspect?: string; // e.g. "16/9"
  priority?: boolean;
  sizes?: string;
  style?: CSSProperties;
  fit?: "cover" | "contain";
}

export function Img({ src, alt, className, imgClassName, aspect, priority, sizes, style, fit = "cover" }: ImgProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const failed = !src || failedSrc === src;
  const loaded = loadedSrc === src;
  return (
    <div
      className={cx("relative overflow-hidden bg-elev", className)}
      style={{ aspectRatio: aspect, ...style }}
    >
      {failed ? (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-elev to-elev-2" role="img" aria-label={alt}>
          <span className="wordmark text-[11px] text-dim">Life Robo</span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : undefined}
          sizes={sizes}
          onLoad={() => setLoadedSrc(src)}
          onError={() => setFailedSrc(src)}
          className={cx(
            "absolute inset-0 h-full w-full transition-opacity duration-300 ease-[var(--ease-apple)]",
            fit === "cover" ? "object-cover" : "object-contain",
            loaded ? "opacity-100" : "opacity-0",
            imgClassName,
          )}
        />
      )}
    </div>
  );
}

/* ---------- Layout blocks and the one page entrance ---------- */

type BlockTag = "div" | "li" | "section" | "article";

/** Plain layout wrapper. Sections no longer fly in on scroll; content is simply there. */
export function Block({ children, className, as: Tag = "div" }: { children: ReactNode; className?: string; as?: BlockTag }) {
  return <Tag className={className}>{children}</Tag>;
}

/**
 * The single entrance on a page: a short fade and 8px rise for its main header, on load (not on
 * scroll). Skipped entirely when the visitor prefers reduced motion.
 */
export function Enter({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/* ---------- Links & buttons that only ever point somewhere real ---------- */

export function SmartLink({
  href,
  children,
  className,
  ariaLabel,
}: {
  href: string | null | undefined;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
}) {
  const h = safeHref(href);
  if (!h) return null;
  // Uploaded files (/media/…) are served by the worker, not the router; open them in a new tab.
  if (isExternal(h) || h.startsWith("/media/")) {
    const web = /^https?:/i.test(h) || h.startsWith("/media/");
    return (
      <a href={h} className={className} aria-label={ariaLabel} {...(web ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {children}
      </a>
    );
  }
  return (
    <Link to={h} className={className} aria-label={ariaLabel}>
      {children}
    </Link>
  );
}

/** Web links and uploaded files open in a new tab; site paths stay in the tab. */
function newTabProps(h: string): { target?: string; rel?: string } {
  return /^https?:/i.test(h) || h.startsWith("//") || h.startsWith("/media/") ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

/**
 * An Astryx Button that is a link, and only when the link is real (same rules as SmartLink).
 * Site paths go through the router (LinkProvider); web links and uploads open in a new tab.
 */
export function LinkButton({
  href,
  download,
  ...props
}: Omit<ButtonProps, "href" | "target" | "rel"> & { href: string | null | undefined; download?: string | boolean }) {
  const h = safeHref(href);
  if (!h) return null;
  // `download` is an anchor attribute; Button forwards unknown props to the link it renders.
  const extra = download ? ({ download: download === true ? "" : download } as Record<string, string>) : null;
  return <Button href={h} {...newTabProps(h)} {...extra} {...props} />;
}

/* ---------- Section header ---------- */

export function SectionHeader({
  eyebrow,
  title,
  intro,
  action,
  id,
  figure,
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  action?: ReactNode;
  id?: string;
  /** A small Hairline figure beside the action, from md up. */
  figure?: { name: FigureName; surface?: "canvas" | "ink" | "elev" };
}) {
  return (
    <Block className="mb-10 flex flex-col gap-6 md:mb-14 md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl">
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h2 id={id} className="headline text-fg">{title}</h2>
        {intro && <p className="mt-5 max-w-2xl text-lg text-muted md:text-xl">{intro}</p>}
      </div>
      {(action || figure) && (
        <div className="flex shrink-0 items-end gap-8">
          {figure && <Figure name={figure.name} surface={figure.surface} width={150} className="hidden md:block" />}
          {action}
        </div>
      )}
    </Block>
  );
}

/* ---------- States ---------- */

/**
 * Astryx Skeleton. Size it with classes (h-4 w-1/3) or style; the `skeleton` class is only a hook
 * for tests that wait for loading to finish.
 */
export function Skeleton({ className, style }: { className?: string; style?: CSSProperties }) {
  return <AstryxSkeleton className={cx("skeleton", className)} style={style} />;
}

export function CardSkeletons({ count = 3, aspect = "4/3" }: { count?: number; aspect?: string }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading">
      {Array.from({ length: count }, (_, i) => (
        <Card key={i} padding={0}>
          <Skeleton className="!h-auto !rounded-none" style={{ aspectRatio: aspect }} />
          <div className="space-y-3 p-6">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-6 w-4/5" />
            <Skeleton className="h-4 w-full" />
          </div>
        </Card>
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  body,
  instagram,
  action,
  figure = "drawer",
}: {
  title: string;
  body?: ReactNode;
  instagram?: string;
  action?: ReactNode;
  /** The Hairline figure drawn above the title; an empty drawer unless the page has a better one. */
  figure?: FigureName;
}) {
  return (
    <Card padding={0} className="flex flex-col items-center gap-4 px-6 py-12 text-center">
      <Figure name={figure} surface="elev" width={140} className="mb-1" />
      <p className="title text-fg">{title}</p>
      {body && <p className="max-w-md text-muted">{body}</p>}
      <div className="flex flex-wrap justify-center gap-3">
        {instagram && <LinkButton href={instagram} variant="ghost" icon={<Instagram size={18} />} label="Follow on Instagram" />}
        {action}
      </div>
    </Card>
  );
}

export function ErrorState({ error, onRetry, compact }: { error?: Error; onRetry?: () => void; compact?: boolean }) {
  return (
    <Card padding={0} role="alert" className={cx("flex flex-col items-center gap-4 text-center", compact ? "px-6 py-8" : "px-6 py-14")}>
      <p className="title text-fg">Something went wrong</p>
      <p className="max-w-md text-muted">{error?.message || "We couldn't load this right now."}</p>
      {onRetry && <Button variant="ghost" onClick={onRetry} icon={<Refresh size={18} />} label="Try again" />}
    </Card>
  );
}

/* ---------- Page hero (inner pages) ---------- */

export function PageHero({
  eyebrow,
  title,
  intro,
  children,
  figure,
  figureTone,
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
  /** A Hairline figure for the page's subject, set right of the text on large screens only. */
  figure?: FigureName;
  figureTone?: "muted" | "accent" | "violet";
}) {
  return (
    <header className="pb-14 pt-36 md:pb-20 md:pt-44">
      <div className="container-x lg:flex lg:items-end lg:justify-between lg:gap-12">
        <Enter className="min-w-0">
          {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
          <h1 className="display max-w-5xl">{title}</h1>
          {intro && <p className="mt-6 max-w-2xl text-lg text-muted md:text-xl">{intro}</p>}
          {children}
        </Enter>
        {figure && <Figure name={figure} tone={figureTone} width={300} className="hidden lg:block" />}
      </div>
    </header>
  );
}

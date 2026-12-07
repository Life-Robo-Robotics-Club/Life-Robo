import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { AnimatePresence, motion } from "motion/react";
import { useSite } from "@/lib/site";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { ArrowRight, Close } from "./icons";

const dayOfYear = () => Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86_400_000);

function RobotIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="8" width="16" height="12" rx="4" />
      <path d="M12 4v4M9 14h.01M15 14h.01M9.5 17.5h5M2 13v3M22 13v3" />
      <circle cx="12" cy="3.5" r="1.2" fill="currentColor" />
    </svg>
  );
}

function Bulb() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3Z" />
    </svg>
  );
}

/** Floating round robot button → "Daily Robo-Fact" popover (facts from settings.roboFacts). */
export function RoboBubble() {
  const { settings } = useSite();
  const facts = settings.roboFacts.filter(Boolean);
  const [open, setOpen] = useState(false);
  const [day] = useState(dayOfYear);
  const [offset, setOffset] = useState(0);
  const location = useLocation();
  const [lastPath, setLastPath] = useState(location.pathname);
  const btn = useRef<HTMLButtonElement>(null);
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btn.current?.focus();
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);

  const fact = facts.length ? facts[(day + offset) % facts.length] : null;

  // Below md the bubble sits over the right end of full-width inputs, so it steps aside on any page whose
  // main content holds a form (join, event registration, quiz). Pure CSS: it also covers forms that
  // appear after data loads, and the bubble never jumps in and out while the user types.
  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3 max-md:[body:has(main_form)_&]:hidden md:bottom-8 md:right-8">
      <AnimatePresence>
        {open && (
          <motion.div
            id="robo-fact"
            role="dialog"
            aria-labelledby="robo-fact-title"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="glass w-[min(340px,calc(100vw-40px))] origin-bottom-right rounded-[20px] border border-line p-5 shadow-[0_8px_24px_rgb(0_0_0/0.4)] light:shadow-[0_8px_24px_rgb(0_0_0/0.08)]"
          >
            <div className="flex items-start justify-between gap-3">
              <p id="robo-fact-title" className="flex items-center gap-2 text-[14px] font-medium text-fg">
                <Bulb /> Daily robo-fact
              </p>
              <IconButton variant="quiet" size="sm" onClick={() => setOpen(false)} className="-mr-2 -mt-2" label="Close" icon={<Close size={16} />} />
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={offset}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="mt-3 text-[15px] leading-relaxed text-fg/90"
                aria-live="polite"
              >
                {fact ?? "Robots are built here every week. Come build one with us."}
              </motion.p>
            </AnimatePresence>
            <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4 text-[14px]">
              {facts.length > 1 ? (
                <Button variant="quiet" size="sm" className="-ml-3.5 hover:text-fg" onClick={() => setOffset((o) => o + 1)} label="Another fact" />
              ) : (
                <span />
              )}
              <Link to="/join" className="link">
                Join the club <ArrowRight size={14} />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <IconButton
        ref={btn}
        variant="primary"
        size="lg"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="robo-fact"
        label={open ? "Close daily robo-fact" : "Open daily robo-fact"}
        className="!h-14 !w-14 shadow-[0_4px_12px_rgb(0_0_0/0.3)] light:shadow-[0_4px_12px_rgb(0_0_0/0.12)]"
        icon={open ? <Close size={22} /> : <RobotIcon size={26} />}
      />
    </div>
  );
}

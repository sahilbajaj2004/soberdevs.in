"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowRight, ArrowUp, AtSign } from "lucide-react";
import { SITE, TEAM } from "@/lib/data";
import { scrollToId } from "@/components/providers/SmoothScroll";
import Magnetic from "@/components/ui/Magnetic";

const PAGES = [
  { href: "/work", label: "Work" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

const LEGAL = [
  { href: "/privacy-policy", label: "Privacy" },
  { href: "/terms-of-service", label: "Terms" },
  { href: "/refund-policy", label: "Refunds" },
] as const;

const WORDMARK = "SOBERDEV".split("");
// Non-linear arrival order matching the reference wordmark's organic pop
const LETTER_DELAYS = [0.06, 0.15, 0.26, 0.11, 0.29, 0.0, 0.2, 0.34] as const;

const LETTER_SPRING = {
  type: "spring" as const,
  stiffness: 290,
  damping: 19,
  mass: 0.9,
};

const HOVER_SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 16,
  mass: 0.7,
};

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const PILL =
  "group inline-flex items-center gap-3.5 rounded-full border border-white/30 px-7 py-4 text-[12px] font-medium uppercase tracking-[0.12em] text-white transition-[background-color,color,border-color] duration-200 hover:border-white hover:bg-white hover:text-black sm:px-8 sm:py-[18px] sm:text-[13px]";

const SOCIAL_LINK =
  "group relative inline-block w-fit pb-1 text-[clamp(1.6rem,2.8vw,2.75rem)] font-normal leading-[1.15] tracking-[-0.025em] text-white transition-colors duration-500 hover:text-indigo-400";

const META_LINK =
  "text-[10px] font-medium uppercase tracking-[0.06em] text-white/60 transition-colors duration-200 hover:text-white";

/**
 * Full-viewport editorial footer inspired by noth.in:
 * - Upper row: tight two-line headline + three outlined pill CTAs on the left,
 *   stacked social links on the right.
 * - Lower canvas: edge-to-edge bold wordmark whose letters rise out of a bottom
 *   baseline mask in a non-linear staggered spring wave, with subtle scroll
 *   parallax and per-letter spring hover on fine-pointer devices.
 * - Bottom bar: real studio credits, legal links, scroll-to-top pill, and
 *   primary route links.
 */
export default function SiteFooter() {
  const year = new Date().getFullYear();
  const reduce = useReducedMotion();
  const footerRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const wordmarkOuterRef = useRef<HTMLDivElement>(null);
  const wordmarkMeasureRef = useRef<HTMLDivElement>(null);
  const [canHover, setCanHover] = useState(false);

  // Observe the untransformed outer wrappers so children translated with y: "112%"
  // never get stuck outside the IntersectionObserver viewport.
  const headlineInView = useInView(headlineRef, { once: true, amount: 0.25 });
  const wordmarkInView = useInView(wordmarkOuterRef, { once: true, amount: 0.12 });

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const sync = () => setCanHover(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Scale the giant wordmark to fit edge-to-edge inside its container regardless
  // of font metrics or viewport width (no gaps, no horizontal overflow).
  useLayoutEffect(() => {
    const outer = wordmarkOuterRef.current;
    const measure = wordmarkMeasureRef.current;
    if (!outer || !measure) return;

    const fit = () => {
      const style = getComputedStyle(outer);
      const avail =
        outer.clientWidth -
        parseFloat(style.paddingLeft) -
        parseFloat(style.paddingRight);
      const measured = measure.scrollWidth;
      if (avail > 0 && measured > 0) {
        const currentPx = parseFloat(getComputedStyle(measure).fontSize);
        const nextPx = (avail / measured) * currentPx * 0.992;
        outer.style.fontSize = `${nextPx}px`;
      }
    };

    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(outer);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ["start end", "end end"],
  });

  // Subtle weighted vertical settle as the user scrolls into/out of the footer
  const wordmarkParallax = useTransform(
    scrollYProgress,
    [0, 1],
    reduce ? [0, 0] : [36, 0],
  );

  const founders = TEAM.slice(0, 2)
    .map((m) => m.name)
    .join(" & ");

  return (
    <footer
      ref={footerRef}
      className="relative z-10 mt-14 flex w-full flex-col justify-between overflow-x-clip bg-black text-white md:mt-20 md:min-h-[100svh]"
    >
      {/* Upper CTA + Socials row */}
      <div className="flex w-full flex-col justify-between gap-10 px-5 pt-12 sm:px-8 md:flex-row md:items-end md:px-6 md:pt-16 lg:pt-20">
        <div>
          <h2
            ref={headlineRef}
            className="font-sans text-[clamp(3.2rem,8.8vw,9.5rem)] font-medium leading-[0.9] tracking-[-0.045em] text-white"
          >
            <span className="block overflow-hidden pb-[0.06em]">
              <motion.span
                className="block"
                initial={reduce ? { opacity: 0 } : { y: "105%" }}
                animate={
                  headlineInView
                    ? reduce
                      ? { opacity: 1 }
                      : { y: "0%" }
                    : undefined
                }
                transition={{ duration: 0.65, ease: EASE_OUT }}
              >
                Got an idea?
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-[0.08em]">
              <motion.span
                className="block"
                initial={reduce ? { opacity: 0 } : { y: "105%" }}
                animate={
                  headlineInView
                    ? reduce
                      ? { opacity: 1 }
                      : { y: "0%" }
                    : undefined
                }
                transition={{ duration: 0.65, delay: 0.07, ease: EASE_OUT }}
              >
                Let&apos;s ship it.
              </motion.span>
            </span>
          </h2>

          <motion.div
            className="mt-10 flex flex-wrap items-center gap-3.5 md:mt-12 md:gap-4"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={
              headlineInView ? { opacity: 1, y: 0 } : undefined
            }
            transition={{ duration: 0.55, delay: 0.14, ease: EASE_OUT }}
          >
            <Magnetic strength={0.35}>
              <a href={SITE.phoneHref} className={PILL}>
                <span>Book a call</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </a>
            </Magnetic>

            <Magnetic strength={0.35}>
              <a href={`mailto:${SITE.email}`} className={PILL}>
                <span>Drop us an email</span>
                <AtSign className="h-4 w-4 transition-transform duration-200 group-hover:rotate-12" />
              </a>
            </Magnetic>

            <Magnetic strength={0.35}>
              <Link href="/contact" className={PILL}>
                <span>Start a project</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </Magnetic>
          </motion.div>
        </div>

        <motion.nav
          aria-label="Social links"
          className="flex flex-col items-start gap-1.5 md:mr-[4vw] md:pb-1"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
          animate={
            headlineInView ? { opacity: 1, y: 0 } : undefined
          }
          transition={{ duration: 0.55, delay: 0.2, ease: EASE_OUT }}
        >
          {SITE.socials.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target={s.href.startsWith("http") ? "_blank" : undefined}
              rel={s.href.startsWith("http") ? "noopener noreferrer" : undefined}
              className={SOCIAL_LINK}
            >
              <span>{s.label}</span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-indigo-500 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100 motion-reduce:transition-none"
              />
            </a>
          ))}
        </motion.nav>
      </div>

      {/* Lower canvas: edge-to-edge bouncing wordmark + bottom credit bar */}
      <div className="mt-10 flex w-full flex-col justify-end md:mt-auto md:pt-8">
        <div
          ref={wordmarkOuterRef}
          className="relative w-full select-none px-3 pb-2 pt-4 text-[18.2vw] sm:px-4 md:pb-3"
        >
          {/* Hidden exact-width ruler using the same font styling */}
          <div
            ref={wordmarkMeasureRef}
            aria-hidden="true"
            className="pointer-events-none invisible absolute left-0 top-0 whitespace-nowrap font-sans text-[100px] font-extrabold uppercase leading-[0.8] tracking-[-0.045em]"
          >
            {SITE.name}
          </div>

          <motion.div
            style={{ y: wordmarkParallax }}
            aria-label={SITE.name}
            className="flex w-full items-end justify-center whitespace-nowrap leading-[0.8]"
          >
            <span className="sr-only">{SITE.name}</span>
            {WORDMARK.map((char, i) => (
              // Extra top padding inside the mask lets spring overshoot rise above
              // resting height without clipping the top edge of the glyph.
              <span
                key={`${char}-${i}`}
                aria-hidden="true"
                className="-mt-[0.16em] inline-block overflow-hidden pt-[0.16em] pb-[0.04em]"
              >
                <motion.span
                  className={`inline-block font-sans font-extrabold uppercase leading-[0.8] tracking-[-0.045em] will-change-transform ${
                    i >= 5 ? "text-indigo-500" : "text-white"
                  }`}
                  style={{ transformOrigin: "50% 100%" }}
                  initial={reduce ? { opacity: 0 } : { y: "112%" }}
                  animate={
                    wordmarkInView
                      ? reduce
                        ? { opacity: 1 }
                        : { y: "0%" }
                      : undefined
                  }
                  transition={
                    reduce
                      ? { duration: 0.45, delay: LETTER_DELAYS[i] * 0.5 }
                      : { ...LETTER_SPRING, delay: LETTER_DELAYS[i] }
                  }
                  whileHover={
                    canHover && !reduce
                      ? { y: "-8%", scaleY: 1.05, transition: HOVER_SPRING }
                      : undefined
                  }
                >
                  {char}
                </motion.span>
              </span>
            ))}
          </motion.div>
        </div>

        {/* Bottom metadata bar */}
        <div className="flex w-full flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-medium tracking-[0.02em] text-white/80">
            <span>
              ©{year}  Founded by {founders} {" "}
              <a
                href={SITE.phoneHref}
                className="transition-colors hover:text-white"
              >
                {SITE.phone}
              </a>
            </span>
            <span className="text-white/30" aria-hidden="true">
              ·
            </span>
            <a
              href={SITE.maps}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/60 transition-colors hover:text-white"
            >
              {SITE.location}
            </a>
            <span className="text-white/30" aria-hidden="true">
              ·
            </span>
            <nav aria-label="Legal links" className="inline-flex items-center gap-3">
              {LEGAL.map((l) => (
                <Link key={l.href} href={l.href} className={META_LINK}>
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 lg:justify-end lg:gap-8">
            <button
              type="button"
              onClick={() => scrollToId("__top")}
              className="group inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-black transition-transform duration-200 hover:scale-[1.03] active:scale-[0.97]"
              aria-label="Back to top"
            >
              <span>Back to top</span>
              <ArrowUp className="h-3 w-3 transition-transform duration-200 group-hover:-translate-y-0.5" />
            </button>

            <nav aria-label="Footer navigation" className="flex items-center gap-4 sm:gap-5">
              {PAGES.map((p) => (
                <Link
                  key={p.href}
                  href={p.href}
                  className="text-[10px] font-semibold uppercase tracking-[0.08em] text-white/85 transition-colors duration-200 hover:text-white"
                >
                  {p.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
}

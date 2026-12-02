/**
 * HelixRibbonHero — HerHealth AI hero with a strictly contained right-column
 * showcase card deck (one active tilted card with blurred depth cards behind).
 */

"use client";

import * as React from "react";
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  FileText,
  Fingerprint,
  LayoutDashboard,
  Sparkles,
} from "lucide-react";
import { Link } from "./Link";
import { cn } from "./cn";

export type HelixProject = {
  /** Optional image or visual source. */
  src?: string;
  /** Card title displayed inside the card (>= 16px). */
  title: string;
  /** Short supporting subtitle inside the card and synced caption pill. */
  subtitle?: string;
  /** Optional small category eyebrow inside the card. */
  category?: string;
  /** Optional existing app route associated with this capability. */
  href?: string;
};

export interface HelixLink {
  label: string;
  href: string;
}

export interface HelixCTA {
  label: string;
  href: string;
}

export interface HelixRibbonHeroProps {
  eyebrow?: string;
  heading?: string;
  supportingText?: string;
  primaryCta?: HelixCTA;
  secondaryCta?: HelixCTA;
  trustMessage?: string;
  projects?: HelixProject[];
  links?: HelixLink[];
  autoPlay?: boolean;
  className?: string;
}

const DEFAULT_PROJECTS: HelixProject[] = [
  {
    title: "Cycle Tracking",
    category: "Daily patterns",
    subtitle: "Log period dates, flow intensity, and symptoms to see your personal cycle baseline.",
    href: "/cycle-tracking",
  },
  {
    title: "Anemia Screening",
    category: "Research prototype",
    subtitle: "Subtle fingernail and lower-eyelid photo guidance for early awareness alongside CBC care.",
    href: "/screening/anemia",
  },
  {
    title: "Wellness Journal",
    category: "Private notes",
    subtitle: "Reflect daily on mood, sleep quality, and energy patterns stored locally on your device.",
    href: "/journal",
  },
  {
    title: "Health Education",
    category: "Evidence-based",
    subtitle: "Read clear guides on menstrual health, iron nutrition, PCOS, and when to seek care.",
    href: "/education",
  },
  {
    title: "Health Dashboard",
    category: "Personal snapshot",
    subtitle: "Review recent cycle logs, screening history, and recommended next steps in one place.",
    href: "/dashboard",
  },
  {
    title: "Reports & History",
    category: "Clinician prep",
    subtitle: "Keep organized screening and cycle summaries ready for informed clinic visits.",
    href: "/reports",
  },
];

const CARD_ICONS = [
  Calendar,
  Fingerprint,
  BookMarked,
  BookOpen,
  LayoutDashboard,
  FileText,
] as const;

const CSS = [
  ".hrh-root{position:relative;overflow:hidden;isolation:isolate;width:100%;--hrh-bg:#F8F4EE;--hrh-fg:#292323;--hrh-accent:#6E1F2D;--hrh-blush:#EACBD2;--hrh-beige:#E5D9D0;background:radial-gradient(circle at 86% 20%,rgba(234,203,210,0.42),transparent 46%),var(--hrh-bg);color:var(--hrh-fg);border-bottom:1px solid var(--hrh-beige);font-family:var(--font-body,'Nunito Sans',system-ui,sans-serif)}",
  ".hrh-layout{position:relative;z-index:1;max-width:1120px;margin:0 auto;padding:clamp(2.5rem,5vw,4.5rem) 1.5rem;display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,0.95fr);align-items:center;gap:clamp(2rem,4vw,3.5rem)}",
  ".hrh-copy{position:relative;z-index:1;min-width:0}",
  ".hrh-eyebrow{display:inline-flex;align-items:center;gap:.45rem;margin:0 0 1rem;padding:.35rem .85rem;border-radius:9999px;background:rgba(234,203,210,0.45);border:1px solid rgba(110,31,45,0.2);color:var(--hrh-accent);font-size:.75rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;line-height:1.2}",
  ".hrh-heading{margin:0 0 1.25rem;color:var(--hrh-fg);font-family:var(--font-heading,Georgia,serif);font-size:clamp(2.1rem,4vw,3.15rem);font-weight:700;line-height:1.12;letter-spacing:-0.02em}",
  ".hrh-supporting{margin:0 0 1.75rem;max-width:34rem;color:rgba(41,35,35,0.85);font-size:1.0625rem;line-height:1.55}",
  ".hrh-actions{display:flex;flex-wrap:wrap;gap:.75rem;align-items:center;margin-bottom:1.25rem}",
  ".hrh-btn-primary{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;min-height:44px;padding:.75rem 1.4rem;border-radius:.625rem;background:var(--hrh-accent);color:#FFFFFF;font-size:.9375rem;font-weight:600;text-decoration:none;white-space:nowrap;box-shadow:0 8px 20px -10px rgba(110,31,45,0.55);transition:background-color .18s ease,transform .18s ease}",
  ".hrh-btn-primary:hover{background:#561622;transform:translateY(-1px)}",
  ".hrh-btn-secondary{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;min-height:44px;padding:.75rem 1.35rem;border-radius:.625rem;background:#FFFFFF;color:var(--hrh-accent);border:1px solid var(--hrh-beige);font-size:.9375rem;font-weight:600;text-decoration:none;white-space:nowrap;box-shadow:0 4px 14px -8px rgba(41,35,35,0.14);transition:background-color .18s ease,border-color .18s ease,transform .18s ease}",
  ".hrh-btn-secondary:hover{background:#F5EFE6;border-color:var(--hrh-accent);transform:translateY(-1px)}",
  ".hrh-trust{margin:0;display:flex;align-items:center;gap:.5rem;color:rgba(41,35,35,0.78);font-size:.875rem;font-weight:600;line-height:1.5}",
  ".hrh-trust-dot{width:8px;height:8px;border-radius:9999px;background:var(--hrh-accent);flex-shrink:0}",
  ".hrh-media-col{position:relative;min-width:0;width:100%}",
  ".hrh-stage-box{position:relative;overflow:hidden;isolation:isolate;width:100%;height:340px;border-radius:1.25rem;border:1px solid var(--hrh-beige);background:radial-gradient(circle at 50% 45%,rgba(234,203,210,0.42),rgba(255,253,249,0.78) 72%);box-shadow:0 16px 40px -24px rgba(110,31,45,0.22)}",
  ".hrh-scene{position:absolute;inset:0;z-index:0;pointer-events:none;display:flex;align-items:center;justify-content:center;padding:24px}",
  ".hrh-deck-card{position:absolute;width:min(330px,calc(100% - 56px));border-radius:1rem;background:#FFFFFF;border:1px solid #E5D9D0;box-shadow:0 14px 36px -16px rgba(41,35,35,0.2),0 4px 12px -4px rgba(110,31,45,0.08);overflow:hidden;transition:opacity .55s ease,transform .55s cubic-bezier(.22,.8,.28,1),filter .55s ease;will-change:transform,opacity}",
  ".hrh-deck-card[data-role=active]{opacity:1;filter:none;z-index:3;transform:rotate(-4deg) scale(1)}",
  ".hrh-deck-card[data-role=prev]{opacity:0.32;filter:blur(3px);z-index:1;transform:translateX(-30px) translateY(10px) rotate(-7deg) scale(0.84)}",
  ".hrh-deck-card[data-role=next]{opacity:0.28;filter:blur(3.5px);z-index:1;transform:translateX(30px) translateY(12px) rotate(7deg) scale(0.84)}",
  ".hrh-deck-card[data-role=hidden]{opacity:0;filter:blur(4px);z-index:0;transform:scale(0.76)}",
  ".hrh-card-head{display:flex;align-items:center;justify-content:space-between;gap:.75rem;padding:.95rem 1.25rem;background:#F8F4EE;border-bottom:1px solid #E5D9D0}",
  ".hrh-card-icon{width:36px;height:36px;border-radius:.625rem;background:rgba(234,203,210,0.55);color:var(--hrh-accent);display:inline-flex;align-items:center;justify-content:center;flex-shrink:0}",
  ".hrh-card-cat{font-size:.75rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--hrh-accent);white-space:nowrap}",
  ".hrh-card-body{padding:1.25rem;background:#FFFFFF}",
  ".hrh-card-title{margin:0 0 .5rem;font-family:var(--font-heading,Georgia,serif);font-size:1.1875rem;font-weight:700;line-height:1.3;color:#292323}",
  ".hrh-card-sub{margin:0;font-size:.9375rem;line-height:1.5;color:rgba(41,35,35,0.82)}",
  ".hrh-controls{position:relative;z-index:1;margin-top:1rem;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.75rem}",
  ".hrh-caption-pill{display:inline-flex;align-items:center;gap:.5rem;padding:.45rem .9rem;border-radius:9999px;background:#FFFFFF;border:1px solid #E5D9D0;box-shadow:0 4px 14px -8px rgba(41,35,35,0.16);font-size:.8125rem;font-weight:600;color:#292323;max-width:100%}",
  ".hrh-caption-dot{width:7px;height:7px;border-radius:9999px;background:var(--hrh-accent);flex-shrink:0}",
  ".hrh-nav-group{display:inline-flex;align-items:center;gap:.4rem}",
  ".hrh-arrow-btn{width:36px;height:36px;min-height:36px;border-radius:9999px;border:1px solid #E5D9D0;background:#FFFFFF;color:#6E1F2D;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;transition:background-color .15s ease,border-color .15s ease}",
  ".hrh-arrow-btn:hover{background:#F5EFE6;border-color:#6E1F2D}",
  ".hrh-dots{display:inline-flex;align-items:center;gap:.35rem;padding:0 .25rem}",
  ".hrh-dot-btn{width:10px;height:10px;min-height:10px;padding:0;border-radius:9999px;border:1px solid rgba(110,31,45,0.4);background:transparent;cursor:pointer;transition:background-color .15s ease,transform .15s ease}",
  ".hrh-dot-btn[aria-current=true]{background:#6E1F2D;border-color:#6E1F2D;transform:scale(1.15)}",
  ".hrh-links{display:flex;flex-wrap:wrap;gap:.65rem;margin-top:1rem}",
  ".hrh-links a{font-size:.875rem;font-weight:600;color:var(--hrh-accent);text-decoration:none}",
  ".hrh-links a:hover{text-decoration:underline}",
  "@media (max-width:900px){.hrh-layout{grid-template-columns:1fr;gap:2rem}.hrh-stage-box{height:310px}}",
  "@media (prefers-reduced-motion:reduce){.hrh-deck-card{transition:none}.hrh-deck-card[data-role=active]{transform:none}.hrh-deck-card[data-role=prev],.hrh-deck-card[data-role=next]{display:none}}",
].join("\n");

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeSine = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t);

const PHASE = {
  gridScroll: [0.8, 1] as const,
} as const;

export function gridScroll(p: number) {
  return easeInOut(seg(p, PHASE.gridScroll[0], PHASE.gridScroll[1]));
}

const AUTO = { play: 10000, hold: 2400, rewind: 3400, rest: 1600 };
export function autoProgress(ms: number) {
  const cycle = AUTO.play + AUTO.hold + AUTO.rewind + AUTO.rest;
  const m = ((ms % cycle) + cycle) % cycle;
  if (m < AUTO.play) return easeSine(m / AUTO.play);
  if (m < AUTO.play + AUTO.hold) return 1;
  if (m < AUTO.play + AUTO.hold + AUTO.rewind)
    return 1 - easeSine((m - AUTO.play - AUTO.hold) / AUTO.rewind);
  return 0;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

const ROTATE_INTERVAL_MS = 4000;

export function HelixRibbonHero({
  eyebrow = "YOUR HEALTH, UNDERSTOOD",
  heading = "Your Health. Your Rhythm. Your Future.",
  supportingText = "Understand your body, track your wellness, and make informed health decisions with HerHealth AI.",
  primaryCta = { label: "Explore Your Health", href: "/dashboard" },
  secondaryCta = { label: "Start Tracking", href: "/cycle-tracking" },
  trustMessage = "Your wellness journey, supported by intelligent health insights.",
  projects = DEFAULT_PROJECTS,
  links,
  autoPlay = true,
  className,
}: HelixRibbonHeroProps) {
  const headingId = React.useId();
  const rootRef = React.useRef<HTMLElement | null>(null);

  const [ready, setReady] = React.useState(false);
  const [reducedMotion, setReducedMotion] = React.useState<boolean>(() =>
    prefersReducedMotion()
  );
  const [pageVisible, setPageVisible] = React.useState<boolean>(() =>
    typeof document === "undefined" ? true : !document.hidden
  );
  const [inViewport, setInViewport] = React.useState<boolean>(true);
  const [activeIndex, setActiveIndex] = React.useState<number>(0);

  const activeProjects = projects.length > 0 ? projects : DEFAULT_PROJECTS;
  const count = activeProjects.length;
  const isAnimating = autoPlay && !reducedMotion && pageVisible && inViewport && count > 1;

  React.useEffect(() => {
    setReady(true);
  }, []);

  React.useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);

    const onChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };

    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  React.useEffect(() => {
    if (typeof document === "undefined") return;
    const onVisibilityChange = () => {
      setPageVisible(!document.hidden);
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInViewport(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    if (!isAnimating) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, ROTATE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [isAnimating, count, activeIndex]);

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + count) % count);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % count);
  };

  const prevIndex = (activeIndex - 1 + count) % count;
  const nextIndex = (activeIndex + 1) % count;
  const activeProject = activeProjects[activeIndex % count] ?? activeProjects[0];

  return (
    <section
      ref={rootRef}
      className={cn("hrh-root", className)}
      data-ready={ready ? "true" : "false"}
      data-animating={isAnimating ? "true" : "false"}
      aria-labelledby={headingId}
    >
      <style>{CSS}</style>

      <div className="hrh-layout">
        {/* Left column: Hero copy and CTAs */}
        <div className="hrh-copy">
          <p className="hrh-eyebrow">
            <Sparkles size={13} aria-hidden="true" />
            <span>{eyebrow}</span>
          </p>

          <h1 id={headingId} className="hrh-heading">
            {heading}
          </h1>

          <p className="hrh-supporting">{supportingText}</p>

          <div className="hrh-actions">
            <Link to={primaryCta.href} className="hrh-btn-primary">
              <span>{primaryCta.label}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link to={secondaryCta.href} className="hrh-btn-secondary">
              <span>{secondaryCta.label}</span>
            </Link>
          </div>

          <p className="hrh-trust">
            <span className="hrh-trust-dot" aria-hidden="true" />
            <span>{trustMessage}</span>
          </p>

          {links && links.length > 0 && (
            <nav className="hrh-links" aria-label="Featured health sections">
              {links.map((item) => (
                <Link key={`${item.href}-${item.label}`} to={item.href}>
                  {item.label}
                </Link>
              ))}
            </nav>
          )}
        </div>

        {/* Right column: Contained single-card showcase with blurred depth cards */}
        <div className="hrh-media-col">
          <div className="hrh-stage-box">
            <div className="hrh-scene" aria-hidden="true">
              {activeProjects.map((project, idx) => {
                const IconComponent =
                  CARD_ICONS[idx % CARD_ICONS.length] ?? Calendar;
                let role: "active" | "prev" | "next" | "hidden" = "hidden";
                if (idx === activeIndex) {
                  role = "active";
                } else if (!reducedMotion && count > 1 && idx === prevIndex) {
                  role = "prev";
                } else if (!reducedMotion && count > 2 && idx === nextIndex) {
                  role = "next";
                }

                return (
                  <div
                    key={project.title}
                    className="hrh-deck-card"
                    data-role={role}
                    style={
                      reducedMotion && role === "active"
                        ? { transform: "none" }
                        : undefined
                    }
                  >
                    <div className="hrh-card-head">
                      <span className="hrh-card-icon">
                        <IconComponent size={18} aria-hidden="true" />
                      </span>
                      <span className="hrh-card-cat">
                        {project.category ?? "HerHealth AI"}
                      </span>
                    </div>
                    <div className="hrh-card-body">
                      <p className="hrh-card-title">{project.title}</p>
                      {project.subtitle ? (
                        <p className="hrh-card-sub">{project.subtitle}</p>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Synced caption pill + prev/next dots below the card box (never overlapping) */}
          <div className="hrh-controls">
            {activeProject ? (
              <div className="hrh-caption-pill">
                <span className="hrh-caption-dot" aria-hidden="true" />
                <span>{activeProject.title}</span>
              </div>
            ) : (
              <span />
            )}

            {count > 1 && (
              <div className="hrh-nav-group">
                <button
                  type="button"
                  onClick={goPrev}
                  className="hrh-arrow-btn"
                  aria-label="Previous feature card"
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                </button>

                <div className="hrh-dots">
                  {activeProjects.map((project, idx) => (
                    <button
                      key={project.title}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className="hrh-dot-btn"
                      aria-label={`Show ${project.title}`}
                      aria-current={idx === activeIndex ? "true" : undefined}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={goNext}
                  className="hrh-arrow-btn"
                  aria-label="Next feature card"
                >
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default HelixRibbonHero;

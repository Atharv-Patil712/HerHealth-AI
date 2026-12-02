import * as React from "react";
import { useTranslation } from "react-i18next";
import { Link } from "../components/ui/Link";
import { HelixRibbonHero } from "../components/ui/helix-ribbon-hero";
import {
  Droplets,
  BookOpen,
  BookMarked,
  ShieldCheck,
  Heart,
  Eye,
  Fingerprint,
} from "lucide-react";

export default function Home() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen">
      {/* Hero (scene strictly contained inside right column) */}
      <HelixRibbonHero
        eyebrow={t("home.hero.eyebrow")}
        heading={t("home.hero.heading")}
        supportingText={t("home.hero.subtitle")}
        primaryCta={{ label: t("home.hero.primary_cta"), href: "/dashboard" }}
        secondaryCta={{ label: t("home.hero.explore"), href: "/cycle-tracking" }}
        trustMessage={t("home.hero.trust")}
      />

      {/* Features */}
      <section className="section bg-white" aria-label="Features">
        <div className="page-container">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            <FeatureCard
              icon={<Droplets size={22} className="text-deep" />}
              eyebrow={t("home.features.tracking.eyebrow")}
              title={t("home.features.tracking.title")}
              description={t("home.features.tracking.description")}
              cta={t("home.features.tracking.cta")}
              href="/cycle-tracking"
            />
            <FeatureCard
              icon={<BookOpen size={22} className="text-deep" />}
              eyebrow={t("home.features.education.eyebrow")}
              title={t("home.features.education.title")}
              description={t("home.features.education.description")}
              cta={t("home.features.education.cta")}
              href="/education"
            />
            <FeatureCard
              icon={<BookMarked size={22} className="text-deep" />}
              eyebrow={t("home.features.journal.eyebrow")}
              title={t("home.features.journal.title")}
              description={t("home.features.journal.description")}
              cta={t("home.features.journal.cta")}
              href="/journal"
            />
          </div>
        </div>
      </section>

      {/* Privacy section */}
      <section className="section bg-cream border-t border-border" aria-labelledby="privacy-heading">
        <div className="page-container">
          <div className="max-w-xl mx-auto text-center mb-10">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-white border border-border shadow-soft mb-4">
              <ShieldCheck size={22} className="text-deep" />
            </div>
            <h2 id="privacy-heading" className="text-display-md font-serif text-ink mb-4">
              {t("home.privacy.heading")}
            </h2>
            <p className="text-ink/80 leading-[1.5]">{t("home.privacy.text")}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto items-stretch">
            <PrivacyCard
              title={t("home.privacy.items.local.title")}
              body={t("home.privacy.items.local.body")}
            />
            <PrivacyCard
              title={t("home.privacy.items.nocollect.title")}
              body={t("home.privacy.items.nocollect.body")}
            />
            <PrivacyCard
              title={t("home.privacy.items.control.title")}
              body={t("home.privacy.items.control.body")}
            />
          </div>
        </div>
      </section>

      {/* Anemia screening teaser */}
      <section className="section bg-white border-t border-border" aria-labelledby="screening-heading">
        <div className="page-container">
          <div className="md:flex md:items-center md:gap-12">
            <div className="md:w-1/2">
              <p className="text-xs font-sans font-semibold text-deep tracking-wider uppercase mb-3">
                {t("home.features.screening.eyebrow")}
              </p>
              <h2 id="screening-heading" className="text-display-md font-serif text-ink mb-6">
                {t("home.features.screening.title")}
              </h2>
              <p className="text-ink/80 mb-6 leading-[1.5]">
                {t("home.features.screening.description")}
              </p>
              <div className="rounded-xl border border-deep/20 bg-cream p-5">
                <p className="font-semibold text-deep mb-2">{t("home.features.screening.honest_title")}</p>
                <p className="text-sm text-deep/90 leading-[1.5]">{t("home.features.screening.honest_text")}</p>
              </div>
              <Link
                to="/screening/anemia"
                className="inline-block mt-6 px-0 text-sm font-semibold text-deep hover:underline"
              >
                Explore screening prototype →
              </Link>
            </div>
            <div className="md:w-1/2 mt-10 md:mt-0">
              <ScreeningIllustration />
            </div>
          </div>
        </div>
      </section>

      {/* Education preview */}
      <section className="section bg-blush border-t border-border" aria-labelledby="education-preview-heading">
        <div className="page-container">
          <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
            <h2 id="education-preview-heading" className="text-display-md font-serif text-ink">
              Featured Health Articles
            </h2>
            <Link to="/education" className="px-0 text-sm font-semibold text-deep hover:underline">
              {t("home.education_browse")} →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {[
              { title: "Understanding anemia and iron deficiency", category: "Anemia", time: "5 min read", href: "/education" },
              { title: "Menstrual health: what is typical and what is not", category: "Menstrual health", time: "5 min read", href: "/education" },
              { title: "When to seek medical attention", category: "Care guidance", time: "4 min read", href: "/education" },
            ].map((card) => (
              <Link
                key={card.title}
                to={card.href}
                className="group flex flex-col h-full justify-between bg-white rounded-xl border border-border p-6 shadow-soft hover:shadow-softLG transition-shadow"
              >
                <span className="text-xs text-deep font-semibold">{card.category} · {card.time}</span>
                <p className="mt-3 font-serif text-lg text-ink group-hover:text-deep transition-colors leading-[1.4]">
                  {card.title}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({
  icon,
  eyebrow,
  title,
  description,
  cta,
  href,
}: {
  icon: React.ReactNode;
  eyebrow: string;
  title: string;
  description: string;
  cta: string;
  href: string;
}) {
  return (
    <div className="flex flex-col h-full rounded-2xl bg-white border border-border p-7 shadow-soft">
      <div className="w-10 h-10 rounded-xl bg-rose flex items-center justify-center mb-4 shrink-0">
        {icon}
      </div>
      <p className="text-xs font-semibold text-deep uppercase tracking-wider mb-2">{eyebrow}</p>
      <h3 className="font-serif text-xl font-semibold text-ink mb-3 leading-snug">{title}</h3>
      <p className="text-sm text-ink/80 leading-[1.5] mb-6">{description}</p>
      <Link
        to={href}
        className="mt-auto pt-2 px-0 text-sm font-semibold text-deep hover:underline inline-flex items-center gap-1"
      >
        {cta}
      </Link>
    </div>
  );
}

function PrivacyCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex flex-col h-full bg-white rounded-xl border border-border p-6 shadow-soft">
      <div className="w-8 h-8 rounded-lg bg-sage/30 flex items-center justify-center mb-3 shrink-0">
        <Heart size={14} className="text-deep" />
      </div>
      <p className="font-semibold text-ink text-sm mb-2">{title}</p>
      <p className="text-sm text-ink/75 leading-[1.5]">{body}</p>
    </div>
  );
}

function ScreeningIllustration() {
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border bg-white p-6 shadow-soft">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-rose border border-border flex items-center justify-center shrink-0">
            <Eye size={18} className="text-deep" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold text-deep uppercase tracking-wider mb-1">
              Example · Inner lower eyelid
            </p>
            <p className="text-sm font-medium text-ink leading-[1.5]">
              Gently pull the lower lid down in bright, even daylight without filters.
            </p>
            <p className="text-xs text-ink/75 mt-2 leading-[1.5]">
              Well-lit and unfiltered. Skin tone and lighting affect how pale an eyelid appears.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-white p-6 shadow-soft">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-rose border border-border flex items-center justify-center shrink-0">
            <Fingerprint size={18} className="text-deep" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold text-deep uppercase tracking-wider mb-1">
              Example · Fingernail and nail bed
            </p>
            <p className="text-sm font-medium text-ink leading-[1.5]">
              Hold a clean, unpolished fingernail steady under natural light.
            </p>
            <p className="text-xs text-ink/75 mt-2 leading-[1.5]">
              Natural nails only, daylight, no filters.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, FileText, Scale } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import {
  LEGAL_DOCUMENTS,
  LEGAL_SLUGS,
  LEGAL_UPDATED_AT,
  type LegalDocument,
} from "@/lib/legal";

function formatUpdated(locale: string): string {
  const tag =
    locale === "ar" ? "ar-MA" : locale === "en" ? "en-GB" : "fr-MA";

  try {
    return new Intl.DateTimeFormat(tag, {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(`${LEGAL_UPDATED_AT}T12:00:00Z`));
  } catch {
    return LEGAL_UPDATED_AT;
  }
}

export function LegalView({ document }: { document: LegalDocument }) {
  const { locale, t } = useStore();
  const updated = formatUpdated(locale);

  return (
    <article className="min-h-screen">
      {/* Header Hero */}
      <section className="relative flex min-h-[92vh] items-center overflow-hidden border-b border-line/70 bg-ink text-white lg:h-[640px] lg:min-h-0">
        <Image
          src="https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=2000&q=85"
          alt="Mentions légales Cooperative Tanakra Atlas"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink/95 via-ink/80 to-ink/40" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-transparent to-black/50" />
        <div className="pointer-events-none absolute inset-0 bg-zellige opacity-20 mix-blend-overlay" />
        <div className="container-page relative z-10 flex flex-col items-center py-16 text-center sm:py-24 lg:py-10">
          <nav
            aria-label={t("Fil d’Ariane", "Breadcrumb", "مسار التنقل")}
            className="flex items-center justify-center gap-2 text-[0.66rem] uppercase tracking-[0.2em] text-white/60"
          >
            <Link href="/" className="transition hover:text-gold">
              {t("Accueil", "Home", "الرئيسية")}
            </Link>
            <span>/</span>
            <span className="text-gold">{document.title[locale]}</span>
          </nav>

          <header className="mt-8 max-w-3xl">
            <h1 className="mx-auto max-w-3xl text-balance font-serif text-[2.9rem] font-semibold leading-[1.02] tracking-[-0.035em] text-white sm:text-[4.2rem]">
              {document.title[locale]}
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-pretty text-sm leading-[1.8] text-white/80 sm:text-base">
              {document.intro[locale]}
            </p>
            <p className="mt-4 text-[0.7rem] uppercase tracking-[0.16em] text-white/60">
              {t("Dernière mise à jour", "Last updated", "آخر تحديث")} · {updated}
            </p>
          </header>
        </div>
      </section>

      <div className="container-page py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[16rem_1fr] lg:gap-16">
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <p className="flex items-center gap-2 text-[0.64rem] font-bold uppercase tracking-[0.2em] text-ink/60">
            <FileText className="h-3.5 w-3.5 text-terracotta" />
            {t("Documents", "Documents", "الوثائق")}
          </p>
          <ul className="mt-4 space-y-2 border-l border-line pl-4">
            {LEGAL_SLUGS.map((slug) => {
              const item = LEGAL_DOCUMENTS[slug];
              const active = slug === document.slug;

              return (
                <li key={slug}>
                  <Link
                    href={`/legal/${slug}`}
                    aria-current={active ? "page" : undefined}
                    className={
                      active
                        ? "text-sm font-semibold text-terracotta"
                        : "text-sm text-ink/65 transition hover:text-terracotta"
                    }
                  >
                    {item.title[locale]}
                  </Link>
                </li>
              );
            })}
          </ul>
        </aside>

        <div className="max-w-3xl space-y-10">
          {document.sections.map((section, index) => (
            <section key={index} id={`section-${index + 1}`}>
              <h2 className="font-serif text-2xl font-semibold leading-tight text-ink">
                {section.heading[locale]}
              </h2>

              {section.paragraphs?.map((paragraph, pIndex) => (
                <div key={pIndex} className="mt-3 space-y-3">
                  {paragraph[locale].map((text, textIndex) => (
                    <p
                      key={textIndex}
                      className="text-[0.92rem] leading-[1.85] text-ink/75"
                    >
                      {text}
                    </p>
                  ))}
                </div>
              ))}

              {section.bullets?.map((list, listIndex) => (
                <ul key={listIndex} className="mt-4 space-y-2.5">
                  {list[locale].map((text, textIndex) => (
                    <li
                      key={textIndex}
                      className="flex gap-3 text-[0.92rem] leading-[1.8] text-ink/75"
                    >
                      <span
                        aria-hidden
                        className="mt-[0.65rem] h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta"
                      />
                      <span>{text}</span>
                    </li>
                  ))}
                </ul>
              ))}
            </section>
          ))}

          <div className="rounded-2xl border border-line bg-surface/60 p-5">
            <p className="text-sm leading-relaxed text-ink/75">
              {t(
                "Une question sur un point précis ? Écrivez-nous à sbobilahcen@gmail.com — nous répondons personnellement.",
                "A question about a specific point? Write to sbobilahcen@gmail.com — we answer personally.",
                "هل لديك سؤال حول نقطة معينة؟ اكتب إلى sbobilahcen@gmail.com — نجيب شخصياً.",
              )}
            </p>
            <Link
              href="/faq"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-terracotta transition hover:gap-2.5"
            >
              {t("Consulter la FAQ", "Read the FAQ", "اطّلع على الأسئلة الشائعة")}
              <ArrowRight className="h-4 w-4 rtl-flip" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  </article>
  );
}

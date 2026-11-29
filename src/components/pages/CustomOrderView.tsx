"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Clock3,
  Layers,
  Loader2,
  Mail,
  MapPin,
  Palette,
  PencilRuler,
  Phone,
  Ruler,
  Scissors,
  Sparkles,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useStore } from "@/context/StoreContext";
import {
  bespokeQuoteForColors,
  bespokeUnitLabel,
  type BespokeColorPrice,
} from "@/lib/bespoke";
import {
  CUSTOM_LENGTH_STEP_CM,
  CUSTOM_MAX_LENGTH_CM,
  CUSTOM_MAX_WIDTH_CM,
  CUSTOM_MIN_LENGTH_CM,
  CUSTOM_MIN_WIDTH_CM,
  CUSTOM_WIDTH_STEP_CM,
  MAX_WOOL_COLOURS,
  customAreaM2,
  customDepositMad,
  customLeadTimeWeeks,
} from "@/lib/custom";
import type { Locale } from "@/lib/i18n";
import { FALLBACK_RATES, convertFromMad, formatPrice } from "@/lib/money";
import { cn } from "@/lib/utils";
import { getSupportWhatsAppLink } from "@/lib/whatsapp";

const PATTERNS = [
  {
    id: "diamonds",
    labelFr: "Losanges",
    labelEn: "Diamonds",
    hintFr: "Le répertoire berbère classique, rythmé et symétrique.",
    hintEn: "The classic Berber repertoire, rhythmic and symmetrical.",
  },
  {
    id: "frieze",
    labelFr: "Frises géométriques",
    labelEn: "Geometric friezes",
    hintFr: "Des bandes horizontales, comme un tissage de passage.",
    hintEn: "Horizontal bands, like a threshold weaving.",
  },
  {
    id: "floral",
    labelFr: "Motifs floraux",
    labelEn: "Floral motifs",
    hintFr: "Plus libre, inspiré des jardins de l’Atlas.",
    hintEn: "Freer, inspired by Atlas gardens.",
  },
  {
    id: "free",
    labelFr: "Composition libre",
    labelEn: "Free composition",
    hintFr: "Nous dessinons ensemble à partir de vos références.",
    hintEn: "We sketch together from your references.",
  },
] as const;

interface Errors {
  fullName?: string;
  email?: string;
  phone?: string;
  colours?: string;
}

interface CustomOrderResponse {
  customOrder: {
    id: string;
    reference: string;
    status: string;
    budgetMad: number;
    deposit: {
      percent: number;
      amountMad: number;
      amount: number;
      currency: string;
      formatted: string;
    };
    woolColors: string[];
    pattern: string | null;
    createdAt: string;
  };
}

function colorLabel(color: BespokeColorPrice, locale: Locale): string {
  if (locale === "ar" && color.nameAr) return color.nameAr;
  if (locale === "en" && color.nameEn) return color.nameEn;
  return color.nameFr;
}

export function CustomOrderView() {
  const { rugs, locale, t, currency } = useStore();
  const reduceMotion = useReducedMotion();

  const bespokeRugs = useMemo(
    () =>
      rugs.filter(
        (rug) => rug.isMadeToOrder && rug.bespokeColorPrices.length > 0,
      ),
    [rugs],
  );

  const [selectedRugId, setSelectedRugId] = useState(
    bespokeRugs[0]?.id ?? "",
  );
  const [widthCm, setWidthCm] = useState(200);
  const [lengthCm, setLengthCm] = useState(300);
  const [colours, setColours] = useState<string[]>([]);
  const [pattern, setPattern] = useState<string>("diamonds");
  const [brief, setBrief] = useState("");
  const [inspirationUrls, setInspirationUrls] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<CustomOrderResponse["customOrder"] | null>(
    null,
  );

  const selectedRug =
    bespokeRugs.find((rug) => rug.id === selectedRugId) ?? null;

  useEffect(() => {
    if (bespokeRugs.length > 0 && !selectedRug) {
      setSelectedRugId(bespokeRugs[0].id);
    }
  }, [bespokeRugs, selectedRug]);

  useEffect(() => {
    setColours(
      selectedRug
        ? selectedRug.bespokeColorPrices.slice(0, 1).map((color) => color.id)
        : [],
    );
    setErrors((current) => ({ ...current, colours: undefined }));
  }, [selectedRug]);

  const availableColors: BespokeColorPrice[] = useMemo(
    () => (selectedRug ? selectedRug.bespokeColorPrices : []),
    [selectedRug],
  );

  const area = customAreaM2(widthCm, lengthCm);
  const quote = selectedRug
    ? bespokeQuoteForColors(
        selectedRug.bespokePriceUnit ?? "M2",
        availableColors,
        colours,
        widthCm,
        lengthCm,
      )
    : { budgetMad: 0, rateMad: 0, color: null };
  const budgetMad = quote.budgetMad;
  const depositMad = customDepositMad(budgetMad);
  const lead = customLeadTimeWeeks(widthCm, lengthCm);
  const selectedPattern = PATTERNS.find((item) => item.id === pattern) ?? PATTERNS[0];
  const pricingUnit = selectedRug?.bespokePriceUnit ?? "M2";

  const displayMad = (amount: number) =>
    currency === "MAD"
      ? formatPrice(amount, "MAD")
      : formatPrice(convertFromMad(amount, currency, FALLBACK_RATES), currency);

  const rateDisplay = displayMad(quote.rateMad);
  const unitDisplay = bespokeUnitLabel(pricingUnit, locale);

  const selectedWoolLabels = useMemo(
    () =>
      availableColors
        .filter((color) => colours.includes(color.id))
        .map((color) => colorLabel(color, locale)),
    [availableColors, colours, locale],
  );

  const whatsapp = getSupportWhatsAppLink({
    locale,
    message:
      locale === "ar"
        ? "مرحباً تعاونية تنكرا أطلس، أصمم زربية حسب الطلب وأود نصيحة."
        : locale === "en"
          ? "Hello Cooperative Tanakra Atlas, I am designing a bespoke rug and would like some advice."
          : "Bonjour Cooperative Tanakra Atlas, je dessine un tapis sur mesure et j’aimerais un conseil.",
  });

  function toggleColour(id: string) {
    setColours((current) => {
      if (current.includes(id)) {
        return current.length === 1
          ? current
          : current.filter((item) => item !== id);
      }
      if (current.length >= MAX_WOOL_COLOURS) return current;
      return [...current, id];
    });
    setErrors((current) => ({ ...current, colours: undefined }));
  }

  function validate(): Errors {
    const next: Errors = {};

    if (fullName.trim().length < 2) {
      next.fullName = t("Indiquez votre nom complet.", "Enter your full name.");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      next.email = t(
        "Indiquez une adresse e-mail valide.",
        "Enter a valid email address.",
      );
    }
    if (!/^\+?[0-9][0-9\s().-]{5,24}$/.test(phone.trim())) {
      next.phone = t(
        "Indiquez un numéro joignable (6 à 25 chiffres).",
        "Enter a reachable phone number (6–25 digits).",
      );
    }
    if (colours.length === 0) {
      next.colours = t(
        "Choisissez au moins une couleur.",
        "Choose at least one colour.",
        "اختر لوناً واحداً على الأقل.",
      );
    }

    return next;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);

    if (!selectedRug) {
      setSubmitError(
        t(
          "La tarification sur mesure est en cours de configuration.",
          "Bespoke pricing is being configured.",
          "جارٍ إعداد التسعير حسب الطلب.",
        ),
      );
      return;
    }

    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      const first = Object.keys(nextErrors)[0];
      document.getElementById(`custom-${first}`)?.focus();
      return;
    }

    setSubmitting(true);

    const pieceLabel = `${selectedRug!.nameFr} — ${selectedRug!.originRegion}`;
    const composedDescription = [
      `${pieceLabel} — ${widthCm} × ${lengthCm} cm (${area.toFixed(2)} m²).`,
      `Couleurs : ${selectedWoolLabels.join(", ")}.`,
      `Tarif appliqué : ${rateDisplay}${unitDisplay}.`,
      `Motif : ${selectedPattern.labelFr}.`,
      brief.trim(),
    ]
      .filter(Boolean)
      .join(" ");

    try {
      const response = await fetch("/api/custom-orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          rugId: selectedRug!.id,
          bespokeColorIds: colours,
          widthCm,
          lengthCm,
          woolColors: colours,
          pattern: selectedPattern.labelFr,
          description: composedDescription,
          currency,
          inspirationPhotos: inspirationUrls
            .split(/[\n,]+/)
            .map((s) => s.trim())
            .filter((s) => /^https?:\/\//i.test(s)),
        }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(
          payload?.error?.message ??
            t(
              "La demande n’a pas pu être envoyée.",
              "The request could not be sent.",
            ),
        );
      }

      setResult((payload as CustomOrderResponse).customOrder);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : t("Une erreur est survenue. Réessayez.", "Something went wrong."),
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="min-h-screen">
        <div className="container-page py-12 sm:py-16">
          <div className="mx-auto max-w-3xl">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="rounded-[2rem] border border-line/80 bg-surface/40 p-6 sm:p-10"
            >
              <span className="grid h-14 w-14 place-items-center rounded-full bg-background text-terracotta shadow-sm">
                <BadgeCheck className="h-7 w-7" />
              </span>
              <p className="eyebrow mt-5">
                {t("Demande enregistrée", "Request received")}
              </p>
              <h1 className="mt-2 text-balance font-serif text-4xl font-semibold sm:text-5xl">
                {t(
                  "Votre projet part à l’atelier.",
                  "Your project is on its way to the atelier.",
                )}
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
                {t(
                  "Une artisane étudie vos dimensions et vos couleurs. Nous revenons vers vous sous 48 heures ouvrées avec un dessin, un devis ferme et la date de mise sur métier.",
                  "An artisan is reviewing your dimensions and colours. We will come back within two business days with a sketch, a firm quote and a loom date.",
                )}
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-line/80 bg-background p-4">
                  <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-muted">
                    {t("Référence", "Reference")}
                  </p>
                  <p className="mt-1.5 font-mono text-sm font-semibold text-ink">
                    {result.reference}
                  </p>
                </div>
                <div className="rounded-2xl border border-line/80 bg-background p-4">
                  <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-muted">
                    {t("Budget indicatif", "Indicative budget")}
                  </p>
                  <p className="mt-1.5 font-serif text-xl font-semibold text-ink">
                    {displayMad(result.budgetMad)}
                  </p>
                </div>
                <div className="rounded-2xl border border-gold/40 bg-gold/[0.08] p-4">
                  <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-ink/60">
                    {t("Acompte 30 %", "30% deposit")}
                  </p>
                  <p className="mt-1.5 font-serif text-xl font-semibold text-ink">
                    {result.deposit.formatted}
                  </p>
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-line/70 bg-background px-4 py-4 text-[0.76rem] leading-relaxed text-muted">
                <p className="flex items-start gap-2">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                  {t(
                    "Un récapitulatif part vers l’adresse indiquée. Aucun acompte n’est prélevé avant votre accord écrit sur le devis.",
                    "A summary is on its way to the email you gave. No deposit is taken before you approve the quote in writing.",
                  )}
                </p>
                <p className="mt-2 flex items-start gap-2">
                  <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                  {t(
                    `Délai de tissage estimé : ${lead.min} à ${lead.max} semaines après validation.`,
                    `Estimated weaving time: ${lead.min} to ${lead.max} weeks after approval.`,
                  )}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                >
                  {t("Parler à l’atelier", "Talk to the atelier")}
                  <ArrowRight className="h-4 w-4" />
                </a>
                <Link href="/shop" className="btn-ghost">
                  {t("Voir les pièces disponibles", "See available pieces")}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setResult(null);
                    setBrief("");
                  }}
                  className="text-xs font-semibold text-muted underline underline-offset-4 transition hover:text-terracotta"
                >
                  {t("Créer un autre projet", "Start another project")}
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header Hero */}
      <section className="relative overflow-hidden border-b border-line/70 bg-ink text-white">
        <Image
          src="/images/hero/bespoke-hero.jpg"
          alt="Tapis sur mesure dans un salon contemporain"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-black/55" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/45 to-black/70" />
        <div className="container-page relative z-10 flex min-h-[28rem] flex-col items-center justify-center py-16 text-center sm:py-24">
          <nav
            aria-label={t("Fil d’Ariane", "Breadcrumb", "مسار التنقل")}
            className="flex items-center justify-center gap-2 text-[0.66rem] uppercase tracking-[0.2em] text-white/60"
          >
            <Link href="/" className="transition hover:text-gold">
              {t("Accueil", "Home", "الرئيسية")}
            </Link>
            <span>/</span>
            <span className="text-gold">{t("Sur mesure", "Bespoke", "حسب الطلب")}</span>
          </nav>

          <div className="mt-8 flex flex-col items-center gap-6">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1 text-[0.7rem] font-medium tracking-[0.2em] text-gold uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                {t("Atelier sur mesure", "Bespoke atelier", "ورشة التفصيل والطلب الخاص")}
              </span>
              <h1 className="mx-auto mt-5 max-w-3xl text-balance font-serif text-[2.9rem] font-semibold leading-[1.02] tracking-[-0.035em] text-white sm:text-[4.2rem]">
                {t(
                  "Un tapis dessiné pour votre pièce.",
                  "A rug drawn for your room.",
                  "زربية مرسومة لغرفتك.",
                )}
              </h1>
            </div>
            <p className="mx-auto max-w-2xl text-sm leading-[1.8] text-white/80">
              {t(
                "Choisissez la pièce sur mesure, les dimensions et les couleurs. Le prix se calcule en direct depuis les tarifs de l’atelier, et un acompte de 30 % réserve votre place sur le métier.",
                "Choose the bespoke piece, the dimensions and the colours. The price is calculated live from the atelier's rates, and a 30% deposit reserves your place on the loom.",
                "اختر القطعة حسب الطلب والمقاسات والألوان. يُحسب الثمن مباشرة من تعريفات الورشة، ودفعة مقدمة 30% تحجز مكانك على النول.",
              )}
            </p>
          </div>
        </div>
      </section>

      {bespokeRugs.length === 0 ? (
        <div className="container-page pt-8">
          <p className="rounded-2xl border border-gold/40 bg-gold/10 px-4 py-3 text-sm text-ink">
            {t(
              "Les tarifs sur mesure sont en cours de configuration par l’atelier. Revenez bientôt.",
              "Bespoke rates are being configured by the atelier. Please check back soon.",
              "جارٍ إعداد أسعار الحسبية من طرف الورشة. عُد قريباً.",
            )}
          </p>
        </div>
      ) : null}

      <div className="container-page grid gap-8 py-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-start lg:gap-12 lg:py-14">
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {/* Piece / tradition */}
          <section className="rounded-[1.6rem] border border-line/80 bg-background p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-surface text-terracotta">
                <Layers className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-serif text-2xl font-semibold leading-none">
                  {`01 · ${t("La pièce", "The piece", "القطعة")}`}
                </h2>
                <p className="mt-1 text-[0.68rem] text-muted">
                  {t(
                    "Choisissez une pièce sur mesure et son tarif par couleur.",
                    "Choose a bespoke piece and its rate per colour.",
                    "اختر قطعة حسب الطلب وثمنها حسب اللون.",
                  )}
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {bespokeRugs.map((rug) => {
                  const active = selectedRug?.id === rug.id;
                  const rates = rug.bespokeColorPrices.map((c) => c.priceMad);
                  const minRate = Math.min(...rates);
                  const maxRate = Math.max(...rates);
                  const unit = bespokeUnitLabel(rug.bespokePriceUnit ?? "M2", locale);
                  return (
                    <button
                      key={rug.id}
                      type="button"
                      onClick={() => setSelectedRugId(rug.id)}
                      aria-pressed={active}
                      className={cn(
                        "flex items-center gap-3 rounded-2xl border p-2.5 text-left transition",
                        active
                          ? "border-terracotta bg-surface/70 ring-1 ring-terracotta/30"
                          : "border-line bg-background hover:border-terracotta/40",
                      )}
                    >
                      <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-wool">
                        {rug.photos[0] ? (
                          <Image
                            src={rug.photos[0]}
                            alt={rug.nameFr}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        ) : null}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-semibold text-ink">
                            {locale === "ar"
                              ? rug.nameAr ?? rug.nameFr
                              : locale === "en"
                                ? rug.nameEn
                                : rug.nameFr}
                          </span>
                          <span
                            className={cn(
                              "grid h-4 w-4 shrink-0 place-items-center rounded-full border",
                              active
                                ? "border-terracotta bg-terracotta text-background"
                                : "border-line",
                            )}
                          >
                            {active ? <Check className="h-2.5 w-2.5" /> : null}
                          </span>
                        </span>
                        <span className="mt-0.5 block truncate text-[0.64rem] text-muted">
                          {rug.originRegion}
                        </span>
                        <span className="mt-1 block text-[0.66rem] font-semibold text-terracotta">
                          {minRate === maxRate
                            ? `${displayMad(minRate)}${unit}`
                            : `${displayMad(minRate)}–${displayMad(maxRate)}${unit}`}
                        </span>
                      </span>
                    </button>
                  );
                })}
            </div>
          </section>

          {/* Dimensions */}
          <section className="rounded-[1.6rem] border border-line/80 bg-background p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-surface text-terracotta">
                <Ruler className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-serif text-2xl font-semibold leading-none">
                  02 · {t("Les dimensions", "The dimensions")}
                </h2>
                <p className="mt-1 text-[0.68rem] text-muted">
                  {t(
                    "Mesurez l’espace meublé, pas le mur nu.",
                    "Measure the furnished space, not the bare wall.",
                  )}
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-5">
              <label className="block">
                <span className="flex items-baseline justify-between gap-3 text-[0.7rem] text-muted">
                  {t("Largeur", "Width")}
                  <span className="font-serif text-xl font-semibold text-ink">
                    {widthCm} cm
                  </span>
                </span>
                <input
                  type="range"
                  min={CUSTOM_MIN_WIDTH_CM}
                  max={CUSTOM_MAX_WIDTH_CM}
                  step={CUSTOM_WIDTH_STEP_CM}
                  value={widthCm}
                  onChange={(event) => setWidthCm(Number(event.target.value))}
                  className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-line accent-terracotta"
                  aria-label={t("Largeur en centimètres", "Width in centimetres")}
                />
                <span className="mt-1 flex justify-between text-[0.58rem] text-muted/70">
                  <span>{CUSTOM_MIN_WIDTH_CM} cm</span>
                  <span>{CUSTOM_MAX_WIDTH_CM} cm</span>
                </span>
              </label>

              <label className="block">
                <span className="flex items-baseline justify-between gap-3 text-[0.7rem] text-muted">
                  {t("Longueur", "Length")}
                  <span className="font-serif text-xl font-semibold text-ink">
                    {lengthCm} cm
                  </span>
                </span>
                <input
                  type="range"
                  min={CUSTOM_MIN_LENGTH_CM}
                  max={CUSTOM_MAX_LENGTH_CM}
                  step={CUSTOM_LENGTH_STEP_CM}
                  value={lengthCm}
                  onChange={(event) => setLengthCm(Number(event.target.value))}
                  className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-line accent-terracotta"
                  aria-label={t("Longueur en centimètres", "Length in centimetres")}
                />
                <span className="mt-1 flex justify-between text-[0.58rem] text-muted/70">
                  <span>{CUSTOM_MIN_LENGTH_CM} cm</span>
                  <span>{CUSTOM_MAX_LENGTH_CM} cm</span>
                </span>
              </label>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-surface/50 px-3.5 py-2.5 text-[0.68rem] text-muted">
              <Ruler className="h-3.5 w-3.5 text-terracotta" />
              <span>
                {t("Surface", "Area")}:{" "}
                <strong className="font-semibold text-ink">
                  {area.toFixed(2)} m²
                </strong>
              </span>
              <span className="h-3 w-px bg-line" />
              <span>
                {t("Tissage", "Weaving")}:{" "}
                <strong className="font-semibold text-ink">
                  {lead.min}–{lead.max} {t("semaines", "weeks")}
                </strong>
              </span>
            </div>
          </section>

          {/* Colours */}
          <section className="rounded-[1.6rem] border border-line/80 bg-background p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-surface text-terracotta">
                <Palette className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-serif text-2xl font-semibold leading-none">
                  03 · {t("Les couleurs", "The colours", "الألوان")}
                </h2>
                <p className="mt-1 text-[0.68rem] text-muted">
                  {t(
                    `Choisissez jusqu’à ${MAX_WOOL_COLOURS} couleurs. Le tarif le plus élevé est appliqué.`,
                    `Choose up to ${MAX_WOOL_COLOURS} colours. The highest rate applies.`,
                    `اختر ما يصل إلى ${MAX_WOOL_COLOURS} ألوان. يُطبق أعلى ثمن.`,
                  )}
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {availableColors.map((color) => {
                  const active = colours.includes(color.id);
                  return (
                    <button
                      key={color.id}
                      type="button"
                      onClick={() => toggleColour(color.id)}
                      aria-pressed={active}
                      className={cn(
                        "flex items-center justify-between gap-3 rounded-xl border p-3 text-left transition",
                        active
                          ? "border-terracotta bg-surface/60 ring-1 ring-terracotta/25"
                          : "border-line/70 bg-background hover:border-terracotta/40",
                      )}
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-ink">
                          {colorLabel(color, locale)}
                        </span>
                        <span className="mt-0.5 block text-[0.64rem] font-semibold text-terracotta">
                          {displayMad(color.priceMad)}
                          {bespokeUnitLabel(pricingUnit, locale)}
                        </span>
                      </span>
                      <span
                        className={cn(
                          "grid h-5 w-5 shrink-0 place-items-center rounded-full border",
                          active
                            ? "border-terracotta bg-terracotta text-background"
                            : "border-line",
                        )}
                      >
                        {active ? <Check className="h-3 w-3" /> : null}
                      </span>
                    </button>
                  );
                })}
            </div>

            <p className="mt-3 text-[0.64rem] text-muted">
              {t("Sélection", "Selection")}:{" "}
              <span className="font-semibold text-ink/75">
                {selectedWoolLabels.join(" · ")}
              </span>
            </p>
            {errors.colours ? (
              <p className="mt-1 text-[0.65rem] text-red-600">{errors.colours}</p>
            ) : null}
          </section>

          {/* Pattern */}
          <section className="rounded-[1.6rem] border border-line/80 bg-background p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-surface text-terracotta">
                <Scissors className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-serif text-2xl font-semibold leading-none">
                  04 · {t("Le dessin", "The drawing")}
                </h2>
                <p className="mt-1 text-[0.68rem] text-muted">
                  {t(
                    "Une intention suffit ; l’atelier précise le motif.",
                    "An intention is enough; the atelier refines the motif.",
                  )}
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {PATTERNS.map((option) => {
                const active = pattern === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setPattern(option.id)}
                    aria-pressed={active}
                    className={cn(
                      "rounded-xl border p-3 text-left transition",
                      active
                        ? "border-terracotta bg-surface/60"
                        : "border-line/70 bg-background hover:border-terracotta/40",
                    )}
                  >
                    <span className="flex items-center justify-between gap-2 text-[0.78rem] font-semibold text-ink">
                      {locale === "ar" ? option.labelFr : locale === "en" ? option.labelEn : option.labelFr}
                      {active ? (
                        <Check className="h-3.5 w-3.5 text-terracotta" />
                      ) : null}
                    </span>
                    <span className="mt-0.5 block text-[0.62rem] leading-relaxed text-muted">
                      {locale === "ar" ? option.hintFr : locale === "en" ? option.hintEn : option.hintFr}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4">
              <label htmlFor="custom-brief" className="field-label">
                {t(
                  "Votre intention (optionnel)",
                  "Your intention (optional)",
                )}
              </label>
              <textarea
                id="custom-brief"
                value={brief}
                onChange={(event) => setBrief(event.target.value)}
                rows={3}
                placeholder={t(
                  "Une pièce pour un salon lumineux, des tons chauds, un rappel du tapis de ma grand-mère…",
                  "A piece for a bright living room, warm tones, an echo of my grandmother’s rug…",
                )}
                className="field-textarea"
              />
            </div>

            <div className="mt-4">
              <label htmlFor="custom-inspiration" className="field-label">
                {t(
                  "Photos d'inspiration (liens, optionnel)",
                  "Inspiration photos (links, optional)",
                )}
              </label>
              <textarea
                id="custom-inspiration"
                value={inspirationUrls}
                onChange={(event) => setInspirationUrls(event.target.value)}
                rows={2}
                placeholder={t(
                  "https://... (une URL par ligne)",
                  "https://... (one URL per line)",
                )}
                className="field-textarea"
              />
              <p className="mt-1 text-[0.62rem] text-muted">
                {t(
                  "Collez des liens d'images qui vous inspirent.",
                  "Paste image links that inspire you.",
                )}
              </p>
            </div>
          </section>

          {/* Contact */}
          <section className="rounded-[1.6rem] border border-line/80 bg-background p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-surface text-terracotta">
                <UserRound className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-serif text-2xl font-semibold leading-none">
                  05 · {t("Vous joindre", "How to reach you")}
                </h2>
                <p className="mt-1 text-[0.68rem] text-muted">
                  {t(
                    "Aucun acompte avant validation du devis.",
                    "No deposit before the quote is approved.",
                  )}
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="custom-fullName" className="field-label">
                  {t("Nom complet", "Full name")}
                </label>
                <input
                  id="custom-fullName"
                  value={fullName}
                  onChange={(event) => {
                    setFullName(event.target.value);
                    setErrors((current) => ({ ...current, fullName: undefined }));
                  }}
                  autoComplete="name"
                  placeholder={t(
                    "Amina El Fassi",
                    "Amina El Fassi",
                    "أمينة الفاسي",
                  )}
                  aria-invalid={Boolean(errors.fullName)}
                  className={cn("field", errors.fullName && "border-red-400")}
                />
                {errors.fullName ? (
                  <p className="mt-1 text-[0.65rem] text-red-600">
                    {errors.fullName}
                  </p>
                ) : null}
              </div>

              <div>
                <label htmlFor="custom-email" className="field-label">
                  {t("E-mail", "Email")}
                </label>
                <input
                  id="custom-email"
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setErrors((current) => ({ ...current, email: undefined }));
                  }}
                  autoComplete="email"
                  placeholder="vous@exemple.com"
                  aria-invalid={Boolean(errors.email)}
                  className={cn("field", errors.email && "border-red-400")}
                />
                {errors.email ? (
                  <p className="mt-1 text-[0.65rem] text-red-600">
                    {errors.email}
                  </p>
                ) : null}
              </div>

              <div>
                <label htmlFor="custom-phone" className="field-label">
                  {t("Téléphone / WhatsApp", "Phone / WhatsApp")}
                </label>
                <input
                  id="custom-phone"
                  type="tel"
                  value={phone}
                  onChange={(event) => {
                    setPhone(event.target.value);
                    setErrors((current) => ({ ...current, phone: undefined }));
                  }}
                  autoComplete="tel"
                  placeholder="+212 6 00 00 00 00"
                  aria-invalid={Boolean(errors.phone)}
                  className={cn("field", errors.phone && "border-red-400")}
                />
                {errors.phone ? (
                  <p className="mt-1 text-[0.65rem] text-red-600">
                    {errors.phone}
                  </p>
                ) : null}
              </div>
            </div>

            {submitError ? (
              <p
                role="alert"
                className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[0.7rem] text-red-700"
              >
                {submitError}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className={cn(
                "mt-4 flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold transition",
                submitting
                  ? "cursor-not-allowed bg-ink/15 text-ink/45"
                  : "bg-terracotta text-background hover:bg-terracottaDark hover:shadow-soft",
              )}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t("Envoi à l’atelier…", "Sending to the atelier…")}
                </>
              ) : (
                <>
                  <PencilRuler className="h-4 w-4" />
                  {t("Envoyer le projet", "Send the project")}
                </>
              )}
            </button>
          </section>
        </form>

        {/* Live quote */}
        <aside className="lg:sticky lg:top-[5.6rem]">
          <div className="relative overflow-hidden rounded-[1.6rem] border border-line bg-gradient-to-br from-background via-surface/60 to-background shadow-soft">
            <div className="pointer-events-none absolute inset-0 bg-zellige opacity-[0.08]" />
            <div className="relative border-b border-line/70 px-5 py-4">
              <p className="flex items-center gap-1.5 text-[0.58rem] font-bold uppercase tracking-[0.2em] text-terracotta">
                <Sparkles className="h-3 w-3" />
                {t("Estimation en direct", "Live estimate")}
              </p>
              <p className="mt-1 font-serif text-2xl font-semibold text-ink">
                {locale === "ar"
                  ? selectedRug?.nameAr ?? selectedRug?.nameFr ?? "—"
                  : locale === "en"
                    ? selectedRug?.nameEn ?? "—"
                    : selectedRug?.nameFr ?? "—"}{" "}
                · {widthCm} × {lengthCm}
              </p>
              <p className="mt-0.5 text-[0.66rem] text-muted">
                {rateDisplay}
                {unitDisplay} · {area.toFixed(2)} m²
                {quote.color ? ` · ${colorLabel(quote.color, locale)}` : ""}
              </p>
            </div>

            <div className="relative space-y-3 px-5 py-5">
              <div className="flex items-baseline justify-between">
                <span className="text-[0.68rem] uppercase tracking-[0.14em] text-muted">
                  {t("Budget indicatif", "Indicative budget")}
                </span>
                <motion.span
                  key={budgetMad}
                  initial={reduceMotion ? false : { opacity: 0.35, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="font-serif text-3xl font-semibold text-ink"
                >
                  {displayMad(budgetMad)}
                </motion.span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-terracotta/20 bg-terracotta/10 px-3.5 py-2.5">
                <span className="text-[0.64rem] font-semibold uppercase tracking-[0.12em] text-terracotta">
                  {t("Acompte 30 %", "30% deposit")}
                </span>
                <span className="font-serif text-xl font-semibold text-terracotta">
                  {displayMad(depositMad)}
                </span>
              </div>

              <dl className="space-y-2 border-t border-line/70 pt-3 text-[0.7rem] text-muted">
                <div className="flex justify-between gap-3">
                  <dt>{t("Pièce", "Piece", "القطعة")}</dt>
                  <dd className="text-right font-medium text-ink/80">
                    {selectedRug?.originRegion ?? "—"}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>{t("Surface", "Area")}</dt>
                  <dd className="font-medium text-ink/80">{area.toFixed(2)} m²</dd>
                </div>
                <div className="flex justify-between">
                  <dt>{t("Couleurs", "Colours", "الألوان")}</dt>
                  <dd className="text-right font-medium text-ink/80">
                    {colours.length}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>{t("Motif", "Pattern")}</dt>
                  <dd className="font-medium text-ink/80">
                    {locale === "ar"
                      ? selectedPattern.labelFr
                      : locale === "en"
                        ? selectedPattern.labelEn
                        : selectedPattern.labelFr}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>{t("Tissage estimé", "Estimated weaving")}</dt>
                  <dd className="font-medium text-ink/80">
                    {lead.min}–{lead.max} {t("sem.", "wks")}
                  </dd>
                </div>
              </dl>

              <p className="border-t border-line/70 pt-3 text-[0.62rem] leading-relaxed text-muted/70">
                {t(
                  "Estimation indicative. Le devis ferme est établi après étude du dessin et du métrage exact. Le solde est réglé à l’expédition.",
                  "Indicative estimate. The firm quote follows a review of the drawing and exact yardage. The balance is paid before shipping.",
                )}
              </p>
            </div>
          </div>

          <div className="mt-3 grid gap-2 text-[0.66rem] leading-relaxed text-muted">
            <p className="flex items-start gap-2 rounded-xl border border-line/70 bg-background px-3.5 py-2.5">
              <BadgeCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
              {t(
                "Certificat nominatif et signature de l’artisane inclus.",
                "Named certificate and the artisan’s signature included.",
              )}
            </p>
            <p className="flex items-start gap-2 rounded-xl border border-line/70 bg-background px-3.5 py-2.5">
              <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-terracotta" />
              {t(
                "Un appel de 15 minutes pour caler les couleurs avant de monter le métier.",
                "A 15-minute call to settle the colours before the loom is set.",
              )}
            </p>
            <p className="flex items-start gap-2 rounded-xl border border-line/70 bg-background px-3.5 py-2.5">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-terracotta" />
              {t(
                "Tissé à Aït Bouguemez, expédié depuis Marrakech.",
                "Woven in Aït Bouguemez, shipped from Marrakech.",
              )}
            </p>
          </div>

          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex items-center justify-center gap-2 rounded-full border border-line bg-background px-5 py-3 text-sm font-semibold text-ink/75 transition hover:border-terracotta hover:text-terracotta"
          >
            {t("Un doute ? Écrivez-nous", "Unsure? Message us")}
            <ArrowRight className="h-4 w-4" />
          </a>
        </aside>
      </div>
    </div>
  );
}

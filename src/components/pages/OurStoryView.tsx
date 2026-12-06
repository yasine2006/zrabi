"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  HeartHandshake,
  Leaf,
  MapPin,
  Mountain,
  Scissors,
  Sparkles,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef, type ReactNode, type SyntheticEvent } from "react";
import { useStore } from "@/context/StoreContext";
import type { StorefrontArtisan } from "@/lib/storefront";
import { cn } from "@/lib/utils";

interface OurStoryViewProps {
  artisans: StorefrontArtisan[];
}

type Step = {
  icon: LucideIcon;
  titleFr: string;
  titleEn: string;
  titleAr: string;
  bodyFr: string;
  bodyEn: string;
  bodyAr: string;
  photo: string;
  altFr: string;
  altEn: string;
  altAr: string;
};

const PROCESS: Step[] = [
  {
    icon: MapPin,
    titleFr: "La visite",
    titleEn: "The visit",
    titleAr: "الزيارة",
    bodyFr:
      "Nous nous rendons dans le village, sans intermédiaire. Nous regardons les pièces en cours, les laines, les carnets de motifs. Rien n’est acheté sur photo.",
    bodyEn:
      "We travel to the village, with no middleman. We look at work in progress, the wools, the motif notebooks. Nothing is bought from a photograph.",
    bodyAr:
      "نذهب إلى القرية، دون وسيط. ننظر إلى القطع قيد النسج، إلى الصوف، إلى دفاتر النقوش. لا نشتري شيئاً من صورة.",
    photo: "/images/artisans/ait-benhaddou-loom.jpg",
    altFr: "Métier à tisser traditionnel dans un village de l’Atlas",
    altEn: "Traditional loom in an Atlas village",
    altAr: "نول تقليدي في قرية من قرى الأطلس",
  },
  {
    icon: Scissors,
    titleFr: "Le choix de la laine",
    titleEn: "Choosing the wool",
    titleAr: "اختيار الصوف",
    bodyFr:
      "La laine vient des troupeaux voisins. Les teintures sont végétales ou soigneusement sélectionnées. Une pièce ne commence jamais avant que la matière soit juste.",
    bodyEn:
      "The wool comes from neighbouring flocks. Dyes are plant-based or carefully selected. A piece never begins before the material is right.",
    bodyAr:
      "يأتي الصوف من قطعان مجاورة. الأصباغ نباتية أو مختارة بعناية. لا تبدأ أي قطعة قبل أن تكون المادة صحيحة.",
    photo: "/images/savoir-faire/steps/01-lavage.jpg",
    altFr: "Lavage de la laine brute à l’eau claire",
    altEn: "Washing raw wool in clear water",
    altAr: "غسل الصوف الخام بالماء الصافي",
  },
  {
    icon: Mountain,
    titleFr: "Le métier",
    titleEn: "The loom",
    titleAr: "النول",
    bodyFr:
      "Le tissage se fait à la main, sur un métier de bois, sans carton. C’est le geste qui décide, pas un plan industriel. Les pièces sont uniques par construction.",
    bodyEn:
      "Weaving is done by hand on a wooden loom, without a template. The gesture decides, not an industrial plan. Pieces are unique by construction.",
    bodyAr:
      "يتم النسج يدوياً على نول خشبي، دون قالب. الحركة هي التي تقرر، لا مخطط صناعي. القطع فريدة بحكم تكوينها.",
    photo: "/images/artisans/traditional-loom.jpg",
    altFr: "Métier à tisser en bois dans l’atelier",
    altEn: "Wooden loom in the atelier",
    altAr: "نول خشبي داخل الورشة",
  },
  {
    icon: BadgeCheck,
    titleFr: "Le certificat",
    titleEn: "The certificate",
    titleAr: "الشهادة",
    bodyFr:
      "Chaque tapis est photographié, mesuré, numéroté et signé par l’artisane. Le certificat nominatif accompagne la pièce jusqu’à votre porte.",
    bodyEn:
      "Every rug is photographed, measured, numbered and signed by the artisan. The named certificate travels with the piece to your door.",
    bodyAr:
      "تُصوَّر كل زربية وتُقاس وتُرقَّم وتُوقّع من الحرفية. ترافق الشهادة الاسمية القطعة حتى بابك.",
    photo: "/images/rugs/moroccan-rug-1.jpg",
    altFr: "Tapis marocain terminé, prêt à être certifié",
    altEn: "Finished Moroccan rug ready to be certified",
    altAr: "زربية مغربية منتهية جاهزة للتوثيق",
  },
];

const VALUES = [
  {
    icon: HeartHandshake,
    titleFr: "Un prix juste, payé juste",
    titleEn: "A fair price, fairly paid",
    titleAr: "سعر عادل، يُدفع بعدل",
    bodyFr:
      "Nous publions nos prix et rémunérons l’atelier avant l’expédition. Pas de consignation, pas de paiement à la vente.",
    bodyEn:
      "We publish our prices and pay the atelier before shipping. No consignment, no payment-on-sale.",
    bodyAr:
      "ننشر أسعارنا وندفع للورشة قبل الشحن. لا أمانة، ولا دفع عند البيع.",
  },
  {
    icon: Leaf,
    titleFr: "La matière avant tout",
    titleEn: "Material first",
    titleAr: "المادة أولاً",
    bodyFr:
      "Laine de mouton, coton naturel, teintures végétales quand c’est possible. Nous refusons les fibres synthétiques dans les pièces anciennes.",
    bodyEn:
      "Sheep wool, natural cotton, plant dyes where possible. We refuse synthetic fibres in heritage pieces.",
    bodyAr:
      "صوف خروف، قطن طبيعي، وأصباغ نباتية حين يكون ذلك ممكناً. نرفض الألياف الاصطناعية في القطع التراثية.",
  },
  {
    icon: Users,
    titleFr: "Des noms, pas des fournisseurs",
    titleEn: "Names, not suppliers",
    titleAr: "أسماء، لا موردون",
    bodyFr:
      "Chaque pièce porte le nom de son artisane et de son village. La transparence n’est pas un argument marketing, c’est la structure même du catalogue.",
    bodyEn:
      "Every piece carries its artisan’s name and village. Transparency is not a marketing line; it is the structure of the catalogue.",
    bodyAr:
      "كل قطعة تحمل اسم حرفيتها وقريةها. الشفافية ليست حجة تسويقية، بل هي بنية الكتالوج نفسه.",
  },
];

/** Subtle fade-and-rise reveal used across the editorial sections. */
function Reveal({
  children,
  className,
  delay = 0,
  y = 26,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** Image with a gentle vertical parallax. Callers pass `relative` or `absolute`. */
function ParallaxImage({
  src,
  alt,
  className,
  sizes = "100vw",
  priority = false,
  imageClassName,
  onError,
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  imageClassName?: string;
  onError?: (event: SyntheticEvent<HTMLImageElement>) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-7%", "7%"]);

  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)}>
      <motion.div
        style={reduceMotion ? undefined : { y, scale: 1.18 }}
        className="absolute inset-0"
      >
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          className={cn("object-cover", imageClassName)}
          onError={onError}
        />
      </motion.div>
    </div>
  );
}

function cleanPlace(value?: string | null) {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed === "À préciser") return null;
  return trimmed;
}

export function OurStoryView({ artisans }: OurStoryViewProps) {
  const { locale, t } = useStore();
  const reduceMotion = useReducedMotion();

  const featured = artisans[0];
  const extras = artisans.slice(1);
  const featuredIsYamna =
    !featured ||
    featured.slug === "yamna-amhrouch" ||
    /yamna/i.test(featured.nameFr);

  const featuredName = featuredIsYamna
    ? locale === "ar"
      ? "يمنة أمحروش"
      : "Yamna Amhrouch"
    : locale === "en"
      ? (featured?.nameEn ?? featured?.nameFr ?? "")
      : (featured?.nameFr ?? "");

  const featuredMeta = featuredIsYamna
    ? t(
        "Née en 1950 · Moyen Atlas",
        "Born in 1950 · Middle Atlas",
        "مولودة سنة 1950 · الأطلس المتوسط",
      )
    : [cleanPlace(featured?.village), cleanPlace(featured?.region)]
        .filter(Boolean)
        .join(" · ");

  const featuredBio =
    featuredIsYamna && locale === "ar"
      ? "يمنة أمحروش، المولودة سنة 1950، تنسج باليد منذ صغرها. تواصل حركة نسّاجات الأطلس المتوسط وتشتغل الصوف دون آلة. تعتمد تنكرا أطلس على حرفتها وعلى حكاية تحملها نساء مغربيات ينسجن زرابي الأطلس ويحفظنها منذ 1921."
      : featured
        ? locale === "en"
          ? featured.bioEn
          : featured.bioFr
        : "";

  const featuredPhoto = featured?.photoUrl ?? "/images/artisans/yamna-amhrouch.jpg";

  const portraitAlt = `${featuredName} — ${t(
    "artisane tisserande de l’Atlas",
    "Atlas weaver",
    "نسّاجة من الأطلس",
  )}`;

  const facts = [
    {
      value: "1921",
      label: t("Une initiative de femmes", "A women-led beginning", "مبادرة نسائية"),
    },
    {
      value: t("Mère → fille", "Mother → daughter", "من الأم إلى البنت"),
      label: t("Le geste transmis", "The gesture passed on", "الحركة المتوارثة"),
    },
    {
      value: t("À la main", "By hand", "باليد"),
      label: t("Sans machine", "Without a machine", "دون آلة"),
    },
  ];

  return (
    <div className="min-h-screen overflow-x-hidden">
      {/* ------------------------------------------------------------------ HERO */}
      <section className="relative flex min-h-[92vh] items-center overflow-hidden border-b border-line/70 bg-ink text-white lg:h-[640px] lg:min-h-0">
        <Image
          src="/images/hero/hero-souk.jpg"
          alt={t(
            "Artisanes et souk des tapis de l’Atlas marocain",
            "Artisan women and the Atlas rug souk of Morocco",
            "حرفيات وسوق زرابي الأطلس المغربي",
          )}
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
            <span className="text-gold">{t("Notre histoire", "Our story", "قصتنا")}</span>
          </nav>

          <div className="mt-8 max-w-3xl">
            <h1 className="mx-auto max-w-3xl text-balance font-serif text-[2.9rem] font-semibold leading-[1.02] tracking-[-0.035em] text-white sm:text-[4.2rem]">
              {t(
                "Nous n’avons pas inventé les tapis. Nous les avons écoutés.",
                "We did not invent the rugs. We listened to them.",
                "لم نبتكر الزرابي. بل أصغينا إليها.",
              )}
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-pretty text-sm leading-[1.8] text-white/80 sm:text-base">
              {t(
                "Artisanes et souk des tapis de l’Atlas marocain.",
                "Artisan women and the Atlas rug souk of Morocco.",
                "حرفيات وسوق زرابي الأطلس المغربي.",
              )}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3 text-sm font-semibold text-ink shadow-luxury transition hover:bg-gold/90"
              >
                {t("Découvrir les pièces", "Discover the pieces", "اكتشف القطع")}
                <ArrowRight className="h-4 w-4 rtl-flip" />
              </Link>
              <Link
                href="/custom-order"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-7 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
              >
                {t("Commander sur mesure", "Commission bespoke", "اطلب حسب المقاس")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------- ORIGINES */}
      <section className="border-b border-line/70 bg-background">
        <div className="container-page py-20 sm:py-28">
          <div className="grid gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-16">
            <Reveal className="order-2 lg:order-1">
              <p className="eyebrow-line">{t("Nos origines", "Our origins", "جذورنا")}</p>
              <h2
                id="origins-title"
                className="mt-5 text-balance font-serif text-4xl font-semibold leading-[1.04] tracking-[-0.03em] sm:text-[3.2rem]"
              >
                {t(
                  "Une histoire née en 1921",
                  "A story born in 1921",
                  "حكاية وُلدت سنة 1921",
                )}
              </h2>
              <p className="mt-4 flex items-center gap-3 text-[0.66rem] font-semibold uppercase tracking-[0.26em] text-ink/45">
                <span className="h-px w-10 bg-gold/70" />
                {t("Depuis 1921", "Since 1921", "منذ 1921")}
              </p>
              <p className="mt-6 max-w-xl text-pretty text-[0.95rem] leading-[1.9] text-ink/75">
                {t(
                  "Tanakra Atlas est né en 1921 de l’initiative d’un groupe de femmes marocaines qui tissaient et travaillaient les tapis. Leur geste, transmis de mère en fille, est toujours au cœur de chaque pièce : la laine est travaillée à la main, sans machine.",
                  "Tanakra Atlas was founded in 1921 by a group of Moroccan women who wove and worked carpets. Their craft, passed from mother to daughter, is still at the heart of every piece: the wool is worked by hand, without a machine.",
                  "تأسست تنكرا أطلس سنة 1921 على مبادرة مجموعة من النساء المغربيات كن ينسجن ويشتغلن الزرابي. حرفتهن، المتوارثة من الأم إلى البنت، ما زالت في قلب كل قطعة: الصوف يُشتغل باليد، بلا آلة.",
                )}
              </p>

              <dl className="mt-8 grid grid-cols-1 gap-x-6 gap-y-4 border-t border-line/70 pt-6 sm:grid-cols-3">
                {facts.map((fact) => (
                  <div key={fact.label}>
                    <dt className="font-serif text-2xl font-semibold leading-none text-terracotta">
                      {fact.value}
                    </dt>
                    <dd className="mt-1.5 text-[0.62rem] font-semibold uppercase leading-relaxed tracking-[0.16em] text-ink/50">
                      {fact.label}
                    </dd>
                  </div>
                ))}
              </dl>
            </Reveal>

            <Reveal className="order-1 lg:order-2" delay={0.1}>
              <figure>
                <div className="relative">
                  <div
                    aria-hidden
                    className="absolute -inset-3 rounded-[2.35rem] border border-gold/25"
                  />
                  <ParallaxImage
                    src="/images/artisans/carpet-women.jpg"
                    alt={t(
                      "Femmes artisanes et tapis de l’Atlas marocain",
                      "Artisan women and Atlas rugs of Morocco",
                      "نساء حرفيات وزرابي الأطلس المغربي",
                    )}
                    className="relative aspect-[4/5] w-full rounded-[2rem] bg-wool shadow-card ring-1 ring-line/60"
                    sizes="(min-width: 1024px) 44vw, 100vw"
                  />
                </div>
                <figcaption className="mt-4 flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-ink/45">
                  <span className="h-px w-6 bg-gold/60" />
                  {t(
                    "Le geste des tisserandes de l’Atlas",
                    "The gesture of the Atlas weavers",
                    "حركة نسّاجات الأطلس",
                  )}
                </figcaption>
              </figure>
            </Reveal>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------- MANIFESTE */}
      <section
        aria-labelledby="manifesto-title"
        className="relative overflow-hidden border-b border-line/70 bg-surface/70"
      >
        <div className="pointer-events-none absolute inset-0 bg-zellige opacity-15" />
        <div className="container-page relative z-10 py-20 sm:py-28">
          <Reveal className="mx-auto max-w-3xl text-center">
            <p className="eyebrow-line justify-center">
              {t("Notre manifeste", "Our manifesto", "بياننا")}
            </p>
            <h2
              id="manifesto-title"
              className="mt-5 text-balance font-serif text-4xl font-semibold leading-[1.06] tracking-[-0.03em] sm:text-[3.2rem]"
            >
              {t(
                "Un tapis n’est pas un produit. C’est un temps de vie.",
                "A rug is not a product. It is a span of a life.",
                "الزربية ليست منتجاً. إنها امتداد من العمر.",
              )}
            </h2>
          </Reveal>

          <Reveal
            className="mx-auto mt-10 grid max-w-5xl gap-x-10 gap-y-5 text-pretty text-[0.95rem] leading-[1.9] text-ink/75 sm:grid-cols-2"
            delay={0.1}
          >
            <p>
              {t(
                "Un Beni Ourain de 250 × 350 cm représente plusieurs mois de gestes répétés, souvent par une seule femme, dans une pièce où le métier occupe la moitié de l’espace. Ce temps ne se compresse pas. Il ne se négocie pas non plus à la baisse sans toucher la laine, la densité ou la rémunération.",
                "A 250 × 350 cm Beni Ourain represents months of repeated gestures, often by one woman, in a room where the loom takes up half the space. That time cannot be compressed. Nor can it be negotiated down without touching the wool, the density or the pay.",
                "زربية بني ورين بمقاس 250 × 350 سم تمثّل أشهراً من الحركات المتكررة، غالباً على يد امرأة واحدة، في غرفة يشغل فيها النول نصف المساحة. هذا الوقت لا يُضغط، ولا يمكن خفضه دون المساس بالصوف أو الكثافة أو أجر الحرفية.",
              )}
            </p>
            <p>
              {t(
                "Notre travail consiste à rendre ce temps visible et à le payer correctement. Nous visitons les ateliers, choisissons les pièces sur place, publions les noms et les villages. Nous refusons les pièces retouchées, les teintures qui ne tiennent pas et les récits inventés.",
                "Our work is to make that time visible and to pay for it properly. We visit the ateliers, choose pieces on site, publish names and villages. We refuse doctored pieces, dyes that do not hold and invented stories.",
                "عملنا هو أن نجعل هذا الوقت مرئياً وأن ندفع مقابله بعدل. نزور الورشات، نختار القطع في المكان، ننشر الأسماء والقرى. نرفض القطع المعدّلة، والأصباغ التي لا تدوم، والروايات المختلقة.",
              )}
            </p>
          </Reveal>

          <Reveal className="mx-auto mt-14 max-w-4xl" delay={0.15}>
            <figure className="relative rounded-[2rem] border border-gold/25 bg-background/85 px-6 py-12 text-center shadow-soft sm:px-16 sm:py-16">
              <span
                aria-hidden
                className="mx-auto block font-serif text-6xl leading-none text-gold/30"
              >
                “
              </span>
              <blockquote className="mx-auto mt-3 max-w-2xl text-balance font-serif text-2xl italic leading-[1.35] text-ink sm:text-[2.1rem]">
                {t(
                  "« Une pièce juste ne se reconnaît pas à son prix. Elle se reconnaît au fait qu’on la garde trente ans. »",
                  "“A right piece is not recognised by its price. It is recognised by the fact that you keep it for thirty years.”",
                  "«القطعة الصحيحة لا تُعرف بسعرها، بل بكون المرء يحتفظ بها ثلاثين سنة.»",
                )}
              </blockquote>
              <div className="mx-auto mt-8 h-px w-16 bg-gold/60" />
              <figcaption className="mt-5 text-[0.62rem] font-semibold uppercase tracking-[0.28em] text-terracotta">
                Cooperative Tanakra Atlas
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      {/* ---------------------------------------------------------------- MÉTHODE */}
      <section aria-labelledby="method-title" className="bg-background">
        <div className="container-page py-20 sm:py-28">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <Reveal className="max-w-2xl">
              <p className="eyebrow-line">
                {t("Du village à votre porte", "From village to door", "من القرية إلى بابك")}
              </p>
              <h2
                id="method-title"
                className="mt-5 text-balance font-serif text-4xl font-semibold leading-[1.04] tracking-[-0.03em] sm:text-[3.2rem]"
              >
                {t(
                  "Notre méthode, en quatre temps.",
                  "Our method, in four steps.",
                  "طريقتنا، في أربع مراحل.",
                )}
              </h2>
            </Reveal>
            <Reveal className="max-w-sm text-sm leading-[1.85] text-muted" delay={0.1}>
              <p>
                {t(
                  "Aucune étape n’est sous-traitée à un intermédiaire. Le trajet est plus long ; c’est ce qui le rend lisible.",
                  "No step is outsourced to a middleman. The route is longer; that is what makes it legible.",
                  "لا تُفوَّض أي مرحلة إلى وسيط. المسار أطول؛ وهذا ما يجعله واضحاً.",
                )}
              </p>
            </Reveal>
          </div>

          <ol className="mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS.map((step, index) => {
              const title =
                locale === "ar" ? step.titleAr : locale === "en" ? step.titleEn : step.titleFr;
              const body =
                locale === "ar" ? step.bodyAr : locale === "en" ? step.bodyEn : step.bodyFr;
              const alt =
                locale === "ar" ? step.altAr : locale === "en" ? step.altEn : step.altFr;
              return (
                <motion.li
                  key={step.titleFr}
                  initial={reduceMotion ? false : { opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.6, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  className="group relative border-t border-line/80 pt-7"
                >
                  <span
                    aria-hidden
                    className="absolute -top-[5px] left-0 h-2.5 w-2.5 rounded-full bg-gold ring-4 ring-background"
                  />
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-serif text-5xl font-semibold leading-none text-terracotta/20">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <step.icon className="h-5 w-5 text-terracotta/70" />
                  </div>
                  <div className="relative mt-6 aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-wool ring-1 ring-line/80">
                    <Image
                      src={step.photo}
                      alt={alt}
                      fill
                      sizes="(min-width: 1024px) 23vw, (min-width: 640px) 46vw, 100vw"
                      className="object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                  <h3 className="mt-5 font-serif text-2xl font-semibold leading-tight">
                    {title}
                  </h3>
                  <p className="mt-2 text-[0.82rem] leading-relaxed text-muted">{body}</p>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* ----------------------------------------------------------------- LES MAINS */}
      <section
        aria-labelledby="hands-title"
        className="relative overflow-hidden border-y border-line/70 bg-surface/45"
      >
        <div className="container-page py-20 sm:py-28">
          <div className="grid gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:items-center lg:gap-16">
            <Reveal className="order-1">
              <figure className="relative">
                <div
                  aria-hidden
                  className="absolute -inset-3 rounded-[2.35rem] border border-gold/20"
                />
                <ParallaxImage
                  src={featuredPhoto}
                  alt={portraitAlt}
                  className="relative aspect-[4/5] w-full rounded-[2rem] bg-wool shadow-card ring-1 ring-line/60"
                  sizes="(min-width: 1024px) 42vw, 100vw"
                  onError={(event) => {
                    const image = event.currentTarget;
                    if (!image.dataset.fallback) {
                      image.dataset.fallback = "true";
                      image.src = "/images/artisans/yamna-amhrouch.jpg";
                    }
                  }}
                />
                <figcaption className="absolute bottom-4 left-4 right-4 rounded-2xl border border-white/15 bg-ink/55 px-4 py-3 text-background backdrop-blur-md">
                  <p className="font-serif text-lg font-semibold">{featuredName}</p>
                  <p className="mt-0.5 text-[0.6rem] uppercase tracking-[0.2em] text-background/70">
                    {featuredMeta || t("Artisane de l’Atlas", "Atlas artisan", "حرفية من الأطلس")}
                  </p>
                </figcaption>
              </figure>
            </Reveal>

            <Reveal className="order-2" delay={0.1}>
              <p className="eyebrow-line">{t("Les mains", "The hands", "الأيادي")}</p>
              <h2
                id="hands-title"
                className="mt-5 text-balance font-serif text-4xl font-semibold leading-[1.04] tracking-[-0.03em] sm:text-[3.2rem]"
              >
                {t(
                  "Celles qui nouent, celles qui signent.",
                  "The ones who knot, the ones who sign.",
                  "من يعقدن، ومن يوقّعن.",
                )}
              </h2>
              <p className="mt-5 max-w-xl text-pretty text-[0.95rem] leading-[1.9] text-ink/75">
                {t(
                  "Tanakra Atlas est l’héritage d’un groupe de femmes marocaines qui, depuis 1921, tissent les tapis de l’Atlas. Yamna Amhrouch, née en 1950, poursuit ce geste à la main.",
                  "Tanakra Atlas is the legacy of a group of Moroccan women who have woven Atlas rugs since 1921. Yamna Amhrouch, born in 1950, carries the handwoven tradition forward.",
                  "تنكرا أطلس هي إرث مجموعة من النساء المغربيات ينسجن زرابي الأطلس منذ 1921. يمنة أمحروش، المولودة سنة 1950، تواصل هذا العمل باليد.",
                )}
              </p>

              <div className="mt-8 border-l-2 border-gold/60 pl-6">
                <h3 className="font-serif text-2xl font-semibold">{featuredName}</h3>
                {featuredMeta ? (
                  <p className="mt-1 text-[0.64rem] font-semibold uppercase tracking-[0.22em] text-terracotta">
                    {featuredMeta}
                  </p>
                ) : null}
                {featuredBio ? (
                  <p className="mt-4 max-w-xl text-[0.86rem] leading-[1.85] text-ink/70">
                    {featuredBio}
                  </p>
                ) : null}
                <Link
                  href="/shop"
                  className="mt-5 inline-flex items-center gap-1.5 text-[0.72rem] font-semibold text-terracotta transition hover:text-terracottaDark"
                >
                  {t("Découvrir la collection", "Discover the collection", "اكتشف المجموعة")}
                  <ArrowUpRight className="h-3.5 w-3.5 rtl-flip" />
                </Link>
              </div>
            </Reveal>
          </div>

          {extras.length > 0 ? (
            <div className="mt-16">
              <div className="rule-gold" />
              <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {extras.map((artisan) => {
                  const name =
                    locale === "en" ? artisan.nameEn : artisan.nameFr;
                  const bio = locale === "en" ? artisan.bioEn : artisan.bioFr;
                  const place = [cleanPlace(artisan.village), cleanPlace(artisan.region)]
                    .filter(Boolean)
                    .join(" · ");
                  return (
                    <article
                      key={artisan.id}
                      className="group overflow-hidden rounded-[1.6rem] border border-line/80 bg-background"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-wool">
                        {artisan.photoUrl ? (
                          <Image
                            src={artisan.photoUrl}
                            alt={name}
                            fill
                            sizes="(min-width: 1024px) 32vw, (min-width: 640px) 50vw, 100vw"
                            className="object-cover transition duration-700 group-hover:scale-[1.04]"
                            onError={(event) => {
                              const image = event.currentTarget;
                              if (!image.dataset.fallback) {
                                image.dataset.fallback = "true";
                                image.src = "/images/artisans/yamna-amhrouch.jpg";
                              }
                            }}
                          />
                        ) : null}
                        <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
                        <div className="absolute bottom-3 left-3 right-3">
                          <p className="font-serif text-2xl font-semibold text-background">
                            {name}
                          </p>
                          {place ? (
                            <p className="mt-0.5 flex items-center gap-1.5 text-[0.64rem] text-background/70">
                              <MapPin className="h-3 w-3" />
                              {place}
                            </p>
                          ) : null}
                        </div>
                      </div>
                      <div className="p-5">
                        {artisan.craftSince ? (
                          <p className="text-[0.58rem] font-bold uppercase tracking-[0.16em] text-terracotta">
                            {t("Métier depuis", "Crafting since")} {artisan.craftSince}
                          </p>
                        ) : null}
                        <p className="mt-2 text-[0.78rem] leading-relaxed text-muted">{bio}</p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* -------------------------------------------------------------- ENGAGEMENTS */}
      <section aria-labelledby="commitments-title" className="bg-background">
        <div className="container-page py-20 sm:py-28">
          <Reveal className="max-w-2xl">
            <p className="eyebrow-line">
              {t("Ce qui nous guide", "What guides us", "ما يوجّهنا")}
            </p>
            <h2
              id="commitments-title"
              className="mt-5 text-balance font-serif text-4xl font-semibold leading-[1.04] tracking-[-0.03em] sm:text-[3.2rem]"
            >
              {t("Nos engagements.", "Our commitments.", "التزاماتنا.")}
            </h2>
          </Reveal>

          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {VALUES.map((value, index) => {
              const title =
                locale === "ar" ? value.titleAr : locale === "en" ? value.titleEn : value.titleFr;
              const body =
                locale === "ar" ? value.bodyAr : locale === "en" ? value.bodyEn : value.bodyFr;
              return (
                <Reveal
                  key={value.titleFr}
                  delay={index * 0.08}
                  className="group relative border-t border-line/80 pt-7 transition duration-500 hover:border-gold/50"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-full border border-terracotta/20 bg-surface text-terracotta transition duration-500 group-hover:border-gold/50 group-hover:text-gold">
                    <value.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 font-serif text-xl font-semibold leading-snug">
                    {title}
                  </h3>
                  <p className="mt-2 text-[0.82rem] leading-relaxed text-muted">{body}</p>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- ATELIER */}
      <section
        aria-labelledby="atelier-title"
        className="relative overflow-hidden border-b border-line/70 bg-wool/60"
      >
        <div className="pointer-events-none absolute inset-0 bg-zellige opacity-10" />
        <div className="container-page relative z-10 py-20 sm:py-28">
          <div className="grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-16">
            <Reveal className="order-2 lg:order-1">
              <p className="eyebrow-line">
                {t("Venir à l’atelier", "Visit the atelier", "زيارة الورشة")}
              </p>
              <h2
                id="atelier-title"
                className="mt-5 text-balance font-serif text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[3.4rem]"
              >
                {t(
                  "Nous recevons à Aït Bouguemez, sur rendez-vous.",
                  "We welcome visitors in Aït Bouguemez, by appointment.",
                  "نستقبلكم في آيت بوكماز، بموعد مسبق.",
                )}
              </h2>
              <p className="mt-5 max-w-xl text-pretty text-[0.95rem] leading-[1.9] text-ink/75">
                {t(
                  "Un thé, les métiers en cours, et le temps de choisir sans pression.",
                  "Tea, work in progress on the looms, and time to choose without pressure.",
                  "شاي، أنوال قيد العمل، والوقت للاختيار دون ضغط.",
                )}
              </p>

              <div className="mt-8 border-t border-line/70 pt-6">
                <p className="inline-flex items-center gap-2 text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-terracotta">
                  <MapPin className="h-4 w-4" />
                  {t(
                    "Aït Bouguemez — Moyen Atlas, Maroc",
                    "Aït Bouguemez — Middle Atlas, Morocco",
                    "آيت بوكماز — الأطلس المتوسط، المغرب",
                  )}
                </p>
                <div className="mt-6">
                  <Link
                    href="/custom-order"
                    className="inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3.5 text-sm font-semibold text-background shadow-luxury transition hover:bg-terracotta"
                  >
                    {t("Parler de votre projet", "Discuss your project", "تحدّث عن مشروعك")}
                    <ArrowRight className="h-4 w-4 rtl-flip" />
                  </Link>
                </div>
              </div>
            </Reveal>

            <Reveal className="relative order-1 lg:order-2" delay={0.1}>
              <figure>
                <div className="relative">
                  <div
                    aria-hidden
                    className="absolute -inset-3 rounded-[2.35rem] border border-gold/30"
                  />
                  <ParallaxImage
                    src="/images/savoir-faire/atelier.jpg"
                    alt={t(
                      "Atelier de tissage de la coopérative Tanakra Atlas",
                      "Tanakra Atlas cooperative weaving atelier",
                      "ورشة نسج تعاونية تنكرا أطلس",
                    )}
                    className="relative aspect-[4/3] w-full rounded-[2rem] bg-wool shadow-card ring-1 ring-line/60"
                    sizes="(min-width: 1024px) 48vw, 100vw"
                  />
                </div>
                <figcaption className="mt-4 flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-ink/45">
                  <span className="h-px w-6 bg-gold/60" />
                  {t(
                    "L’atelier, au cœur du Moyen Atlas",
                    "The atelier, in the heart of the Middle Atlas",
                    "الورشة، في قلب الأطلس المتوسط",
                  )}
                </figcaption>
              </figure>
            </Reveal>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------- CONCLUSION */}
      <section
        aria-labelledby="legacy-title"
        className="relative overflow-hidden border-b border-line/70 bg-background"
      >
        <div className="container-page py-20 sm:py-28">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.02fr] lg:items-center lg:gap-16">
            <Reveal className="order-2 lg:order-1">
              <p className="inline-flex items-center gap-2 text-[0.66rem] font-semibold uppercase tracking-[0.28em] text-terracotta">
                <Sparkles className="h-3.5 w-3.5" />
                {t("L’héritage", "The legacy", "الإرث")}
              </p>
              <h2
                id="legacy-title"
                className="mt-5 text-balance font-serif text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-ink sm:text-[3.5rem]"
              >
                {t(
                  "Chaque tapis porte une histoire. Chaque geste perpétue un héritage.",
                  "Every rug carries a story. Every gesture carries a legacy.",
                  "كل زربية تحمل حكاية. وكل حركة تحفظ إرثاً.",
                )}
              </h2>
              <div className="mt-8 flex items-center gap-3">
                <span className="h-px w-12 bg-gold/70" />
                <p className="text-[0.62rem] font-semibold uppercase tracking-[0.26em] text-ink/45">
                  Cooperative Tanakra Atlas
                </p>
              </div>
              <div className="mt-9">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3.5 text-sm font-semibold text-background shadow-luxury transition hover:bg-terracotta"
                >
                  {t("Découvrir la collection", "Discover the collection", "اكتشف المجموعة")}
                  <ArrowRight className="h-4 w-4 rtl-flip" />
                </Link>
              </div>
            </Reveal>

            <Reveal className="relative order-1 lg:order-2" delay={0.1}>
              <figure>
                <div className="relative">
                  <div
                    aria-hidden
                    className="absolute -inset-3 rounded-[2.35rem] border border-gold/30"
                  />
                  <ParallaxImage
                    src="/images/rugs/moroccan-rug-ouarzazate.jpg"
                    alt={t(
                      "Tapis marocain artisanal de l’Atlas",
                      "Handmade Atlas Moroccan rug",
                      "زربية مغربية أصيلة من الأطلس",
                    )}
                    className="relative aspect-[4/3] w-full rounded-[2rem] bg-wool shadow-card ring-1 ring-line/60"
                    sizes="(min-width: 1024px) 48vw, 100vw"
                  />
                </div>
                <figcaption className="mt-4 flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-ink/45">
                  <span className="h-px w-6 bg-gold/60" />
                  {t(
                    "Tapis de l’Atlas, noué à la main",
                    "Hand-knotted Atlas rug",
                    "زربية من الأطلس، معقودة باليد",
                  )}
                </figcaption>
              </figure>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}

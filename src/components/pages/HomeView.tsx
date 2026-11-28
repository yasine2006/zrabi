"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  Globe2,
  Hand,
  Layers,
  Mail,
  MapPin,
  MessageCircle,
  Quote,
  ShieldCheck,
  Sparkles,
  Sun,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { RugCard } from "@/components/RugCard";
import { useStore } from "@/context/StoreContext";
import type { SerializedRug } from "@/lib/api/serializers";
import { RUG_TYPES, rugTypeLabel } from "@/lib/i18n";
import type { StorefrontArtisan } from "@/lib/storefront";
import { cn } from "@/lib/utils";
import { getSupportWhatsAppLink } from "@/lib/whatsapp";

interface HomeViewProps {
  rugs: SerializedRug[];
  artisan: StorefrontArtisan | null;
}

/** Authentic hero background: Moroccan Riad & Carpet Heritage */
const HERO_IMAGE = "/images/hero/hero-moroccan-riad.jpg";

/** Authentic verified photos for the 5 traditional Moroccan rug types */
const DEFAULT_COLLECTION_IMAGES: Record<string, string> = {
  BENI_OURAIN: "/images/collections/beni-ourain.jpg",
  AZILAL: "/images/collections/azilal.jpg",
  BOUCHEROUITE: "/images/collections/boucherouite.jpg",
  KILIM: "/images/collections/kilim.jpg",
  HANBEL: "/images/collections/hanbel.jpg",
};

const COLLECTION_DATA: Record<
  string,
  {
    regionFr: string;
    regionEn: string;
    regionAr: string;
    detailFr: string;
    detailEn: string;
    detailAr: string;
  }
> = {
  BENI_OURAIN: {
    regionFr: "Moyen Atlas · Azilal",
    regionEn: "Middle Atlas · Azilal",
    regionAr: "الأطلس المتوسط · أزيلال",
    detailFr:
      "Laine vierge ivoire non teintée et lignes de losanges charbon, velours dense et haut.",
    detailEn:
      "Undyed ivory virgin wool with charcoal diamond lines, deep and dense hand-knotted pile.",
    detailAr:
      "صوف خام عاجي غير مصبوغ بخطوط معينات فحمية، ووبرة صوفية عالية وكثيفة.",
  },
  AZILAL: {
    regionFr: "Haut Atlas · Demnate",
    regionEn: "High Atlas · Demnate",
    regionAr: "الأطلس الكبير · دمنات",
    detailFr:
      "Symboles berbères expressifs aux pigments végétaux de safran, garance et indigo.",
    detailEn:
      "Expressive Berber motifs hand-dyed with saffron, madder root and wild indigo.",
    detailAr:
      "رموز أمازيغية تعبيرية بأصباغ نباتية طبيعية من الزعفران وجذور الفوة والنيلي.",
  },
  BOUCHEROUITE: {
    regionFr: "Plaine du Haouz · Chichaoua",
    regionEn: "Haouz Plain · Chichaoua",
    regionAr: "سهول الحوز · شيشاوة",
    detailFr:
      "Art naïf et compositions libres composées de textiles recyclés chatoyants.",
    detailEn:
      "Spontaneous folk art and vibrant geometry woven from upcycled cotton textiles.",
    detailAr:
      "فن تلقائي وتناغم لوني حر منسوج بأنامل نسائية من أقمشة قطنية معاد تدويرها.",
  },
  KILIM: {
    regionFr: "Vallée d'Ourika · Tahannaout",
    regionEn: "Ourika Valley · Tahannaout",
    regionAr: "وادي أوريكا · تاحناوت",
    detailFr:
      "Tissage plat aux trames géométriques précises, serré au peigne de fer traditionnel.",
    detailEn:
      "Flatwoven geometric tapestry beaten tightly with ancestral hand combs.",
    detailAr:
      "نسيج مسطح بنقوش هندسية دقيقة مشدودة بالمشط التراثي التقليدي.",
  },
  HANBEL: {
    regionFr: "Plateaux de Taznakht",
    regionEn: "Taznakht Plateau",
    regionAr: "هضاب تازناخت",
    detailFr:
      "Pièce noble et réversible aux bandes rythmées de symboles protecteurs du foyer.",
    detailEn:
      "Noble reversible flatweave with alternating bands and protective home symbols.",
    detailAr:
      "قطعة أصيلة قابلة للقلب بشرائط متناغمة ورموز تراثية لحماية البيت وبركته.",
  },
};

const DEFAULT_ARTISAN: StorefrontArtisan = {
  id: "artisan-fatima-ait-bouzid",
  slug: "fatima-ait-bouzid",
  nameFr: "Fatima Ait Bouzid",
  nameEn: "Fatima Ait Bouzid",
  bioFr:
    "Née à Aït Bouguemez dans le Moyen Atlas, Fatima tisse depuis l'âge de quatorze ans. Elle perpétue les motifs sacrés en losange des Beni Ourain, transmis de mère en fille sur son métier vertical en bois d'olivier.",
  bioEn:
    "Born in Aït Bouguemez in the Middle Atlas, Fatima has been weaving since she was fourteen. She keeps alive the diamond motifs of the Beni Ourain on her traditional olive-wood upright loom.",
  village: "Aït Bouguemez",
  region: "Moyen Atlas — Azilal",
  photoUrl: "/images/artisans/fatima-weaving.jpg",
  craftSince: 1987,
};

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

export function HomeView({ rugs, artisan }: HomeViewProps) {
  const { t, locale } = useStore();
  const reduceMotion = useReducedMotion();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [newsletterBusy, setNewsletterBusy] = useState(false);
  const [newsletterError, setNewsletterError] = useState<string | null>(null);

  const activeArtisan = artisan ?? DEFAULT_ARTISAN;

  const b2bWhatsAppLink = useMemo(() => {
    const text =
      locale === "ar"
        ? "مرحباً تعاونية تنكرا أطلس، أود الاستفسار عن الشراء بالجملة وطلبات المشاريع (B2B)."
        : locale === "en"
          ? "Hello Cooperative Tanakra Atlas, I would like to inquire about wholesale B2B orders and hospitality projects."
          : "Bonjour Cooperative Tanakra Atlas, je souhaite me renseigner sur les commandes en gros / B2B pour un projet.";

    return getSupportWhatsAppLink({ locale, message: text });
  }, [locale]);

  async function subscribe(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim() || newsletterBusy) return;

    setNewsletterBusy(true);
    setNewsletterError(null);

    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: email.trim(), locale, source: "home" }),
      });

      if (!response.ok) {
        throw new Error("subscribe-failed");
      }

      setSubscribed(true);
      setEmail("");
    } catch {
      setNewsletterError(
        t(
          "Inscription momentanément indisponible. Réessayez dans un instant.",
          "Sign-up is temporarily unavailable. Please try again in a moment.",
          "الاشتراك غير متاح مؤقتاً. حاول مرة أخرى بعد قليل.",
        ),
      );
    } finally {
      setNewsletterBusy(false);
    }
  }

  const featured = rugs.filter((rug) => rug.status !== "SOLD").slice(0, 4);

  const collectionImages = useMemo(() => {
    return RUG_TYPES.reduce<Record<string, string>>((map, type) => {
      const foundRug = rugs.find((item) => item.type === type.value);
      map[type.value] =
        foundRug?.photos[0] ??
        DEFAULT_COLLECTION_IMAGES[type.value] ??
        "/images/hero/hero-souk.jpg";
      return map;
    }, {});
  }, [rugs]);

  const pillars = [
    {
      icon: Hand,
      title: t("100 % fait main", "100% Handmade", "100% منسوج يدوياً"),
      detail: t(
        "Noué ou tissé à la main sur métier vertical, jamais en série.",
        "Knotted or woven by hand on vertical looms, never mass-produced.",
        "منسوج عقدة بعقدة على نول عمودي تقليدي، أبداً على نطاق صناعي.",
      ),
    },
    {
      icon: Globe2,
      title: t("Livraison mondiale", "Worldwide Shipping", "شحن دولي مؤمن"),
      detail: t(
        "DHL Express assuré de l'atelier à votre porte vers 60+ pays.",
        "DHL Express insured door-to-door freight to 60+ destinations.",
        "شحن سريع ومؤمن عبر DHL Express من الورشة إلى باب منزلك.",
      ),
    },
    {
      icon: ShieldCheck,
      title: t("Paiement sécurisé", "Secure Payment", "دفع آمن 100%"),
      detail: t(
        "CMI, Stripe international ou paiement à la livraison au Maroc.",
        "CMI, international Stripe or cash on delivery across Morocco.",
        "أداء بنكي آمن عبر CMI و Stripe أو الدفع عند الاستلام بالمغرب.",
      ),
    },
    {
      icon: BadgeCheck,
      title: t("Certificat d’origine", "Certificate of Origin", "شهادة الأصالة والمنشأ"),
      detail: t(
        "Pièce unique signée, numérotée et certifiée avec son histoire.",
        "Signed, numbered certificate of authenticity with each creation.",
        "شهادة أصالة موقّعة ومرقّمة توثق تاريخ القطعة وهوية ناسجتها.",
      ),
    },
  ];

  const savoirFaireSteps = [
    {
      number: "01",
      icon: Sun,
      title: t("Laine Vierge de l’Atlas", "Atlas Virgin Wool", "صوف الأطلس الحر"),
      detail: t(
        "Tonte printanière sur les troupeaux des hauts plateaux, lavée à l'eau de source sans aucun produit chimique.",
        "Spring shearings from high-altitude flocks, washed in natural mountain spring water without chemicals.",
        "صوف خروف حر يُجز في فصل الربيع بمرتفعات الأطلس، يُغسل بماء العيون الصافي دون أي مواد صناعية.",
      ),
      tag: t("100% Naturel", "100% Natural", "طبيعي 100%"),
    },
    {
      icon: Sparkles,
      number: "02",
      title: t("Teintures Végétales", "Plant-Based Dyes", "أصباغ نباتية أصيلة"),
      detail: t(
        "Racines de garance pour l'ocre, écorces de grenade pour les bruns, indigo sauvage et safran de Taliouine.",
        "Madder roots for warm ochres, pomegranate peel for deep earths, wild indigo and Taliouine saffron.",
        "جذور الفوة للأحمر التراثي، قشور الرمان للبني الترابي، النيلي والزعفران الحر لتدرجات ذهبية.",
      ),
      tag: t("Savoir Ancestral", "Ancient Alchemy", "أصباغ حرة"),
    },
    {
      icon: Layers,
      number: "03",
      title: t("Le Métier Vertical (Asta)", "The Loom (Asta)", "النول التقليدي (أسطا)"),
      detail: t(
        "Chaque nœud est serré à la main, rangée par rangée. Entre 40 et 90 jours de patience et de mémoire transmise.",
        "Each knot tightened by hand row upon row. 40 to 90 days of dedicated craft and intergenerational memory.",
        "كل عقدة تُشد بعناية، صفاً بعد صف. بين 40 و 90 يوماً من الصبر الحرفي والذاكرة المتوارثة.",
      ),
      tag: t("40 à 90 Jours", "40 to 90 Days", "40 - 90 يوماً"),
    },
    {
      icon: CheckCircle2,
      number: "04",
      title: t("Pièce Unique & Signée", "One-of-a-Kind & Signed", "توثيق وهوية ناسجة"),
      detail: t(
        "Chaque tapis est une œuvre irremplaçable qui ne sera jamais rééditée, accompagnée de sa certification d'atelier.",
        "Every creation is an unrepeatable work of art that will never be replicated, with its verified provenance.",
        "كل قطعة عمل فني لا يتكرر ولا يُصنع منه مثيل، محفوظ بهويته وتوقيعه الرسمي.",
      ),
      tag: t("Certifié Conforme", "Officially Certified", "قطعة فريدة"),
    },
  ];

  const marquee = useMemo(() => {
    const defaultPillars = [
      t("Laine vierge de l’Atlas", "Virgin Atlas wool", "صوف الأطلس حر"),
      t("Teintures végétales", "Plant-based dyes", "أصباغ نباتية"),
      t("Pièces uniques", "One-of-a-kind pieces", "قطع فريدة"),
      t("Commerce équitable direct", "Direct fair trade", "تجارة عادلة ومباشرة"),
      t("Savoir-faire berbère", "Berber craftsmanship", "حرفة أمازيغية أصيلة"),
    ];
    return defaultPillars;
  }, [t]);

  const [rotatingIndex, setRotatingIndex] = useState(0);

  useEffect(() => {
    if (marquee.length === 0) return;
    const id = setInterval(() => {
      setRotatingIndex((i) => (i + 1) % marquee.length);
    }, 2400);
    return () => clearInterval(id);
  }, [marquee.length]);

  return (
    <div className="overflow-hidden">
      {/* ---------------------------------------------------------------- HERO */}
      <section className="relative min-h-[92vh] flex items-center overflow-hidden">
        <Image
          src={HERO_IMAGE}
          alt={t(
            "Tapis marocain artisanal dans un riad traditionnel de l'Atlas",
            "Artisanal Moroccan rug in a traditional Atlas riad",
            "زرابي مغربية أصيلة في فضاء تقليدي فاخر",
          )}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center scale-105 transition-transform duration-1000 ease-out"
        />

        {/* Ambient warmth and text contrast gradient overlays */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink/95 via-ink/80 to-ink/40" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-transparent to-black/50" />
        <div className="pointer-events-none absolute inset-0 bg-zellige opacity-25 mix-blend-overlay" />

        <div className="container-page relative z-10 py-20 sm:py-28 lg:py-36">
          <motion.div
            className="mx-auto max-w-3xl text-center"
            initial={reduceMotion ? false : "hidden"}
            animate="visible"
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.1 } },
            }}
          >
            {/* Pill Badge */}
            <motion.div
              variants={fadeUp}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center justify-center gap-3"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-gold/60 bg-black/60 px-4 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.22em] text-gold shadow-lg backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-gold animate-pulse" />
                {t(
                  "Coopérative Artisanale de l’Atlas · Pièces Uniques",
                  "Atlas Artisanal Cooperative · Certified Pieces",
                  "تعاونية نسج الأطلس · قطع فريدة ومعتمدة",
                )}
              </span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              variants={fadeUp}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 font-serif text-[3.4rem] font-semibold leading-[0.98] tracking-[-0.03em] text-white drop-shadow-md sm:text-[4.8rem] lg:text-[5.8rem]"
            >
              {locale === "ar" ? (
                <>
                  أصالة الأطلس،
                  <span className="block font-serif italic text-gold">
                    منسوجة بأنامل ذهبية.
                  </span>
                </>
              ) : locale === "en" ? (
                <>
                  The Soul of the Atlas,
                  <span className="block font-serif italic text-gold">
                    Knotted by Hand.
                  </span>
                </>
              ) : (
                <>
                  L’Âme de l’Atlas,
                  <span className="block font-serif italic text-gold">
                    Nouée à la Main.
                  </span>
                </>
              )}
            </motion.h1>

            {/* Rotating highlight marquee */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="mt-4 flex items-center justify-center gap-3"
            >
              <span className="h-px w-12 bg-gold/70" />
              <motion.span
                key={rotatingIndex}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="font-serif text-xl italic text-gold drop-shadow-sm sm:text-2xl"
              >
                {marquee[rotatingIndex]}
              </motion.span>
              <span className="h-px w-12 bg-gold/70" />
            </motion.div>

            {/* Subheading */}
            <motion.p
              variants={fadeUp}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 max-w-2xl mx-auto text-pretty text-base font-normal leading-[1.8] text-white/90 drop-shadow-sm sm:text-lg"
            >
              {t(
                "Des tapis berbères d'exception choisis un à un dans les villages du Moyen et du Haut Atlas. Laine vierge naturelle, teintures végétales et savoir-faire ancestral transmis de mère en fille — expédiés avec certificat d'origine chez vous, partout dans le monde.",
                "Exceptional Berber rugs selected one by one in the mountain villages of the Atlas. Natural virgin wool, plant dyes and ancestral craftsmanship passed down through generations — shipped directly with certificate of origin worldwide.",
                "زرابي أمازيغية استثنائية منتقاة بعناية فائقة من قرى الأطلس المتوسط والكبير. صوف طبيعي حر، أصباغ نباتية، وحرفة متوارثة عبر الأجيال — تُشحن مع شهادة الأصالة والمنشأ إلى باب منزلك في جميع أنحاء العالم.",
              )}
            </motion.p>

            {/* CTAs */}
            <motion.div
              variants={fadeUp}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="mt-9 flex flex-col items-center gap-4 sm:flex-row sm:justify-center sm:items-center"
            >
              <Link
                href="/shop"
                className="btn bg-terracotta px-8 py-4 text-sm font-bold text-white shadow-lift transition hover:bg-terracottaDark hover:scale-[1.02] group"
              >
                {t(
                  "Découvrir la collection",
                  "Explore the collection",
                  "تصفح المجموعة الأصيلة",
                )}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl-flip" />
              </Link>
              <Link
                href="/custom-order"
                className="btn border border-gold/40 bg-white/10 px-8 py-4 text-sm font-bold text-white backdrop-blur-md shadow-soft transition hover:bg-white hover:text-ink hover:scale-[1.02] group"
              >
                {t("Composer mon tapis", "Bespoke commission", "صمم زربيتك الخاصة")}
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl-flip" />
              </Link>
            </motion.div>

            {/* Live Stats */}
            <motion.div
              variants={fadeUp}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="mt-12 grid grid-cols-2 gap-4 border-t border-white/20 pt-8 sm:grid-cols-4 sm:gap-6"
            >
              {[
                [String(rugs.length || 8), t("pièces uniques", "unique pieces", "قطع فريدة")],
                ["3", t("villages partenaires", "partner villages", "قرى شريكة بالأطلس")],
                ["5", t("traditions tissées", "woven traditions", "تقاليد نسج عريقة")],
                ["100%", t("fait main au Maroc", "handmade in Morocco", "منسوج يدوياً 100%")],
              ].map(([value, label]) => (
                <div key={label} className="text-center">
                  <p className="font-serif text-3xl font-bold leading-none text-gold drop-shadow-sm sm:text-4xl">
                    {value}
                  </p>
                  <p className="mt-1.5 text-[0.66rem] font-medium uppercase tracking-[0.18em] text-white/80">
                    {label}
                  </p>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* -------------------------------------------------------------- PILLARS */}
      <section className="border-y border-line/70 bg-surface/40 py-10 sm:py-12">
        <div className="container-page grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {pillars.map((pillar, index) => (
            <motion.div
              key={pillar.title}
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
              className="flex items-start gap-4 rounded-2xl border border-line/60 bg-background/80 p-5 shadow-sm transition hover:shadow-card hover:border-gold/40"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-surface text-terracotta border border-terracotta/20 shadow-inner">
                <pillar.icon className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-ink">
                  {pillar.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">
                  {pillar.detail}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------- COLLECTIONS BENTO */}
      <section className="container-page py-24 sm:py-32">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-terracotta/30 bg-terracotta/10 px-3.5 py-1 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-terracotta">
              <Compass className="h-3.5 w-3.5" />
              {t("Cinq Traditions de l'Atlas", "Five Atlas Traditions", "خمس تقاليد نسج")}
            </span>
            <h2 className="mt-4 max-w-xl font-serif text-4xl font-semibold tracking-[-0.03em] sm:text-[3.4rem] sm:leading-[1.02]">
              {t(
                "Une collection, cinq écritures de laine.",
                "One collection, five dialects of wool.",
                "مجموعة واحدة، خمس لهجات من الصوف.",
              )}
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-muted">
            {t(
              "Chaque tribu possède son vocabulaire de symboles, sa texture de laine et ses nuances végétales. Explorez chaque style dans son authenticité.",
              "Each tribe bears its unique vocabulary of symbols, wool weight and botanical hues. Explore every style in its untouched purity.",
              "كل قبيلة تملك مفردات خاصة من الرموز والوبرة وتدرجات الأصباغ. اكتشف جمال كل تقليد بأصالته الكاملة.",
            )}
          </p>
        </div>

        {/* Bento grid layout */}
        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {RUG_TYPES.map((type, index) => {
            const image = collectionImages[type.value];
            const meta = COLLECTION_DATA[type.value];
            const count = rugs.filter((rug) => rug.type === type.value).length;

            return (
              <motion.div
                key={type.value}
                initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
                className={cn(
                  index === 0 && "sm:col-span-2 sm:row-span-2",
                  "group relative overflow-hidden rounded-[2rem] bg-wool ring-1 ring-line/80 transition duration-500 hover:ring-gold/60 hover:shadow-card min-h-[20rem] sm:min-h-[22rem]",
                  index === 0 ? "min-h-[26rem] sm:min-h-[34rem]" : "min-h-[16rem]",
                )}
              >
                <Link
                  href={`/shop?type=${type.value}`}
                  className="relative block h-full w-full"
                >
                  <Image
                    src={image}
                    alt={rugTypeLabel(type.value, locale)}
                    fill
                    sizes={
                      index === 0
                        ? "(min-width: 1024px) 50vw, 100vw"
                        : "(min-width: 1024px) 25vw, 50vw"
                    }
                    className="object-cover transition duration-700 ease-out group-hover:scale-105"
                  />
                  {/* Subtle dark gradient for high readability */}
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/35 to-transparent" />

                  {/* Content overlay */}
                  <div className="absolute inset-x-0 bottom-0 flex flex-col justify-end p-5 sm:p-7">
                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-full bg-black/40 px-3 py-1 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-gold backdrop-blur-md border border-gold/30">
                        {locale === "ar"
                          ? meta?.regionAr
                          : locale === "en"
                            ? meta?.regionEn
                            : meta?.regionFr}
                      </span>
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/20 text-white backdrop-blur transition group-hover:bg-gold group-hover:text-ink">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>

                    <h3
                      className={cn(
                        "mt-3 font-serif font-semibold text-white",
                        index === 0 ? "text-3xl sm:text-5xl" : "text-2xl",
                      )}
                    >
                      {rugTypeLabel(type.value, locale)}
                    </h3>

                    <p className="mt-2 text-xs leading-relaxed text-white/80 line-clamp-2 sm:line-clamp-none">
                      {locale === "ar"
                        ? meta?.detailAr
                        : locale === "en"
                          ? meta?.detailEn
                          : meta?.detailFr}
                    </p>

                    <p className="mt-3 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-gold/90">
                      {count > 0 ? `${count} ${t("pièces en atelier", "pieces in atelier", "قطع بالورشة")}` : t("Collection artisanale", "Artisanal collection", "مجموعة أصيلة")}
                    </p>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ------------------------------------------------------------ SAVOIR-FAIRE */}
      <section className="relative overflow-hidden bg-surface/50 border-y border-line/70 py-24 sm:py-32">
        <div className="pointer-events-none absolute inset-0 bg-zellige opacity-20" />
        <div className="container-page relative z-10">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-terracotta/30 bg-terracotta/10 px-4 py-1.5 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-terracotta">
              <Clock className="h-3.5 w-3.5" />
              {t(
                "Le Savoir-Faire Ancestral",
                "Ancestral Craftsmanship",
                "المسار الحرفي الأصيل",
              )}
            </span>
            <h2 className="mt-4 font-serif text-3xl font-semibold tracking-[-0.03em] sm:text-5xl">
              {t(
                "Quatre étapes sacrées, de la toison au salon.",
                "Four sacred steps, from the fleece to your floor.",
                "أربع محطات مقدسة، من الصوف إلى بهو منزلك.",
              )}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
              {t(
                "Chaque pièce demande entre un et trois mois d'attention minutieuse. Rien n'est précipité : le temps fait partie intégrante de la beauté de l'œuvre.",
                "Each piece requires between one and three months of patient devotion. Nothing is rushed: time itself is woven into the soul of the rug.",
                "تتطلب كل زربية ما بين شهر وثلاثة أشهر من العمل الصبور المتواصل. لا مجال للتسرع: فالزمن جزء من روح القطعة وجمالها.",
              )}
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {savoirFaireSteps.map((step, idx) => (
              <motion.div
                key={step.number}
                initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                className="relative rounded-3xl border border-line/80 bg-background/90 p-6 shadow-sm transition hover:border-gold/50 hover:shadow-card"
              >
                <div className="flex items-center justify-between">
                  <span className="font-serif text-3xl font-bold text-gold/80">
                    {step.number}
                  </span>
                  <span className="rounded-full bg-surface px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-wider text-terracotta">
                    {step.tag}
                  </span>
                </div>

                <h3 className="mt-5 font-serif text-xl font-semibold text-ink">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-xs leading-relaxed text-muted">
                  {step.detail}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ MARQUEE */}
      <section className="border-y border-line/70 bg-ink py-4 text-background">
        <div className="flex overflow-hidden">
          <div className="marquee-track flex w-max">
            {[0, 1].map((copy) => (
              <div
                key={copy}
                aria-hidden={copy === 1}
                className="flex shrink-0 items-center gap-10 pr-10"
              >
                {marquee.map((item) => (
                  <span
                    key={`${item}-${copy}`}
                    className="flex items-center gap-10 whitespace-nowrap text-[0.64rem] font-semibold uppercase tracking-[0.28em] text-background/75"
                  >
                    {item}
                    <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------- FEATURED */}
      <section className="container-page py-24 sm:py-32">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-terracotta/30 bg-terracotta/10 px-3.5 py-1 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-terracotta">
              <Sparkles className="h-3.5 w-3.5" />
              {t("Sélection du moment", "Current Selection", "مختارات حصرية")}
            </span>
            <h2 className="mt-4 font-serif text-4xl font-semibold tracking-[-0.03em] sm:text-[3.4rem] sm:leading-[1.02]">
              {t(
                "Pièces uniques, jamais rééditées.",
                "One-of-a-kind pieces, never repeated.",
                "قطع فريدة، لا تتكرر أبداً.",
              )}
            </h2>
          </div>
          <Link
            href="/shop"
            className="link-underline group inline-flex items-center gap-2 text-sm font-semibold text-terracotta"
          >
            {t("Voir toute la collection", "See the full collection", "عرض كامل المجموعة")}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl-flip" />
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((rug, index) => (
            <RugCard key={rug.id} rug={rug} index={index} priority={index < 2} />
          ))}
        </div>
      </section>

      {/* --------------------------------------------------------------- ARTISAN */}
      <section className="relative overflow-hidden bg-surface/50 py-24 sm:py-32 border-y border-line/70">
        <div className="pointer-events-none absolute inset-0 bg-zellige opacity-30" />
        <div className="container-page relative grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-16">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7 }}
            className="relative"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem] bg-wool shadow-card outline outline-1 outline-offset-[8px] outline-gold/30">
              <Image
                src={activeArtisan.photoUrl || "/images/artisans/fatima-weaving.jpg"}
                alt={
                  locale === "ar"
                    ? activeArtisan.nameFr
                    : locale === "en"
                      ? activeArtisan.nameEn
                      : activeArtisan.nameFr
                }
                fill
                sizes="(min-width: 1024px) 42vw, 90vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-transparent to-transparent" />
              <div className="absolute inset-x-6 bottom-6 rounded-2xl bg-background/90 p-5 backdrop-blur-md border border-white/20 shadow-lift">
                <p className="flex items-center gap-1.5 text-[0.64rem] font-bold uppercase tracking-[0.18em] text-terracotta">
                  <MapPin className="h-3.5 w-3.5" />
                  {activeArtisan.village} · {activeArtisan.region}
                </p>
                <p className="mt-1 font-serif text-2xl font-semibold text-ink">
                  {locale === "ar"
                    ? activeArtisan.nameFr
                    : locale === "en"
                      ? activeArtisan.nameEn
                      : activeArtisan.nameFr}
                </p>
              </div>
            </div>

            <div className="absolute -right-4 -top-4 hidden rounded-2xl border border-line bg-background px-5 py-4 shadow-lift sm:block">
              <p className="font-serif text-3xl font-bold text-terracotta">
                {activeArtisan.craftSince
                  ? new Date().getFullYear() - activeArtisan.craftSince
                  : 35}+
              </p>
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.18em] text-muted">
                {t("ans de métier", "years of craft", "سنة من الخبرة")}
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7 }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-terracotta/30 bg-terracotta/10 px-3.5 py-1 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-terracotta">
              <Sparkles className="h-3.5 w-3.5" />
              {t("Derrière chaque nœud", "Behind Every Knot", "وراء كل عقدة")}
            </span>
            <Quote className="mt-6 h-10 w-10 text-gold/70" />
            <blockquote className="mt-4 max-w-2xl font-serif text-[2.2rem] font-medium leading-[1.24] tracking-[-0.02em] sm:text-[2.8rem]">
              {locale === "ar"
                ? `« ${activeArtisan.bioFr} »`
                : locale === "en"
                  ? `“${activeArtisan.bioEn}”`
                  : `« ${activeArtisan.bioFr} »`}
            </blockquote>
            <p className="mt-6 text-sm font-bold uppercase tracking-[0.16em] text-ink/80">
              {locale === "en" ? activeArtisan.nameEn : activeArtisan.nameFr}
            </p>
            <p className="mt-1 text-xs text-muted">{activeArtisan.region}</p>

            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-line/80 pt-6">
              {[
                [t("Direct Atelier", "Direct Atelier", "مباشر من الورشة"), t("sans intermédiaire", "no middlemen", "دون وسيط")],
                [t("Pièce Unique", "One of a Kind", "قطعة فريدة"), t("numérotée", "numbered", "مرقمة وموثقة")],
                [t("Commerce Juste", "Fair Trade", "تجارة عادلة"), t("prix rémunérateur", "fair artisan wages", "أجر حرفي عادل")],
              ].map(([title, detail]) => (
                <div key={title}>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-terracotta">
                    {title}
                  </p>
                  <p className="mt-1 text-[0.75rem] leading-relaxed text-muted">
                    {detail}
                  </p>
                </div>
              ))}
            </div>

            <Link href="/our-story" className="btn-ghost mt-8">
              {t("Lire notre histoire complète", "Read our full story", "اقرأ قصتنا الكاملة")}
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* --------------------------------------------------------------- JOURNAL */}
      <section className="container-page py-24 sm:py-32">
        <div className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-terracotta/30 bg-terracotta/10 px-3.5 py-1 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-terracotta">
              {t("Le Journal de l’Atlas", "The Atlas Journal", "مدونة الأطلس")}
            </span>
            <h2 className="mt-4 font-serif text-4xl font-semibold tracking-[-0.03em] sm:text-[3.4rem] sm:leading-[1.02]">
              {t("Comprendre le tapis.", "Understanding the rug.", "دليل فهم الزربية.")}
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              {t(
                "Des guides précis pour choisir, comparer et prendre soin d’une pièce artisanale qui traversera les générations.",
                "Essential guides to select, compare and care for a handcrafted rug that will stand the test of time.",
                "أدلة دقيقة للاختيار والمقارنة والعناية بقطعة أصيلة سترافقك وتزين بيتك عبر السنين.",
              )}
            </p>
            <Link
              href="/blog"
              className="link-underline group mt-6 inline-flex items-center gap-2 text-sm font-semibold text-terracotta"
            >
              {t("Tous les articles & guides", "All articles & guides", "جميع المقالات والأدلة")}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl-flip" />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            {[
              {
                href: "/blog/beni-ourain-vs-azilal",
                title: "Beni Ourain vs Azilal",
                detail: t(
                  "Deux familles légendaires, deux tempéraments de laine.",
                  "Two legendary traditions, two temperaments of wool.",
                  "عائلتان عريقتان، وطابعان مختلفان من الصوف.",
                ),
              },
              {
                href: "/blog/clean-a-moroccan-rug",
                title: t(
                  "Nettoyer son tapis",
                  "How to clean your rug",
                  "تنظيف الزربية المغربية",
                ),
                detail: t(
                  "Le geste juste et naturel, sans jamais altérer la fibre.",
                  "Gentle care rituals that protect the virgin lanolin.",
                  "العناية الطبيعية الصحيحة دون إلحاق أي ضرر بالألياف.",
                ),
              },
              {
                href: "/blog/moroccan-rug-sizes-guide",
                title: t(
                  "Guide des dimensions",
                  "Moroccan rug sizes guide",
                  "دليل المقاسات للغرف",
                ),
                detail: t(
                  "Trouver le format parfait qui ancre l'espace avec harmonie.",
                  "Finding the proportion that anchors your space with grace.",
                  "اختيار المقاس المناسب الذي يُكمل جمال وأبعاد مساحتك.",
                ),
              },
            ].map((article, index) => (
              <Link
                key={article.href}
                href={article.href}
                className="group flex min-h-[15rem] flex-col justify-between rounded-2xl border border-line/80 bg-surface/45 p-6 transition duration-500 hover:-translate-y-1.5 hover:border-gold/50 hover:bg-surface hover:shadow-card"
              >
                <span className="stat-num font-serif text-2xl font-bold text-terracotta/40 transition group-hover:text-gold">
                  0{index + 1}
                </span>
                <div>
                  <h3 className="font-serif text-[1.4rem] font-semibold leading-tight text-ink">
                    {article.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted">
                    {article.detail}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1 text-[0.7rem] font-bold text-ink/70 transition group-hover:text-terracotta">
                    {t("Lire le guide", "Read guide", "اقرأ التفاصيل")}{" "}
                    <ArrowUpRight className="h-3.5 w-3.5 rtl-flip" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- B2B WHOLESALE */}
      <section className="container-page pb-20 pt-6">
        <div className="relative overflow-hidden rounded-[2.5rem] border border-gold/30 bg-ink p-8 text-white shadow-2xl sm:p-12 lg:p-16">
          <div className="pointer-events-none absolute -right-20 -top-20 h-96 w-96 rounded-full bg-gold/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-20 h-96 w-96 rounded-full bg-terracotta/20 blur-3xl" />

          <div className="relative z-10 grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-gold">
                <Building2 className="h-3.5 w-3.5" />
                {t(
                  "Service B2B · Vente en Gros & Projets",
                  "B2B Service · Wholesale & Hospitality",
                  "قسم المشاريع والبيع بالجملة (B2B)",
                )}
              </span>

              <h2 className="mt-5 font-serif text-3xl font-semibold leading-[1.05] tracking-[-0.03em] sm:text-5xl lg:text-[3.2rem]">
                {t(
                  "Vous aménagez un riad, un hôtel ou une boutique ?",
                  "Furnishing a luxury riad, hotel or boutique?",
                  "هل تؤثث فندقاً، رياضاً، أو مشروع ديكور راقٍ؟",
                )}
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-[1.8] text-white/80 sm:text-base">
                {t(
                  "Architectes d'intérieur, hôteliers et décorateurs : la Coopérative Tanakra Atlas tisse vos collections sur mesure avec tarifs dégressifs d'atelier, échantillons de laine et expédition sécurisée dans le monde entier.",
                  "Interior architects, hospitality directors and international curators: Cooperative Tanakra Atlas crafts bespoke collections directly from the loom with volume atelier rates and global freight.",
                  "مهندسو ديكور، فنادق ورياضات: توفر تعاونية تنكرا أطلس خدمة الشراء بالجملة وتجهيز المشاريع الفاخرة بأسعار ورشة تفضيلية، مع نماذج صوف حية وشحن جوي مؤمن لكل بلدان العالم.",
                )}
              </p>

              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                  <p className="text-sm font-bold text-gold">
                    {t("Tarifs d'Atelier", "Direct Atelier Rates", "أسعار الورشة التفضيلية")}
                  </p>
                  <p className="mt-1 text-xs text-white/70">
                    {t(
                      "Prix dégressifs pour volumes et projets.",
                      "Volume discounts for hotels and villas.",
                      "أثمنة تنازلية للمشاريع الكبرى.",
                    )}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                  <p className="text-sm font-bold text-gold">
                    {t("Sur Mesure & Plans", "Custom Blueprints", "مقاسات ونقوش مخصصة")}
                  </p>
                  <p className="mt-1 text-xs text-white/70">
                    {t(
                      "Tissage selon vos plans et votre nuancier.",
                      "Woven to match your exact color palettes.",
                      "نسيج دقيق حسب مخططاتك وتدرجاتك.",
                    )}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                  <p className="text-sm font-bold text-gold">
                    {t("Export & Certificats", "Export & Provenance", "تصدير وشهادات معتمدة")}
                  </p>
                  <p className="mt-1 text-xs text-white/70">
                    {t(
                      "Certificats nominatifs et fret DHL/Aramex.",
                      "Nominal certificates and insured freight.",
                      "شهادات أصالة وشحن دولي سريع ومؤمن.",
                    )}
                  </p>
                </div>
              </div>
            </div>

            <div className="relative rounded-3xl border border-white/15 bg-white/5 p-6 backdrop-blur sm:p-8 lg:justify-self-end">
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-emerald-600 text-white shadow-lg">
                  <MessageCircle className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-[0.68rem] font-bold uppercase tracking-wider text-gold">
                    {t("Desk WhatsApp Dédié", "Dedicated WhatsApp Desk", "تواصل مباشر مع الإدارة")}
                  </p>
                  <p className="font-serif text-lg font-semibold text-white">
                    {t("Service Pro & Commandes", "Pro Concierge & Orders", "خدمة المشاريع والطلبيات")}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-white/80">
                {t(
                  "Échangez directement avec notre direction d'atelier pour recevoir le catalogue professionnel, un devis sous 24h et des échantillons de laine.",
                  "Chat directly with our atelier team to receive the trade catalogue, a quote within 24 hours, and authentic wool swatches.",
                  "تواصل فوراً مع إدارة الورشة للحصول على الكتالوج المخصص للمشاريع، دراسة مقاساتك وتقديم عرض أسعار تفصيلي خلال 24 ساعة.",
                )}
              </p>

              <a
                href={b2bWhatsAppLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 flex w-full items-center justify-center gap-2.5 rounded-full bg-emerald-600 px-6 py-4 text-sm font-bold text-white shadow-lift transition hover:bg-emerald-500 active:scale-95"
              >
                <MessageCircle className="h-4 w-4" />
                <span>
                  {t(
                    "Contacter le service Pro sur WhatsApp",
                    "Contact Pro Desk on WhatsApp",
                    "تواصل بخصوص طلبات المشاريع عبر واتساب",
                  )}
                </span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ NEWSLETTER */}
      <section className="container-page pb-12">
        <div className="relative overflow-hidden rounded-[2.5rem] border border-line bg-gradient-to-br from-surface via-background to-surface px-6 py-14 shadow-soft sm:px-10 lg:px-16 lg:py-20">
          <div className="pointer-events-none absolute inset-0 bg-zellige opacity-20" />
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-gold/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-terracotta/10 blur-3xl" />

          <div className="relative grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div>
              <p className="flex items-center gap-3 text-[0.66rem] font-bold uppercase tracking-[0.3em] text-terracotta">
                <span className="h-px w-10 bg-terracotta/70" />
                {t("Lettre de l’Atlas", "Letters from the Atlas", "رسائل من الأطلس")}
              </p>
              <h2 className="mt-5 max-w-xl font-serif text-[2.4rem] font-semibold leading-[1.02] tracking-[-0.03em] text-ink sm:text-[3.2rem]">
                {t(
                  "Les nouvelles pièces, avant tout le monde.",
                  "New arrivals, before anyone else.",
                  "القطع الجديدة، قبل الجميع.",
                )}
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
                {t(
                  "Une lettre par mois : arrivées d’atelier, récits de tissage et conseils de soin. Aucun courrier superflu.",
                  "One letter a month: new atelier completions, weaving stories and wool care tips. Never spam.",
                  "رسالة شهرية واحدة: جديد الورشة من الزرابي، قصص النسج ونصائح العناية بالصوف. دون أي إزعاج.",
                )}
              </p>

              <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted">
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />
                  {t("Désinscription en un clic", "One-click unsubscribe", "إلغاء الاشتراك بنقرة واحدة")}
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />
                  {t("Confidentialité garantie", "Privacy guaranteed", "خصوصية تامة للبيانات")}
                </li>
              </ul>
            </div>

            <form onSubmit={subscribe} className="relative">
              {subscribed ? (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5 shadow-sm"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      {t("Bienvenue dans la famille.", "Welcome to the family.", "مرحباً بك في عائلة الأطلس.")}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">
                      {t(
                        "Votre inscription est enregistrée. La prochaine lettre partira avec une nouvelle création.",
                        "You are registered. The next letter will arrive with our upcoming masterpiece.",
                        "تم تسجيل اشتراكك بنجاح. ستصلك رسالتنا القادمة مع وصول أحدث قطع الورشة.",
                      )}
                    </p>
                  </div>
                </motion.div>
              ) : (
                <>
                  <label htmlFor="newsletter-email" className="sr-only">
                    {t("Adresse e-mail", "Email address", "البريد الإلكتروني")}
                  </label>
                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <div className="relative flex-1">
                      <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted rtl:left-auto rtl:right-4" />
                      <input
                        id="newsletter-email"
                        type="email"
                        required
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder={t("votre@email.com", "your@email.com", "بريدك الإلكتروني")}
                        className="h-13 w-full rounded-full border border-line bg-background pl-11 pr-4 text-sm text-ink outline-none transition placeholder:text-muted/60 focus:border-terracotta rtl:pl-4 rtl:pr-11"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={newsletterBusy}
                      className={cn(
                        "flex h-13 items-center justify-center gap-2 rounded-full bg-terracotta px-7 text-sm font-bold text-white transition hover:bg-terracottaDark hover:shadow-soft active:scale-95",
                        newsletterBusy && "cursor-wait opacity-70",
                      )}
                    >
                      {newsletterBusy
                        ? t("Envoi…", "Sending…", "جارٍ التسجيل…")
                        : t("S'inscrire", "Subscribe", "اشترك")}
                      <ArrowRight className="h-4 w-4 rtl-flip" />
                    </button>
                  </div>
                  {newsletterError ? (
                    <p className="mt-3 text-xs leading-relaxed text-red-700">
                      {newsletterError}
                    </p>
                  ) : null}
                  <p className="mt-3 text-[0.66rem] leading-relaxed text-muted">
                    {t(
                      "En vous inscrivant, vous acceptez de recevoir nos lettres d'artisanat. Désabonnement à tout instant.",
                      "By subscribing you agree to receive our craft stories. Unsubscribe at any time.",
                      "بالتسجيل توافق على تلقي جديد الحرفة والقطع الفريدة. يمكنك إلغاء الاشتراك في أي وقت.",
                    )}
                  </p>
                </>
              )}
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}

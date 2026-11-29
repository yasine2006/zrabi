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
  MessageCircle,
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
import { blogExcerpt, blogTitle, type BlogPost } from "@/lib/blog";
import { cn } from "@/lib/utils";
import { getSupportWhatsAppLink } from "@/lib/whatsapp";

interface HomeViewProps {
  rugs: SerializedRug[];
  /** Published articles authored from the admin "Journal" tab. */
  journalPosts: BlogPost[];
}

/** Authentic hero background: Moroccan Riad & Carpet Heritage */
const HERO_IMAGE = "/images/hero/hero-moroccan-riad.jpg";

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

/** Collections are now organised by Atlas region, not by rug type. */
function macroRegion(region: string): string {
  const value = region.toLowerCase();
  if (value.includes("moyen atlas") || value.includes("middle atlas")) {
    return "Moyen Atlas";
  }
  if (value.includes("haut atlas") || value.includes("high atlas")) {
    return "Haut Atlas";
  }
  if (value.includes("haouz")) return "Haouz";
  if (value.includes("ourika") || value.includes("tahannaout")) return "Ourika";
  if (value.includes("taznakht")) return "Taznakht";
  return region;
}

const REGION_IMAGE: Record<string, string> = {
  "Moyen Atlas": "/images/collections/beni-ourain.jpg",
  "Haut Atlas": "/images/collections/azilal.jpg",
  Haouz: "/images/collections/boucherouite.jpg",
  Ourika: "/images/collections/kilim.jpg",
  Taznakht: "/images/collections/hanbel.jpg",
};

const REGION_META_KEY: Record<string, string> = {
  "Moyen Atlas": "BENI_OURAIN",
  "Haut Atlas": "AZILAL",
  Haouz: "BOUCHEROUITE",
  Ourika: "KILIM",
  Taznakht: "HANBEL",
};

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

export function HomeView({ rugs, journalPosts }: HomeViewProps) {
  const { t, locale } = useStore();
  const reduceMotion = useReducedMotion();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [newsletterBusy, setNewsletterBusy] = useState(false);
  const [newsletterError, setNewsletterError] = useState<string | null>(null);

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

  // Only articles created from the admin "Journal" tab are shown.
  const journalCards = journalPosts.slice(0, 3).map((post) => ({
    href: `/blog/${post.slug}`,
    title: blogTitle(post, locale),
    detail: blogExcerpt(post, locale),
  }));

  const collectionRegions = useMemo(() => {
    const counts = new Map<string, number>();
    rugs.forEach((rug) => {
      const region = macroRegion(rug.originRegion);
      counts.set(region, (counts.get(region) ?? 0) + 1);
    });
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([region, count]) => {
        const foundRug = rugs.find(
          (item) => macroRegion(item.originRegion) === region,
        );
        return {
          region,
          count,
          image:
            foundRug?.photos[0] ??
            REGION_IMAGE[region] ??
            "/images/hero/hero-souk.jpg",
          meta: COLLECTION_DATA[REGION_META_KEY[region] ?? ""],
        };
      });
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
              {t("Les Régions de l'Atlas", "Atlas Regions", "مناطق الأطلس")}
            </span>
            <h2 className="mt-4 max-w-xl font-serif text-4xl font-semibold tracking-[-0.03em] sm:text-[3.4rem] sm:leading-[1.02]">
              {t(
                "Une collection, plusieurs régions de laine.",
                "One collection, many wool regions.",
                "مجموعة واحدة، مناطق متعددة من الصوف.",
              )}
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-muted">
            {t(
              "Chaque région possède son vocabulaire de symboles, sa texture de laine et ses nuances végétales. Explorez chaque pièce dans son authenticité.",
              "Each region bears its unique vocabulary of symbols, wool weight and botanical hues. Explore every piece in its untouched purity.",
              "كل منطقة تملك مفردات خاصة من الرموز والوبرة وتدرجات الأصباغ. اكتشف كل قطعة بأصالته الكاملة.",
            )}
          </p>
        </div>

        {/* Bento grid layout */}
        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {collectionRegions.map(({ region, count, image, meta }, index) => {
            return (
              <motion.div
                key={region}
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
                  href={`/shop?region=${encodeURIComponent(region)}`}
                  className="relative block h-full w-full"
                >
                  <Image
                    src={image}
                    alt={region}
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
                      {region}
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
            {journalCards.length === 0 ? (
              <p className="col-span-full rounded-2xl border border-dashed border-line bg-surface/40 px-6 py-10 text-center text-sm text-muted">
                {t(
                  "Les articles publiés depuis l’administration apparaîtront ici.",
                  "Articles published from the admin will appear here.",
                  "ستظهر المقالات المنشورة من لوحة التحكم هنا.",
                )}
              </p>
            ) : null}
            {journalCards.map((article, index) => (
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
        <div className="relative overflow-hidden rounded-[2.5rem] border border-line bg-gradient-to-br from-background via-surface/60 to-background px-6 py-14 shadow-soft sm:px-10 lg:px-16 lg:py-20">
          <div className="pointer-events-none absolute inset-0 bg-zellige opacity-20" />
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-gold/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-terracotta/10 blur-3xl" />

          <div className="relative z-10 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-terracotta/30 bg-terracotta/10 px-3.5 py-1 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-terracotta">
                <Building2 className="h-3.5 w-3.5" />
                {t(
                  "Service B2B · Vente en Gros & Projets",
                  "B2B Service · Wholesale & Hospitality",
                  "قسم المشاريع والبيع بالجملة (B2B)",
                )}
              </span>

              <h2 className="mt-5 font-serif text-3xl font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl lg:text-[3.2rem]">
                {t(
                  "Vous aménagez un riad, un hôtel ou une boutique ?",
                  "Furnishing a luxury riad, hotel or boutique?",
                  "هل تؤثث فندقاً، رياضاً، أو مشروع ديكور راقٍ؟",
                )}
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-[1.8] text-muted sm:text-base">
                {t(
                  "Architectes d'intérieur, hôteliers et décorateurs : la Coopérative Tanakra Atlas tisse vos collections sur mesure avec tarifs dégressifs d'atelier, échantillons de laine et expédition sécurisée dans le monde entier.",
                  "Interior architects, hospitality directors and international curators: Cooperative Tanakra Atlas crafts bespoke collections directly from the loom with volume atelier rates and global freight.",
                  "مهندسو ديكور، فنادق ورياضات: توفر تعاونية تنكرا أطلس خدمة الشراء بالجملة وتجهيز المشاريع الفاخرة بأسعار ورشة تفضيلية، مع نماذج صوف حية وشحن جوي مؤمن لكل بلدان العالم.",
                )}
              </p>

              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                {[
                  {
                    icon: Layers,
                    title: t(
                      "Tarifs d'Atelier",
                      "Direct Atelier Rates",
                      "أسعار الورشة التفضيلية",
                    ),
                    detail: t(
                      "Prix dégressifs pour volumes et projets.",
                      "Volume discounts for hotels and villas.",
                      "أثمنة تنازلية للمشاريع الكبرى.",
                    ),
                  },
                  {
                    icon: Sparkles,
                    title: t(
                      "Sur Mesure & Plans",
                      "Custom Blueprints",
                      "مقاسات ونقوش مخصصة",
                    ),
                    detail: t(
                      "Tissage selon vos plans et votre nuancier.",
                      "Woven to match your exact color palettes.",
                      "نسيج دقيق حسب مخططاتك وتدرجاتك.",
                    ),
                  },
                  {
                    icon: BadgeCheck,
                    title: t(
                      "Export & Certificats",
                      "Export & Provenance",
                      "تصدير وشهادات معتمدة",
                    ),
                    detail: t(
                      "Certificats nominatifs et fret DHL/Aramex.",
                      "Nominal certificates and insured freight.",
                      "شهادات أصالة وشحن دولي سريع ومؤمن.",
                    ),
                  },
                ].map(({ icon: Icon, title, detail }) => (
                  <div
                    key={title}
                    className="rounded-2xl border border-line/70 bg-background/80 p-4 shadow-sm transition duration-300 hover:border-gold/50 hover:bg-background hover:shadow-card"
                  >
                    <span className="mb-3 grid h-9 w-9 place-items-center rounded-full border border-terracotta/20 bg-surface text-terracotta shadow-inner">
                      <Icon className="h-4 w-4" />
                    </span>
                    <p className="text-sm font-bold text-ink">{title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">
                      {detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative rounded-3xl border border-line bg-background/85 p-6 shadow-soft backdrop-blur sm:p-8 lg:justify-self-end">
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-terracotta text-white shadow-lg">
                  <MessageCircle className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-[0.68rem] font-bold uppercase tracking-wider text-terracotta">
                    {t("Desk WhatsApp Dédié", "Dedicated WhatsApp Desk", "تواصل مباشر مع الإدارة")}
                  </p>
                  <p className="font-serif text-lg font-semibold text-ink">
                    {t("Service Pro & Commandes", "Pro Concierge & Orders", "خدمة المشاريع والطلبيات")}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-muted">
                {t(
                  "Échangez directement avec notre direction d'atelier pour recevoir le catalogue professionnel, un devis sous 24h et des échantillons de laine.",
                  "Chat directly with our atelier team to receive the trade catalogue, a quote within 24 hours, and authentic wool swatches.",
                  "تواصل فوراً مع إدارة الورشة للحصول على الكتالوج المخصص للمشاريع، دراسة مقاساتك وتقديم عرض أسعار تفصيلي خلال 24 ساعة.",
                )}
              </p>

              <p className="mt-4 flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-terracotta">
                <Clock className="h-3.5 w-3.5" />
                {t(
                  "Devis sous 24h · Échantillons de laine",
                  "Quote within 24h · Wool swatches",
                  "عرض سعر خلال 24 ساعة · نماذج صوف",
                )}
              </p>

              <a
                href={b2bWhatsAppLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 flex w-full items-center justify-center gap-2.5 rounded-full bg-terracotta px-6 py-4 text-sm font-bold text-white shadow-lift transition hover:bg-terracottaDark active:scale-95"
              >
                <MessageCircle className="h-4 w-4 rtl-flip" />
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

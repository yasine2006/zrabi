"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import {
  AlignJustify,
  ArrowRight,
  Brush,
  Cable,
  Clock3,
  CookingPot,
  Droplets,
  Frame,
  Grid3x3,
  Leaf,
  PenTool,
  Pin,
  Ruler,
  Scissors,
  ShoppingBasket,
  Slice,
  Sparkles,
  Sun,
  Utensils,
  Wind,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useStore } from "@/context/StoreContext";
import { cn } from "@/lib/utils";

type Localized = { fr: string; en: string; ar: string };

type Step = {
  icon: LucideIcon;
  title: Localized;
  brief: Localized;
  body: Localized;
  tip: Localized;
  duration: Localized;
  photo: string;
  photo2?: string;
  aspect: "portrait" | "landscape";
  alt: Localized;
  alt2?: Localized;
};

type Tool = {
  icon: LucideIcon;
  stage: number;
  name: Localized;
  use: Localized;
};

const STEPS: Step[] = [
  {
    icon: Droplets,
    title: {
      fr: "Le lavage de la laine",
      en: "Washing the wool",
      ar: "غسل الصوف",
    },
    brief: {
      fr: "Tout commence par une laine propre.",
      en: "It all starts with clean wool.",
      ar: "كل شيء يبدأ بصوف نظيف.",
    },
    body: {
      fr: "La laine arrive du troupeau chargée de poussière et de suint. On la plonge dans l’eau claire avec un savon doux, on la rince plusieurs fois, puis on la laisse sécher à l’air libre. Une fois sèche, elle est démêlée puis filée à la main : c’est la préparation. Une laine propre et bien filée, c’est la base de tout.",
      en: "The wool arrives from the flock full of dust and lanolin. We dip it in clear water with a mild soap, rinse it several times, then leave it to dry in the open air. Once dry, it is loosened and spun by hand: this is the preparation. Clean, well-spun wool is the base of everything.",
      ar: "يصل الصوف من القطيع محمّلاً بالغبار والدهن. نغمره في الماء الصافي مع صابون لطيف، نشطفه عدة مرات، ثم نتركه يجف في الهواء الطلق. بعد الجفاف، يُفكّ ويُغزل باليد: هذا هو التحضير. الصوف النظيف والمغزول جيداً هو أساس كل شيء.",
    },
    tip: {
      fr: "On évite l’eau trop chaude : elle rend la laine cassante.",
      en: "We avoid water that is too hot: it makes the wool brittle.",
      ar: "نتجنب الماء الساخن جداً: فهو يجعل الصوف هشاً.",
    },
    duration: { fr: "1 à 2 jours", en: "1–2 days", ar: "يوم إلى يومين" },
    photo: "/images/savoir-faire/steps/01-lavage.jpg",
    photo2: "/images/savoir-faire/steps/01-preparation.jpg",
    aspect: "landscape",
    alt: {
      fr: "Le lavage de la laine brute à l’eau claire",
      en: "Washing raw wool in clear water",
      ar: "غسل الصوف الخام بالماء الصافي",
    },
    alt2: {
      fr: "La préparation de la laine : le filage à la main",
      en: "Preparing the wool: spinning by hand",
      ar: "تحضير الصوف: الغزل باليد",
    },
  },
  {
    icon: Leaf,
    title: {
      fr: "La teinture",
      en: "Dyeing",
      ar: "الصباغة",
    },
    brief: {
      fr: "Les couleurs viennent des plantes, des écorces et des pigments.",
      en: "Colours come from plants, bark and natural pigments.",
      ar: "تأتي الألوان من النباتات والقشور والأصباغ الطبيعية.",
    },
    body: {
      fr: "On prépare les bains de couleur dans un chaudron, on y plonge les écheveaux, puis on les rince et on les suspend pour les faire sécher. Chaque bain donne une nuance unique, jamais tout à fait la même.",
      en: "We prepare the dye baths in a cauldron, dip the skeins, then rinse them and hang them to dry. Each bath gives a unique shade, never exactly the same.",
      ar: "نُحضّر حمّامات الصباغة في قدر، نغمس الخيوط، ثم نشطفها ونعلّقها لتجف. كل حمّام يعطي درجة فريدة، لا تتكرر تماماً.",
    },
    tip: {
      fr: "Deux écheveaux ne sortent jamais exactement de la même couleur.",
      en: "Two skeins never come out exactly the same colour.",
      ar: "لا تخرج خصلتان بنفس اللون تماماً.",
    },
    duration: { fr: "3 à 5 jours", en: "3–5 days", ar: "3 إلى 5 أيام" },
    photo: "/images/savoir-faire/steps/02-teinture.jpg",
    aspect: "landscape",
    alt: {
      fr: "La teinture de la laine",
      en: "Dyeing the wool",
      ar: "صباغة الصوف",
    },
  },
  {
    icon: Frame,
    title: {
      fr: "Le tissage selon le dessin du client",
      en: "Weaving to the client’s design",
      ar: "النسج حسب رسم العميل",
    },
    brief: {
      fr: "On tisse la zarbia en suivant le motif demandé.",
      en: "We weave the rug following the requested pattern.",
      ar: "ننسج الزربية وفق النقش المطلوب.",
    },
    body: {
      fr: "Le client choisit la forme, les dimensions et le dessin. L’artisane monte les fils de chaîne sur le métier, puis noue et tisse rang après rang jusqu’à ce que le motif apparaisse. C’est l’étape la plus longue.",
      en: "The client chooses the shape, the size and the design. The artisan sets the warp threads on the loom, then knots and weaves row after row until the pattern appears. This is the longest stage.",
      ar: "يختار العميل الشكل والمقاس والرسم. تمدّ الحرفية خيوط السدى على النول، ثم تعقد وتنسج صفاً بعد صف حتى يظهر النقش. هذه أطول مرحلة.",
    },
    tip: {
      fr: "Un grand tapis peut demander plus de 100 000 nœuds.",
      en: "A large rug can require more than 100,000 knots.",
      ar: "قد تتطلب زربية كبيرة أكثر من 100,000 عقدة.",
    },
    duration: { fr: "3 à 8 semaines", en: "3–8 weeks", ar: "3 إلى 8 أسابيع" },
    photo: "/images/savoir-faire/steps/03-tissage.jpg",
    aspect: "landscape",
    alt: {
      fr: "L’artisane tisse la zarbia sur le métier",
      en: "The artisan weaving the rug on the loom",
      ar: "الحرفية تنسج الزربية على النول",
    },
  },
  {
    icon: Scissors,
    title: {
      fr: "La finition : coupe et nouage",
      en: "Finishing: trimming and tying",
      ar: "الإنهاء: القص والعقد",
    },
    brief: {
      fr: "On coupe les fils qui dépassent et on noue les franges.",
      en: "We trim the loose threads and tie the fringes.",
      ar: "نقصّ الخيوط الزائدة ونعقد الأهداب.",
    },
    body: {
      fr: "Les artisanes vérifient la pièce, coupent les fils excédentaires, égalisent la surface et nouent les franges à la main. Chaque détail est repris avec soin, nœud par nœud.",
      en: "The artisans check the piece, cut the excess threads, level the surface and tie the fringes by hand. Every detail is refined with care, knot by knot.",
      ar: "تتحقق الحرفيات من القطعة، يقصصن الخيوط الزائدة، يسوّين السطح ويعقدن الأهداب باليد. كل تفصيل يُعاد بعناية، عقدة بعد عقدة.",
    },
    tip: {
      fr: "C’est la finition qui donne au tapis son aspect net et sa solidité.",
      en: "Finishing gives the rug its clean look and its strength.",
      ar: "الإنهاء هو ما يمنح الزربية مظهرها النظيف ومتانتها.",
    },
    duration: { fr: "2 à 4 jours", en: "2–4 days", ar: "يومان إلى أربعة" },
    photo: "/images/savoir-faire/steps/04-finition.jpg",
    aspect: "landscape",
    alt: {
      fr: "La coupe des fils excédentaires et le nouage des franges",
      en: "Trimming excess threads and tying the fringes",
      ar: "قص الخيوط الزائدة وعقد الأهداب",
    },
  },
  {
    icon: Sun,
    title: {
      fr: "Le lavage et le séchage final",
      en: "Final washing and drying",
      ar: "الغسل والتجفيف النهائي",
    },
    brief: {
      fr: "On lave la pièce finie et on la sèche à plat.",
      en: "We wash the finished piece and dry it flat.",
      ar: "نغسل القطعة المنتهية ونجففها مسطحة.",
    },
    body: {
      fr: "Les hommes de l’atelier lavent la zarbia à grande eau, la rincent soigneusement, puis la font sécher à plat au soleil. Une fois sèche, elle est mesurée, photographiée et prête pour la vente.",
      en: "The men of the atelier wash the rug with plenty of water, rinse it carefully, then leave it to dry flat in the sun. Once dry, it is measured, photographed and ready for sale.",
      ar: "يغسل رجال الورشة الزربية بماء غزير، يشطفونها بعناية، ثم يتركونها تجف مسطحة تحت الشمس. بعد الجفاف، تُقاس وتُصوّر وتصبح جاهزة للبيع.",
    },
    tip: {
      fr: "Le séchage à plat évite que le tapis ne se déforme.",
      en: "Drying flat keeps the rug from losing its shape.",
      ar: "التجفيف المسطح يمنع الزربية من فقدان شكلها.",
    },
    duration: { fr: "2 à 3 jours", en: "2–3 days", ar: "يومان إلى ثلاثة" },
    photo: "/images/savoir-faire/steps/05-lavage-final.jpg",
    aspect: "portrait",
    alt: {
      fr: "Le lavage de la zarbia finie à grande eau",
      en: "Washing the finished rug with plenty of water",
      ar: "غسل الزربية المنتهية بماء غزير",
    },
  },
];

const STEP_SHORT: Record<number, Localized> = {
  1: { fr: "Lavage", en: "Washing", ar: "الغسل" },
  2: { fr: "Teinture", en: "Dyeing", ar: "الصباغة" },
  3: { fr: "Tissage", en: "Weaving", ar: "النسج" },
  4: { fr: "Finition", en: "Finishing", ar: "الإنهاء" },
  5: { fr: "Séchage", en: "Drying", ar: "التجفيف" },
};

const TOOLS: Tool[] = [
  {
    icon: Droplets,
    stage: 1,
    name: { fr: "Bassine d’eau", en: "Water basin", ar: "حوض الماء" },
    use: {
      fr: "Pour laver la laine brute à grande eau.",
      en: "To wash the raw wool with plenty of water.",
      ar: "لغسل الصوف الخام بماء غزير.",
    },
  },
  {
    icon: Sparkles,
    stage: 1,
    name: { fr: "Savon doux", en: "Mild soap", ar: "صابون لطيف" },
    use: {
      fr: "Enlève la poussière et le suint sans abîmer la fibre.",
      en: "Removes dust and lanolin without damaging the fibre.",
      ar: "يزيل الغبار والدهن دون إتلاف الألياف.",
    },
  },
  {
    icon: ShoppingBasket,
    stage: 1,
    name: { fr: "Paniers en osier", en: "Wicker baskets", ar: "سلال القش" },
    use: {
      fr: "Pour transporter et égoutter la laine.",
      en: "To carry and drain the wool.",
      ar: "لنقل الصوف وتصفيته.",
    },
  },
  {
    icon: Wind,
    stage: 1,
    name: { fr: "Claie de séchage", en: "Drying rack", ar: "حصيرة التجفيف" },
    use: {
      fr: "Pour faire sécher la laine à l’air libre.",
      en: "To dry the wool in the open air.",
      ar: "لتجفيف الصوف في الهواء الطلق.",
    },
  },
  {
    icon: CookingPot,
    stage: 2,
    name: { fr: "Chaudron", en: "Cauldron", ar: "قدر" },
    use: {
      fr: "Pour préparer le bain de couleur.",
      en: "To prepare the dye bath.",
      ar: "لتحضير حمّام الصباغة.",
    },
  },
  {
    icon: Leaf,
    stage: 2,
    name: { fr: "Plantes & écorces", en: "Plants & bark", ar: "نباتات وقشور" },
    use: {
      fr: "Pour obtenir des teintes naturelles.",
      en: "To obtain natural shades.",
      ar: "للحصول على درجات طبيعية.",
    },
  },
  {
    icon: Utensils,
    stage: 2,
    name: { fr: "Écumoire", en: "Skimmer", ar: "مغرفة" },
    use: {
      fr: "Pour remuer et retourner les écheveaux.",
      en: "To stir and turn the skeins.",
      ar: "لتحريك الخيوط وتقليبها.",
    },
  },
  {
    icon: Cable,
    stage: 2,
    name: { fr: "Fil à sécher", en: "Drying line", ar: "حبل التجفيف" },
    use: {
      fr: "Pour suspendre les écheveaux teints.",
      en: "To hang the dyed skeins.",
      ar: "لتعليق الخيوط المصبوغة.",
    },
  },
  {
    icon: Frame,
    stage: 3,
    name: { fr: "Métier en bois", en: "Wooden loom", ar: "نول خشبي" },
    use: {
      fr: "Pour tendre et soutenir les fils de chaîne.",
      en: "To stretch and hold the warp threads.",
      ar: "لشد خيوط السدى ودعمها.",
    },
  },
  {
    icon: AlignJustify,
    stage: 3,
    name: { fr: "Fils de chaîne", en: "Warp threads", ar: "خيوط السدى" },
    use: {
      fr: "La base verticale qui donne la largeur du tapis.",
      en: "The vertical base that gives the rug its width.",
      ar: "القاعدة العمودية التي تمنح الزربية عرضها.",
    },
  },
  {
    icon: PenTool,
    stage: 3,
    name: { fr: "Crochet", en: "Hook", ar: "صنارة" },
    use: {
      fr: "Pour passer le fil de trame entre les fils de chaîne.",
      en: "To pass the weft thread between the warp threads.",
      ar: "لمرور خيط اللحمة بين خيوط السدى.",
    },
  },
  {
    icon: Slice,
    stage: 3,
    name: { fr: "Couteau à nouer", en: "Knotting knife", ar: "سكين العقد" },
    use: {
      fr: "Pour nouer et couper le fil au bon endroit.",
      en: "To knot and cut the thread in the right place.",
      ar: "لعقد الخيط وقصه في المكان المناسب.",
    },
  },
  {
    icon: Grid3x3,
    stage: 3,
    name: { fr: "Peigne à tasser", en: "Beater comb", ar: "مشط الدق" },
    use: {
      fr: "Pour serrer les rangs et densifier le tapis.",
      en: "To pack the rows and make the rug denser.",
      ar: "لضغط الصفوف وجعل الزربية أكثر كثافة.",
    },
  },
  {
    icon: Scissors,
    stage: 3,
    name: { fr: "Ciseaux de tissage", en: "Weaving scissors", ar: "مقص النسج" },
    use: {
      fr: "Pour couper les fils au fur et à mesure.",
      en: "To cut the threads as the work goes on.",
      ar: "لقص الخيوط أثناء العمل.",
    },
  },
  {
    icon: Scissors,
    stage: 4,
    name: { fr: "Ciseaux de finition", en: "Finishing scissors", ar: "مقص الإنهاء" },
    use: {
      fr: "Pour couper les fils qui dépassent.",
      en: "To trim the threads that stick out.",
      ar: "لقص الخيوط البارزة.",
    },
  },
  {
    icon: Pin,
    stage: 4,
    name: { fr: "Aiguille", en: "Needle", ar: "إبرة" },
    use: {
      fr: "Pour rentrer les fils et nouer les franges.",
      en: "To tuck in the threads and tie the fringes.",
      ar: "لإدخال الخيوط وعقد الأهداب.",
    },
  },
  {
    icon: Grid3x3,
    stage: 4,
    name: { fr: "Peigne", en: "Comb", ar: "مشط" },
    use: {
      fr: "Pour égaliser la surface du tapis.",
      en: "To level the surface of the rug.",
      ar: "لتسوية سطح الزربية.",
    },
  },
  {
    icon: Ruler,
    stage: 4,
    name: { fr: "Mètre", en: "Measuring tape", ar: "شريط القياس" },
    use: {
      fr: "Pour vérifier les dimensions finales.",
      en: "To check the final dimensions.",
      ar: "للتحقق من المقاسات النهائية.",
    },
  },
  {
    icon: Droplets,
    stage: 5,
    name: { fr: "Eau claire", en: "Clear water", ar: "ماء صافٍ" },
    use: {
      fr: "Pour rincer la pièce finie.",
      en: "To rinse the finished piece.",
      ar: "لشطف القطعة المنتهية.",
    },
  },
  {
    icon: Brush,
    stage: 5,
    name: { fr: "Brosse douce", en: "Soft brush", ar: "فرشاة ناعمة" },
    use: {
      fr: "Pour frotter délicatement la surface.",
      en: "To gently scrub the surface.",
      ar: "لفرك السطح بلطف.",
    },
  },
  {
    icon: Sun,
    stage: 5,
    name: { fr: "Aire de séchage", en: "Drying area", ar: "مكان التجفيف" },
    use: {
      fr: "Pour sécher le tapis à plat au soleil.",
      en: "To dry the rug flat in the sun.",
      ar: "لتجفيف الزربية مسطحة تحت الشمس.",
    },
  },
];

const TLDR: Localized[] = [
  {
    fr: "On lave la laine brute à l’eau claire, puis on la fait sécher.",
    en: "We wash the raw wool in clear water, then leave it to dry.",
    ar: "نغسل الصوف الخام بالماء الصافي، ثم نتركه يجف.",
  },
  {
    fr: "On la teint avec des couleurs naturelles, écheveau par écheveau.",
    en: "We dye it with natural colours, skein by skein.",
    ar: "نصبغه بألوان طبيعية، خصلة بعد خصلة.",
  },
  {
    fr: "On tisse la zarbia sur le métier, en suivant le dessin demandé par le client.",
    en: "We weave the rug on the loom, following the design requested by the client.",
    ar: "ننسج الزربية على النول، وفق الرسم الذي طلبه العميل.",
  },
  {
    fr: "On coupe et on noue les fils, puis on lave et on sèche la pièce : elle est prête.",
    en: "We trim and tie the threads, then wash and dry the piece: it is ready.",
    ar: "نقصّ الخيوط ونعقدها، ثم نغسل القطعة ونجففها: تصبح جاهزة.",
  },
];

function pick(locale: string, value: Localized) {
  if (locale === "ar") return value.ar;
  if (locale === "en") return value.en;
  return value.fr;
}

function stepNumber(index: number) {
  return String(index + 1).padStart(2, "0");
}

export function SavoirFaireView() {
  const { locale, t } = useStore();
  const [active, setActive] = useState<{ src: string; alt: string } | null>(null);

  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [active]);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative flex min-h-[92vh] items-center overflow-hidden border-b border-line/70 bg-ink text-white lg:h-[640px] lg:min-h-0">
        <Image
          src="/images/savoir-faire/hero.jpg"
          alt={t(
            "Artisane en train de tisser un tapis sur un métier en bois",
            "Artisan weaving a rug on a wooden loom",
            "حرفية تنسج زربية على نول خشبي",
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
            <span className="text-gold">{t("Savoir-faire", "The craft", "الصنعة")}</span>
          </nav>

          <div className="mt-8 max-w-3xl">
            <h1 className="mx-auto max-w-3xl text-balance font-serif text-[2.9rem] font-semibold leading-[1.02] tracking-[-0.035em] text-white sm:text-[4.2rem]">
              {t("Comment naît une zarbia.", "How a rug is born.", "كيف تولد الزربية.")}
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-pretty text-sm leading-[1.8] text-white/80 sm:text-base">
              {t(
                "Cinq étapes, des outils simples, et beaucoup de patience. Voici comment nos tapis prennent vie, photo par photo.",
                "Five stages, simple tools, and a great deal of patience. Here is how our rugs come to life, photo by photo.",
                "خمس مراحل، أدوات بسيطة، وكثير من الصبر. هكذا تولد زرابينا، صورة بعد صورة.",
              )}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link
                href="#etapes"
                className="inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3 text-sm font-semibold text-ink shadow-luxury transition hover:bg-gold/90"
              >
                {t("Voir les étapes", "See the stages", "شاهد المراحل")}
                <ArrowRight className="h-4 w-4 rtl-flip" />
              </Link>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-7 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
              >
                {t("Découvrir les pièces", "Discover the pieces", "اكتشف القطع")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* The essentials in 30 seconds */}
      <section className="border-b border-line/70 bg-background">
        <div className="container-page grid gap-8 py-12 sm:py-16 lg:grid-cols-[1fr_0.85fr] lg:items-center lg:gap-14">
          <div>
            <p className="eyebrow-line">{t("L’essentiel", "The essentials", "الخلاصة")}</p>
            <h2 className="mt-2 text-balance font-serif text-3xl font-semibold leading-[1.05] sm:text-4xl">
              {t("En 30 secondes.", "In 30 seconds.", "في 30 ثانية.")}
            </h2>
            <p className="mt-3 max-w-md text-[0.9rem] leading-[1.8] text-muted">
              {t(
                "Pas de jargon. Voici le chemin complet, en quatre phrases.",
                "No jargon. Here is the whole path, in four sentences.",
                "بلا تعقيد. هذا هو المسار كاملاً في أربع جمل.",
              )}
            </p>
            <ol className="mt-6 space-y-3">
              {TLDR.map((item, index) => (
                <li
                  key={item.en}
                  className="flex items-start gap-4 rounded-2xl border border-line/80 bg-surface/40 p-4"
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-background font-mono text-[0.68rem] font-semibold text-terracotta">
                    0{index + 1}
                  </span>
                  <p className="text-[0.86rem] leading-[1.7] text-ink/80">
                    {pick(locale, item)}
                  </p>
                </li>
              ))}
            </ol>
          </div>

          <figure className="relative overflow-hidden rounded-[1.8rem] border border-line/70 shadow-soft">
            <div className="relative aspect-[4/5] w-full">
              <Image
                src="/images/savoir-faire/atelier.jpg"
                alt={t(
                  "L’atelier et le métier en bois",
                  "The atelier and the wooden loom",
                  "الورشة والنول الخشبي",
                )}
                fill
                sizes="(min-width: 1024px) 36vw, 90vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
            </div>
            <figcaption className="absolute bottom-4 left-4 right-4 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-white/85">
              {t("L’atelier, un jour ordinaire.", "The atelier, an ordinary day.", "الورشة، يوم عادي.")}
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Steps */}
      <section id="etapes" className="container-page scroll-mt-24 py-16 sm:py-24">
        <div className="max-w-2xl">
          <p className="eyebrow-line">{t("Les étapes", "The stages", "المراحل")}</p>
          <h2 className="mt-2 text-balance font-serif text-4xl font-semibold leading-[1.03] sm:text-5xl">
            {t("Les 5 étapes, une par une.", "The 5 stages, one by one.", "المراحل الخمس، واحدة واحدة.")}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {t(
              "Pour chaque étape : ce qu’on fait, combien de temps ça prend, et la photo du geste. Les outils sont détaillés plus bas.",
              "For each stage: what we do, how long it takes, and a photo of the gesture. The tools are explained below.",
              "لكل مرحلة: ماذا نفعل، كم تستغرق، وصورة الحركة. الأدوات مشروحة في الأسفل.",
            )}
          </p>
        </div>

        <ol className="mt-12 space-y-14 lg:mt-16 lg:space-y-24">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            const reversed = index % 2 === 1;
            const alt = pick(locale, step.alt);
            const alt2 = step.alt2 ? pick(locale, step.alt2) : "";
            return (
              <li
                key={step.title.en}
                id={`etape-${index + 1}`}
                className="grid scroll-mt-28 items-center gap-8 lg:grid-cols-2 lg:gap-16"
              >
                <div className={cn("relative mb-6 lg:mb-0", reversed && "lg:order-2")}>
                  <button
                    type="button"
                    onClick={() => setActive({ src: step.photo, alt })}
                    className="group relative block w-full overflow-hidden rounded-[1.8rem] border border-line/70 bg-surface text-left shadow-soft transition hover:shadow-card"
                    aria-label={`${t("Étape", "Stage", "المرحلة")} ${stepNumber(index)} ${alt} · ${t("Agrandir l’image", "Enlarge the image", "تكبير الصورة")}`}
                  >
                    <div
                      className={cn(
                        "relative w-full",
                        step.aspect === "landscape" ? "aspect-[4/3]" : "aspect-[4/5]",
                      )}
                    >
                      <Image
                        src={step.photo}
                        alt={alt}
                        fill
                        sizes="(min-width: 1024px) 46vw, 100vw"
                        className="object-cover transition duration-700 group-hover:scale-[1.04]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink/65 via-ink/5 to-transparent" />
                      <span className="absolute left-4 top-4 rounded-full border border-white/30 bg-black/35 px-3 py-1 text-[0.58rem] font-semibold tracking-[0.16em] text-white/90 backdrop-blur">
                        {t("Étape", "Stage", "المرحلة")} {stepNumber(index)}
                      </span>
                      <span
                        className={cn(
                          "absolute bottom-4 left-4 text-[0.62rem] font-semibold tracking-[0.18em] text-white/85",
                          step.photo2 ? "right-40" : "right-4",
                        )}
                      >
                        {alt}
                      </span>
                    </div>
                  </button>

                  {step.photo2 ? (
                    <button
                      type="button"
                      onClick={() => setActive({ src: step.photo2!, alt: alt2 })}
                      className="absolute -bottom-7 right-4 z-10 w-32 overflow-hidden rounded-2xl border-4 border-background bg-surface shadow-card transition hover:scale-[1.02] sm:w-40"
                      aria-label={`${t("Préparation · filage", "Preparation · spinning", "التحضير · الغزل")} — ${alt2} · ${t("Agrandir l’image", "Enlarge the image", "تكبير الصورة")}`}
                    >
                      <div className="relative aspect-[4/3]">
                        <Image
                          src={step.photo2}
                          alt={alt2}
                          fill
                          sizes="160px"
                          className="object-cover"
                        />
                      </div>
                      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-2 py-1.5 text-[0.5rem] font-semibold tracking-[0.14em] text-white/90">
                        {t("Préparation · filage", "Preparation · spinning", "التحضير · الغزل")}
                      </span>
                    </button>
                  ) : null}
                </div>

                <div className={cn(reversed && "lg:order-1")}>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[0.68rem] font-semibold tracking-[0.18em] text-terracotta">
                      {t("ÉTAPE", "STAGE", "المرحلة")} {stepNumber(index)}
                    </span>
                    <span className="h-px flex-1 bg-line" />
                    <span className="inline-flex items-center gap-1.5 text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-muted">
                      <Clock3 className="h-3 w-3" />
                      {pick(locale, step.duration)}
                    </span>
                  </div>

                  <div className="mt-5 flex items-start gap-4">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-surface text-terracotta">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="font-serif text-3xl font-semibold leading-tight sm:text-4xl">
                      {pick(locale, step.title)}
                    </h3>
                  </div>

                  <div className="mt-5 rounded-xl border-l-2 border-gold bg-surface/45 px-4 py-3">
                    <p className="text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-terracotta">
                      {t("En bref", "In short", "باختصار")}
                    </p>
                    <p className="mt-1 font-serif text-xl italic leading-snug text-ink/85">
                      {pick(locale, step.brief)}
                    </p>
                  </div>

                  <p className="mt-4 max-w-xl text-[0.92rem] leading-[1.8] text-ink/75">
                    {pick(locale, step.body)}
                  </p>

                  <p className="mt-4 flex items-start gap-2 text-[0.74rem] leading-relaxed text-muted">
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
                    {pick(locale, step.tip)}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Tools */}
      <section id="outils" className="border-y border-line/70 bg-surface/40">
        <div className="container-page scroll-mt-24 py-16 sm:py-24">
          <div className="grid gap-8 lg:grid-cols-[1fr_0.9fr] lg:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow-line">{t("Les outils", "The tools", "الأدوات")}</p>
              <h2 className="mt-2 text-balance font-serif text-4xl font-semibold leading-[1.03] sm:text-5xl">
                {t(
                  "Les outils de l’atelier, un par un.",
                  "The atelier tools, one by one.",
                  "أدوات الورشة، واحدة واحدة.",
                )}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {t(
                  "Chaque geste a son outil. Voici à quoi sert chacun d’eux, et à quelle étape on l’utilise.",
                  "Every gesture has its tool. Here is what each one is for, and at which stage it is used.",
                  "لكل حركة أداتها. إليك وظيفة كل أداة، وفي أي مرحلة تُستعمل.",
                )}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <figure className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-line/70 shadow-soft">
                <Image
                  src="/images/savoir-faire/tools/outils.jpg"
                  alt={t(
                    "Les outils de tissage sur la table de travail",
                    "Weaving tools on the work table",
                    "أدوات النسج على طاولة العمل",
                  )}
                  fill
                  sizes="(min-width: 1024px) 22vw, 45vw"
                  className="object-cover"
                />
              </figure>
              <figure className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-line/70 shadow-soft">
                <Image
                  src="/images/savoir-faire/tools/outils-2.jpg"
                  alt={t(
                    "Les outils de tissage posés sur une zarbia",
                    "Weaving tools laid out on a rug",
                    "أدوات النسج موضوعة على زربية",
                  )}
                  fill
                  sizes="(min-width: 1024px) 22vw, 45vw"
                  className="object-cover"
                />
              </figure>
            </div>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TOOLS.map((tool) => {
              const Icon = tool.icon;
              const short = STEP_SHORT[tool.stage];
              return (
                <article
                  key={tool.name.en}
                  className="group flex gap-4 rounded-2xl border border-line/80 bg-background p-4 transition hover:border-terracotta/40 hover:shadow-soft"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-surface text-terracotta transition group-hover:bg-terracotta group-hover:text-background">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-serif text-lg font-semibold leading-tight text-ink">
                      {pick(locale, tool.name)}
                    </h3>
                    <p className="mt-0.5 text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-terracotta">
                      {t("Étape", "Stage", "المرحلة")} {String(tool.stage).padStart(2, "0")} ·{" "}
                      {pick(locale, short)}
                    </p>
                    <p className="mt-1.5 text-[0.76rem] leading-relaxed text-muted">
                      {pick(locale, tool.use)}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-page py-16 sm:py-24">
        <div className="relative overflow-hidden rounded-[2.5rem] border border-line bg-gradient-to-br from-surface via-background to-surface shadow-soft">
          <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
            <div className="relative p-8 sm:p-12">
              <div className="pointer-events-none absolute inset-0 bg-zellige opacity-10" />
              <div className="relative">
                <p className="flex items-center gap-2 text-[0.62rem] font-bold uppercase tracking-[0.28em] text-terracotta">
                  <Sparkles className="h-3.5 w-3.5" />
                  {t("Venir à l’atelier", "Visit the atelier", "زيارة الورشة")}
                </p>
                <h2 className="mt-3 max-w-md text-balance font-serif text-3xl font-semibold text-ink sm:text-4xl">
                  {t(
                    "Voir le geste, choisir la pièce.",
                    "See the gesture, choose the piece.",
                    "شاهد الحركة، واختر القطعة.",
                  )}
                </h2>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
                  {t(
                    "Nous recevons à Aït Bouguemez, sur rendez-vous. Un thé, les métiers en cours, et le temps de choisir sans pression.",
                    "We welcome visitors in Aït Bouguemez, by appointment. Tea, work in progress on the looms, and time to choose without pressure.",
                    "نستقبلكم في آيت بوكماز بموعد مسبق. شاي، أنوال قيد العمل، ووقت للاختيار دون ضغط.",
                  )}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-2 rounded-full bg-terracotta px-7 py-3.5 text-sm font-semibold text-background transition hover:bg-terracottaDark hover:shadow-soft"
                  >
                    {t("Voir les tapis", "See the rugs", "شاهد الزرابي")}
                    <ArrowRight className="h-4 w-4 rtl-flip" />
                  </Link>
                  <Link
                    href="/custom-order"
                    className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-background px-7 py-3.5 text-sm font-semibold text-ink transition hover:border-terracotta hover:text-terracotta"
                  >
                    {t("Sur mesure", "Bespoke", "حسب الطلب")}
                  </Link>
                </div>
              </div>
            </div>
            <div className="relative min-h-[260px] lg:min-h-full">
              <Image
                src="/images/savoir-faire/cta.jpg"
                alt={t(
                  "L’intérieur de l’atelier, à Aït Bouguemez",
                  "Inside the atelier in Aït Bouguemez",
                  "داخل الورشة في آيت بوكماز",
                )}
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-surface via-transparent to-transparent lg:from-surface/70" />
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {active ? (
          <motion.div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-ink/92 p-4 backdrop-blur-sm sm:p-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActive(null)}
            role="dialog"
            aria-modal="true"
          >
            <button
              type="button"
              onClick={() => setActive(null)}
              className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full border border-white/25 bg-black/40 text-white transition hover:bg-black/70 sm:right-6 sm:top-6"
              aria-label={t("Fermer", "Close", "إغلاق")}
            >
              <X className="h-5 w-5" />
            </button>
            <motion.div
              className="relative w-full max-w-5xl"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="relative h-[82vh] w-full">
                <Image
                  src={active.src}
                  alt={active.alt}
                  fill
                  priority
                  loading="eager"
                  sizes="100vw"
                  className="object-contain"
                />
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

import type { Metadata } from "next";
import { SavoirFaireView } from "@/components/pages/SavoirFaireView";
import { JsonLd } from "@/components/seo/JsonLd";
import { getServerLocale } from "@/lib/i18n-server";

export const dynamic = "force-dynamic";

const META: Record<string, { title: string; description: string }> = {
  fr: {
    title: "Savoir-faire — les 5 étapes et leurs outils",
    description:
      "Les cinq étapes de fabrication d’un tapis marocain fait main, expliquées simplement : lavage de la laine, teinture, tissage selon le dessin du client, finition, lavage et séchage — avec tous les outils de l’atelier expliqués un par un.",
  },
  en: {
    title: "The craft — the 5 stages and their tools",
    description:
      "The five stages of making a handmade Moroccan rug, explained simply: washing the wool, dyeing, weaving to the client’s design, finishing, washing and drying — with every atelier tool explained one by one.",
  },
  ar: {
    title: "الصنعة — المراحل الخمس وأدواتها",
    description:
      "خمس مراحل لصناعة زربية مغربية يدوية، مشروحة ببساطة: غسل الصوف، الصباغة، النسج حسب رسم العميل، الإنهاء، الغسل والتجفيف — مع شرح كل أداة من أدوات الورشة واحدة واحدة.",
  },
};

const HOW_TO_JSONLD = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "Comment est fabriqué un tapis marocain fait main",
  description:
    "Le parcours complet d’un tapis de l’Atlas, du lavage de la laine brute jusqu’au séchage final de la pièce prête à la vente, avec les outils de chaque étape.",
  totalTime: "P6W",
  step: [
    {
      "@type": "HowToStep",
      position: 1,
      name: "Le lavage de la laine",
      text: "Laver la laine brute à l’eau claire avec un savon doux, la rincer plusieurs fois, puis la laisser sécher à l’air libre. Une fois sèche, la démêler et la filer à la main pour la préparer.",
      tool: [
        { "@type": "HowToTool", name: "Bassine d’eau" },
        { "@type": "HowToTool", name: "Savon doux" },
        { "@type": "HowToTool", name: "Paniers en osier" },
        { "@type": "HowToTool", name: "Claie de séchage" },
      ],
    },
    {
      "@type": "HowToStep",
      position: 2,
      name: "La teinture",
      text: "Préparer les bains de couleur dans un chaudron avec des plantes, des écorces et des pigments, y plonger les écheveaux, puis les rincer et les suspendre pour les sécher.",
      tool: [
        { "@type": "HowToTool", name: "Chaudron" },
        { "@type": "HowToTool", name: "Plantes et écorces" },
        { "@type": "HowToTool", name: "Écumoire" },
        { "@type": "HowToTool", name: "Fil à sécher" },
      ],
    },
    {
      "@type": "HowToStep",
      position: 3,
      name: "Le tissage selon le dessin du client",
      text: "Monter les fils de chaîne sur le métier, puis nouer et tisser rang après rang en suivant la forme, les dimensions et le dessin demandés par le client.",
      tool: [
        { "@type": "HowToTool", name: "Métier en bois" },
        { "@type": "HowToTool", name: "Fils de chaîne" },
        { "@type": "HowToTool", name: "Crochet" },
        { "@type": "HowToTool", name: "Couteau à nouer" },
        { "@type": "HowToTool", name: "Peigne à tasser" },
        { "@type": "HowToTool", name: "Ciseaux de tissage" },
      ],
    },
    {
      "@type": "HowToStep",
      position: 4,
      name: "La finition : coupe et nouage",
      text: "Vérifier la pièce, couper les fils excédentaires, égaliser la surface et nouer les franges à la main, nœud par nœud.",
      tool: [
        { "@type": "HowToTool", name: "Ciseaux de finition" },
        { "@type": "HowToTool", name: "Aiguille" },
        { "@type": "HowToTool", name: "Peigne" },
        { "@type": "HowToTool", name: "Mètre" },
      ],
    },
    {
      "@type": "HowToStep",
      position: 5,
      name: "Le lavage et le séchage final",
      text: "Laver la pièce finie à grande eau, la rincer soigneusement, puis la faire sécher à plat au soleil avant de la mesurer et de la photographier.",
      tool: [
        { "@type": "HowToTool", name: "Eau claire" },
        { "@type": "HowToTool", name: "Brosse douce" },
        { "@type": "HowToTool", name: "Aire de séchage" },
      ],
    },
  ],
};

export function generateMetadata(): Metadata {
  const locale = getServerLocale();
  const meta = META[locale] ?? META.fr;
  return { title: meta.title, description: meta.description };
}

export default function SavoirFairePage() {
  return (
    <>
      <JsonLd data={HOW_TO_JSONLD} />
      <SavoirFaireView />
    </>
  );
}

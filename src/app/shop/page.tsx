import type { Metadata } from "next";
import { ShopView, macroRegion } from "@/components/pages/ShopView";
import { getStorefrontRugs } from "@/lib/storefront";
import { getServerLocale } from "@/lib/i18n-server";

export const dynamic = "force-dynamic";

const SHOP_META: Record<string, { title: string; description: string }> = {
  fr: {
    title: "Boutique — tapis marocains faits main",
    description:
      "Découvrez nos tapis marocains faits main, classés par région de l’Atlas. Chaque pièce est unique, certifiée et expédiée dans le monde entier.",
  },
  en: {
    title: "Shop — handmade Moroccan rugs",
    description:
      "Discover our handmade Moroccan rugs, grouped by Atlas region. Each piece is unique, certified and shipped worldwide.",
  },
  ar: {
    title: "المتجر — زرابي مغربية منسوجة يدوياً",
    description:
      "اكتشف زرابينا المغربية المنسوجة يدوياً، مرتبة حسب منطقة الأطلس. كل قطعة فريدة، معتمدة، وتُشحن إلى جميع أنحاء العالم.",
  },
};

export function generateMetadata(): Metadata {
  const locale = getServerLocale();
  const meta = SHOP_META[locale] ?? SHOP_META.fr;
  return { title: meta.title, description: meta.description };
}

interface ShopPageProps {
  searchParams: { region?: string };
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const rugs = await getStorefrontRugs();

  const requestedRegion = searchParams.region?.trim() || null;
  const initialRegion =
    requestedRegion &&
    rugs.some((rug) => {
      const normalized = requestedRegion.toLowerCase();
      return (
        rug.originRegion.toLowerCase() === normalized ||
        macroRegion(rug.originRegion).toLowerCase() === normalized
      );
    })
      ? requestedRegion
      : null;

  return <ShopView rugs={rugs} initialRegion={initialRegion} />;
}

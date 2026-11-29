/**
 * Bespoke pricing helpers shared by the admin editor, the public catalogue
 * API and the client-side "sur mesure" estimator.
 *
 * An admin can enable `isMadeToOrder` on a rug and define its own rates:
 *  - a unit: MAD per square metre or MAD per square centimetre;
 *  - a free list of colours, each with its own rate.
 * The client picks one of those colours and the quote is computed from the
 * requested dimensions. No tradition/type constant is involved anymore.
 */

export const BESPOKE_PRICE_UNITS = ["M2", "CM2"] as const;

export type BespokePriceUnit = (typeof BESPOKE_PRICE_UNITS)[number];

export interface BespokeColorPrice {
  id: string;
  nameFr: string;
  nameEn: string;
  nameAr?: string;
  priceMad: number;
}

export function isBespokePriceUnit(value: unknown): value is BespokePriceUnit {
  return typeof value === "string" && (BESPOKE_PRICE_UNITS as readonly string[]).includes(value);
}

/** Prisma Json columns come back as `unknown`; keep only well-formed rows. */
export function normalizeBespokeColorPrices(value: unknown): BespokeColorPrice[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((entry, index) => {
    if (!entry || typeof entry !== "object") return [];
    const row = entry as Record<string, unknown>;
    const nameFr = typeof row.nameFr === "string" ? row.nameFr.trim() : "";
    const rawPrice = typeof row.priceMad === "number" ? row.priceMad : Number(row.priceMad);
    if (!nameFr || !Number.isFinite(rawPrice) || rawPrice <= 0) return [];

    return [
      {
        id: typeof row.id === "string" && row.id ? row.id : `color-${index + 1}`,
        nameFr,
        nameEn: typeof row.nameEn === "string" ? row.nameEn.trim() : nameFr,
        nameAr: typeof row.nameAr === "string" ? row.nameAr.trim() : undefined,
        priceMad: Math.round(rawPrice * 100) / 100,
      },
    ];
  });
}

/** Number of billable units for a rug of the given dimensions. */
export function bespokeUnits(
  unit: BespokePriceUnit,
  widthCm: number,
  lengthCm: number,
): number {
  const areaCm2 = widthCm * lengthCm;
  return unit === "CM2" ? areaCm2 : areaCm2 / 10_000;
}

/** Quote in MAD, rounded to the nearest 10 dirhams like the old estimator. */
export function bespokeQuoteMad(
  unit: BespokePriceUnit,
  rateMad: number,
  widthCm: number,
  lengthCm: number,
): number {
  const raw = bespokeUnits(unit, widthCm, lengthCm) * rateMad;
  if (!Number.isFinite(raw) || raw <= 0) return 0;
  return Math.round(raw / 10) * 10;
}

/** Highest rate among the selected colours (the atelier's complexity rule). */
export function bespokeRateForColors(
  colors: BespokeColorPrice[],
  selectedIds: string[],
): { rateMad: number; color: BespokeColorPrice | null } {
  const chosen = colors.filter((color) => selectedIds.includes(color.id));
  if (chosen.length === 0) return { rateMad: 0, color: null };
  const sorted = [...chosen].sort((a, b) => b.priceMad - a.priceMad);
  return { rateMad: sorted[0].priceMad, color: sorted[0] };
}

/** Shared server/client quote used by the sur-mesure page and API. */
export function bespokeQuoteForColors(
  unit: BespokePriceUnit,
  colors: BespokeColorPrice[],
  selectedIds: string[],
  widthCm: number,
  lengthCm: number,
): { budgetMad: number; rateMad: number; color: BespokeColorPrice | null } {
  const { rateMad, color } = bespokeRateForColors(colors, selectedIds);
  return {
    budgetMad: rateMad > 0 ? bespokeQuoteMad(unit, rateMad, widthCm, lengthCm) : 0,
    rateMad,
    color,
  };
}

export function bespokeUnitLabel(
  unit: BespokePriceUnit,
  locale: "fr" | "en" | "ar",
): string {
  if (unit === "CM2") {
    return locale === "ar" ? "/ سم²" : locale === "en" ? "/ cm²" : "/ cm²";
  }
  return locale === "ar" ? "/ م²" : locale === "en" ? "/ m²" : "/ m²";
}

/**
 * Starter grid used when a made-to-order piece has no admin-configured rates
 * yet. The admin editor can replace every row; this only keeps a fresh
 * catalogue usable and makes the per-colour grid visible immediately.
 */
export function defaultBespokeColorPrices(baseRateMad = 1800): BespokeColorPrice[] {
  return [
    {
      id: "ecru",
      nameFr: "Écru",
      nameEn: "Undyed ivory",
      nameAr: "بيضاء طبيعية",
      priceMad: baseRateMad,
    },
    {
      id: "sable",
      nameFr: "Sable",
      nameEn: "Sand",
      nameAr: "رملي",
      priceMad: Math.round(baseRateMad * 1.05),
    },
    {
      id: "argile",
      nameFr: "Argile",
      nameEn: "Clay",
      nameAr: "طيني",
      priceMad: Math.round(baseRateMad * 1.1),
    },
    {
      id: "indigo",
      nameFr: "Indigo",
      nameEn: "Indigo",
      nameAr: "نيلي",
      priceMad: Math.round(baseRateMad * 1.2),
    },
    {
      id: "grenat",
      nameFr: "Grenat",
      nameEn: "Pomegranate",
      nameAr: "أحمر غرناطي",
      priceMad: Math.round(baseRateMad * 1.25),
    },
  ];
}

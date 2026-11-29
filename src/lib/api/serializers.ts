import type { Artisan, Rug } from "@prisma/client";
import {
  isBespokePriceUnit,
  normalizeBespokeColorPrices,
} from "@/lib/bespoke";

/**
 * JSON-safe representations. Prisma returns Decimal instances (serialized as
 * strings by JSON.stringify) and Date objects; the API exposes numbers and ISO
 * strings instead so clients always get predictable types.
 */

type RugWithArtisan = Rug & { artisan?: Artisan | null };

export function serializeRug(rug: RugWithArtisan) {
  const {
    artisan,
    reservedByOrderId: _reservedByOrderId,
    colorFr,
    colorEn,
    colorAr,
    sizeFr,
    sizeEn,
    sizeAr,
    bespokePriceUnit,
    bespokeColorPrices,
    ...rest
  } = rug;

  // Existing catalogue rows predate these columns: derive the size from the
  // dimensions so cards never render an empty label before an admin edits them.
  const defaultSize = `${rug.widthCm} × ${rug.lengthCm} cm`;
  const defaultSizeAr = `${rug.widthCm} × ${rug.lengthCm} سم`;

  return {
    ...rest,
    weightKg: Number(rest.weightKg),
    priceMad: Number(rest.priceMad),
    priceEur: Number(rest.priceEur),
    priceUsd: Number(rest.priceUsd),
    reservedUntil: rest.reservedUntil?.toISOString() ?? null,
    createdAt: rest.createdAt.toISOString(),
    updatedAt: rest.updatedAt.toISOString(),
    colorFr,
    colorEn,
    colorAr,
    sizeFr: sizeFr ?? defaultSize,
    sizeEn: sizeEn ?? defaultSize,
    sizeAr: sizeAr ?? defaultSizeAr,
    bespokePriceUnit: isBespokePriceUnit(bespokePriceUnit) ? bespokePriceUnit : null,
    bespokeColorPrices: normalizeBespokeColorPrices(bespokeColorPrices),
    artisan: artisan
      ? {
          id: artisan.id,
          slug: artisan.slug,
          nameFr: artisan.nameFr,
          nameEn: artisan.nameEn,
          bioFr: artisan.bioFr,
          bioEn: artisan.bioEn,
          village: artisan.village,
          region: artisan.region,
          photoUrl: artisan.photoUrl,
          craftSince: artisan.craftSince,
        }
      : null,
  };
}

export type SerializedRug = ReturnType<typeof serializeRug>;

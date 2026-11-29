import { randomInt } from "node:crypto";

/**
 * Human-readable identifiers.
 *
 * Random suffixes keep creation safe under concurrency without an extra
 * sequence table. Collisions are handled by retrying on Prisma P2002.
 */

/** SKUs are now derived from the origin region instead of a rug type. */
function regionPrefix(region: string): string {
  const initials = region
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
  return initials || "AT";
}

function randomDigits(length: number): string {
  return randomInt(0, 10 ** length)
    .toString()
    .padStart(length, "0");
}

/** e.g. ZA-2026-48192073 */
export function generateOrderNumber(now: Date = new Date()): string {
  return `ZA-${now.getFullYear()}-${randomDigits(8)}`;
}

/** e.g. ZA-CUSTOM-730418 */
export function generateCustomOrderReference(): string {
  return `ZA-CUSTOM-${randomDigits(6)}`;
}

/** e.g. ZA-MA-4821 for "Moyen Atlas". */
export function generateRugSku(originRegion: string): string {
  return `ZA-${regionPrefix(originRegion)}-${randomDigits(4)}`;
}

/** Lowercase, accent-free, dash-separated slug. */
export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

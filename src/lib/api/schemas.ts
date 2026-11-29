import {
  Currency,
  CustomOrderStatus,
  OrderStatus,
  PaymentMethod,
  RugStatus,
} from "@prisma/client";
import { z } from "zod";
import { BESPOKE_PRICE_UNITS } from "@/lib/bespoke";

/**
 * Shared request schemas.
 *
 * Bodies are JSON; query strings arrive as strings and are coerced where
 * appropriate. Every route validates before touching the database.
 */

const money = z.coerce
  .number()
  .finite()
  .positive("Amount must be positive.")
  .max(100_000_000);

const countryCode = z
  .string()
  .trim()
  .regex(/^[A-Za-z]{2}$/, "Country must be a 2-letter ISO code.")
  .transform((value) => value.toUpperCase());

const email = z.string().trim().toLowerCase().email().max(200);

const phone = z
  .string()
  .trim()
  .regex(
    /^\+?[0-9][0-9\s().-]{5,24}$/,
    "Phone number must contain between 6 and 25 digits.",
  );

const fullName = z.string().trim().min(2).max(160);

const optionalUrl = z.preprocess(
  (value) => (value === "" || value === null ? undefined : value),
  z.string().trim().url().max(2048).optional(),
);

/** ------------------------------------------------------------------ rugs */

export const rugListQuerySchema = z
  .object({
    region: z.string().trim().min(1).max(160).optional(),
    status: z.nativeEnum(RugStatus).optional(),
    isMadeToOrder: z.enum(["true", "false"]).optional(),
    minPrice: z.coerce.number().nonnegative().optional(),
    maxPrice: z.coerce.number().nonnegative().optional(),
    sort: z
      .enum([
        "newest",
        "oldest",
        "price_asc",
        "price_desc",
        "name_asc",
        "name_desc",
      ])
      .default("newest"),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(24),
  })
  .refine(
    (query) =>
      query.minPrice === undefined ||
      query.maxPrice === undefined ||
      query.minPrice <= query.maxPrice,
    {
      message: "minPrice must be lower than or equal to maxPrice.",
      path: ["minPrice"],
    },
  );

export type RugListQuery = z.infer<typeof rugListQuerySchema>;

const rugPhotos = z
  .array(z.string().trim().min(1).max(2048))
  .max(20)
  .default([]);

const bespokeColorPriceSchema = z.object({
  id: z.string().trim().min(1).max(80),
  nameFr: z.string().trim().min(1).max(80),
  nameEn: z.string().trim().max(80).optional().default(""),
  nameAr: z.string().trim().max(80).optional().nullable(),
  priceMad: money,
});

export const rugCreateSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(3)
    .max(120)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug must be lowercase words separated by dashes.",
    )
    .optional(),
  sku: z.string().trim().min(3).max(60).optional(),
  nameFr: z.string().trim().min(2).max(160),
  nameEn: z.string().trim().min(2).max(160),
  nameAr: z.string().trim().max(160).optional().nullable(),
  widthCm: z.coerce.number().int().min(20).max(2000),
  lengthCm: z.coerce.number().int().min(20).max(2000),
  weightKg: z.coerce.number().positive().max(500),
  materialFr: z.string().trim().min(2).max(200),
  materialEn: z.string().trim().min(2).max(200),
  materialAr: z.string().trim().max(200).optional().nullable(),
  originVillage: z.string().trim().min(2).max(160),
  originRegion: z.string().trim().min(2).max(160),
  originAr: z.string().trim().max(160).optional().nullable(),
  craftingDays: z.coerce.number().int().min(1).max(3650),
  storyFr: z.string().trim().min(20).max(10_000),
  storyEn: z.string().trim().min(20).max(10_000),
  storyAr: z.string().trim().max(10_000).optional().nullable(),
  priceMad: money,
  priceEur: money.optional(),
  priceUsd: money.optional(),
  stock: z.coerce.number().int().min(0).max(10_000).default(1),
  status: z.nativeEnum(RugStatus).default(RugStatus.AVAILABLE),
  isMadeToOrder: z.boolean().default(false),
  bespokePriceUnit: z.enum(BESPOKE_PRICE_UNITS).nullable().optional(),
  bespokeColorPrices: z
    .array(bespokeColorPriceSchema)
    .max(30)
    .nullable()
    .optional(),
  photos: rugPhotos,
  videoUrl: z.string().trim().min(1).max(2048).nullable().optional(),
  certificateId: z.string().trim().min(1).max(120).optional(),
  artisanId: z.string().trim().min(1, "An artisan id is required."),
  colorFr: z.string().trim().max(200).optional().nullable(),
  colorEn: z.string().trim().max(200).optional().nullable(),
  colorAr: z.string().trim().max(200).optional().nullable(),
  sizeFr: z.string().trim().max(120).optional().nullable(),
  sizeEn: z.string().trim().max(120).optional().nullable(),
  sizeAr: z.string().trim().max(120).optional().nullable(),
});

export type RugCreateInput = z.infer<typeof rugCreateSchema>;

/** -------------------------------------------------------------- shipping */

export const shippingQuoteSchema = z.object({
  country: countryCode,
  items: z
    .array(
      z.object({
        rugId: z.string().trim().min(1),
        quantity: z.coerce.number().int().min(1).max(20).default(1),
      }),
    )
    .min(1, "At least one rug is required.")
    .max(50),
});

export type ShippingQuoteInput = z.infer<typeof shippingQuoteSchema>;

/** ---------------------------------------------------------------- orders */

const customerSchema = z.object({
  email,
  phone,
  fullName,
  addressLine1: z.string().trim().min(5).max(300),
  addressLine2: z.string().trim().max(300).optional(),
  city: z.string().trim().min(2).max(120),
  postalCode: z.string().trim().max(20).optional(),
  country: countryCode,
});

export const orderCreateSchema = z.object({
  customer: customerSchema,
  items: z
    .array(
      z.object({
        rugId: z.string().trim().min(1),
        quantity: z.coerce
          .number()
          .int()
          .min(1)
          .max(1, "Each unique rug can only be ordered once.")
          .default(1),
      }),
    )
    .min(1, "At least one rug is required.")
    .max(20),
  paymentMethod: z.nativeEnum(PaymentMethod).default(PaymentMethod.COD),
  currency: z.nativeEnum(Currency).default(Currency.MAD),
  customerNote: z.string().trim().max(2000).optional(),
});

export type OrderCreateInput = z.infer<typeof orderCreateSchema>;

/** ---------------------------------------------------------- custom orders */

export const customOrderCreateSchema = z
  .object({
    fullName,
    email,
    phone,
    rugId: z.string().trim().min(1).max(80),
    bespokeColorIds: z
      .array(z.string().trim().min(1).max(80))
      .min(1)
      .max(12),
    widthCm: z.coerce.number().int().min(20).max(2000),
    lengthCm: z.coerce.number().int().min(20).max(2000),
    woolColors: z
      .array(z.string().trim().min(1).max(60))
      .max(12)
      .default([]),
    pattern: z.string().trim().max(200).optional(),
    description: z.string().trim().min(10).max(5000),
    currency: z.nativeEnum(Currency).default(Currency.MAD),
    inspirationPhotos: z
      .array(z.string().trim().min(1).max(2048))
      .max(10)
      .default([]),
  });

export type CustomOrderCreateInput = z.infer<typeof customOrderCreateSchema>;

/** ------------------------------------------------------------ admin auth */

export const adminLoginSchema = z.object({
  email,
  password: z.string().min(1, "A password is required.").max(200),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "The verification code must contain 6 digits.")
    .optional(),
});

export type AdminLoginInput = z.infer<typeof adminLoginSchema>;

export const adminPasswordChangeSchema = z.object({
  currentPassword: z.string().min(1, "A password is required.").max(200),
  newPassword: z
    .string()
    .min(8, "Use at least 8 characters.")
    .max(200),
});

export type AdminPasswordChangeInput = z.infer<
  typeof adminPasswordChangeSchema
>;

/** ------------------------------------------------------------- admin rugs */

const photoUrl = z.string().trim().min(1).max(2048);

const adminPhotos = z
  .array(photoUrl)
  .max(10, "A rug can have at most 10 photos.")
  .default([]);

export const adminRugCreateSchema = rugCreateSchema.extend({
  photos: adminPhotos,
});

export const adminRugUpdateSchema = rugCreateSchema.partial().extend({
  photos: z.array(photoUrl).max(10).optional(),
  // An empty string clears the column instead of silently keeping the old URL.
  videoUrl: z.preprocess(
    (value) => (value === "" ? null : value),
    z.string().trim().min(1).max(2048).nullable().optional(),
  ),
  certificateId: z.string().trim().max(120).nullable().optional(),
});

export type AdminRugCreateInput = z.infer<typeof adminRugCreateSchema>;
export type AdminRugUpdateInput = z.infer<typeof adminRugUpdateSchema>;

/** ----------------------------------------------------------- admin orders */

export const adminOrderUpdateSchema = z.object({
  status: z.nativeEnum(OrderStatus).optional(),
  trackingNumber: z.string().trim().max(120).optional().nullable(),
  carrier: z.string().trim().max(120).optional().nullable(),
  adminNote: z.string().trim().max(2000).optional().nullable(),
});

export type AdminOrderUpdateInput = z.infer<typeof adminOrderUpdateSchema>;

/** ---------------------------------------------------- admin custom orders */

export const adminCustomOrderUpdateSchema = z.object({
  status: z.nativeEnum(CustomOrderStatus).optional(),
  quotedPriceMad: money.optional().nullable(),
  depositMad: money.optional().nullable(),
  adminNote: z.string().trim().max(2000).optional().nullable(),
});

export type AdminCustomOrderUpdateInput = z.infer<
  typeof adminCustomOrderUpdateSchema
>;

/** ------------------------------------------------------- admin settings */

export const adminCurrencySettingsSchema = z.object({
  // Units of the foreign currency obtained for 1 MAD (e.g. 0.096 EUR).
  eurPerMad: z.coerce.number().positive().max(1000),
  usdPerMad: z.coerce.number().positive().max(1000),
});

export type AdminCurrencySettingsInput = z.infer<
  typeof adminCurrencySettingsSchema
>;

export const adminShippingSettingsSchema = z.object({
  rates: z
    .array(
      z.object({
        id: z.string().trim().min(1),
        priceMad: money,
        carrier: z.string().trim().max(120).optional().nullable(),
        estimatedDaysMin: z.coerce.number().int().min(0).max(120),
        estimatedDaysMax: z.coerce.number().int().min(0).max(120),
        isActive: z.boolean().default(true),
      }),
    )
    .min(1)
    .max(200),
});

export type AdminShippingSettingsInput = z.infer<
  typeof adminShippingSettingsSchema
>;

/** ------------------------------------------------------------- admin blog */

export const blogCreateSchema = z.object({
  slug: z.string().trim().min(1).max(120).regex(/^[a-z0-9-]+$/),
  titleFr: z.string().trim().min(1).max(200),
  titleEn: z.string().trim().min(1).max(200),
  titleAr: z.string().trim().max(200).optional(),
  excerptFr: z.string().trim().min(1).max(500),
  excerptEn: z.string().trim().min(1).max(500),
  excerptAr: z.string().trim().max(500).optional(),
  contentFr: z.string().trim().min(1).max(50000),
  contentEn: z.string().trim().min(1).max(50000),
  contentAr: z.string().trim().max(50000).optional(),
  category: z.string().trim().max(60).default("guide"),
  coverImage: z.string().trim().min(1).max(2048),
  readingMinutes: z.number().int().min(1).max(60).default(5),
  isPublished: z.boolean().default(true),
});

export type BlogCreateInput = z.infer<typeof blogCreateSchema>;

export const blogUpdateSchema = blogCreateSchema.partial().extend({
  publishedAt: z.string().datetime().optional(),
});

export type BlogUpdateInput = z.infer<typeof blogUpdateSchema>;

/** ----------------------------------------------------------- admin artisans */

export const adminArtisanCreateSchema = z.object({
  slug: z.string().trim().min(1).max(120).regex(/^[a-z0-9-]+$/),
  nameFr: z.string().trim().min(1).max(120),
  nameEn: z.string().trim().min(1).max(120),
  bioFr: z.string().trim().min(1).max(5000),
  bioEn: z.string().trim().min(1).max(5000),
  village: z.string().trim().min(1).max(120),
  region: z.string().trim().min(1).max(120),
  photoUrl: z.string().trim().max(2048).nullable().optional(),
  craftSince: z.number().int().min(1900).max(2100).nullable().optional(),
  isActive: z.boolean().default(true),
});

export type AdminArtisanCreateInput = z.infer<
  typeof adminArtisanCreateSchema
>;

export const adminArtisanUpdateSchema =
  adminArtisanCreateSchema.partial();

export type AdminArtisanUpdateInput = z.infer<
  typeof adminArtisanUpdateSchema
>;

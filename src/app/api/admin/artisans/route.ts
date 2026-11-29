import { NextResponse } from "next/server";
import { handleApiError, readJson } from "@/lib/api/errors";
import { adminArtisanCreateSchema } from "@/lib/api/schemas";
import { requireAdminSession } from "@/lib/admin/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

/** GET /api/admin/artisans — all artisans (admin). */
export async function GET(request: Request) {
  try {
    requireAdminSession(request);
    const artisans = await prisma.artisan.findMany({
      orderBy: { nameFr: "asc" },
    });
    return NextResponse.json({ artisans });
  } catch (error) {
    return handleApiError(error);
  }
}

/** POST /api/admin/artisans — create an artisan (admin only). */
export async function POST(request: Request) {
  try {
    requireAdminSession(request);
    const input = adminArtisanCreateSchema.parse(await readJson(request));

    const created = await prisma.artisan.create({
      data: {
        slug: input.slug,
        nameFr: input.nameFr,
        nameEn: input.nameEn,
        bioFr: input.bioFr,
        bioEn: input.bioEn,
        village: input.village,
        region: input.region,
        photoUrl: input.photoUrl ?? null,
        craftSince: input.craftSince ?? null,
        isActive: input.isActive,
      },
    });

    return NextResponse.json({ artisan: created }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

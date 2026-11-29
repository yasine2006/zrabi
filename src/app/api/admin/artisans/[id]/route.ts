import { NextResponse } from "next/server";
import { ApiError, handleApiError, readJson } from "@/lib/api/errors";
import { adminArtisanUpdateSchema } from "@/lib/api/schemas";
import { requireAdminSession } from "@/lib/admin/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

/** PUT /api/admin/artisans/[id] — update an artisan (admin only). */
export async function PUT(
  request: Request,
  { params }: { params: { id: string } },
) {
  try {
    requireAdminSession(request);
    const input = adminArtisanUpdateSchema.parse(await readJson(request));
    const updated = await prisma.artisan.update({
      where: { id: params.id },
      data: input,
    });
    return NextResponse.json({ artisan: updated });
  } catch (error) {
    return handleApiError(error);
  }
}

/** DELETE /api/admin/artisans/[id] — delete an artisan (admin only). */
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } },
) {
  try {
    requireAdminSession(request);

    const linkedRugs = await prisma.rug.count({
      where: { artisanId: params.id },
    });
    if (linkedRugs > 0) {
      throw new ApiError(
        409,
        `Cette artisane est liée à ${linkedRugs} tapis. Désactivez-la plutôt que de la supprimer.`,
        "ARTISAN_HAS_RUGS",
      );
    }

    await prisma.artisan.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}

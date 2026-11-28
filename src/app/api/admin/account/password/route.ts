import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api/admin";
import { ApiError, handleApiError, readJson } from "@/lib/api/errors";
import { adminPasswordChangeSchema } from "@/lib/api/schemas";
import { hashPassword, verifyPassword } from "@/lib/admin/crypto";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * POST /api/admin/account/password
 *
 * Lets a signed-in ADMIN replace their own password without a redeploy.
 * The current password is required, and API-key callers are rejected because
 * they are not tied to a user record.
 */
export async function POST(request: Request) {
  try {
    const principal = requireAdmin(request, { write: true, roles: ["ADMIN"] });

    if (principal.via !== "session" || !principal.userId) {
      throw new ApiError(
        403,
        "An admin session is required to change a password.",
        "SESSION_REQUIRED",
      );
    }

    const input = adminPasswordChangeSchema.parse(await readJson(request));

    if (input.currentPassword === input.newPassword) {
      throw new ApiError(
        400,
        "The new password must be different.",
        "SAME_PASSWORD",
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: principal.userId },
    });

    if (!user || !user.isActive) {
      throw new ApiError(
        401,
        "Email, mot de passe ou code de vérification invalide.",
        "INVALID_CREDENTIALS",
      );
    }

    if (!verifyPassword(input.currentPassword, user.passwordHash)) {
      throw new ApiError(
        401,
        "Email, mot de passe ou code de vérification invalide.",
        "INVALID_CREDENTIALS",
      );
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: hashPassword(input.newPassword) },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}

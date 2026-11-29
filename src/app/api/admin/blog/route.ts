import { NextResponse } from "next/server";
import { handleApiError, readJson } from "@/lib/api/errors";
import { blogCreateSchema } from "@/lib/api/schemas";
import { enforceRateLimit } from "@/lib/api/rate-limit";
import { requireAdminSession } from "@/lib/admin/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

/** GET /api/admin/blog — list all posts (admin). */
export async function GET(request: Request) {
  try {
    requireAdminSession(request);
    const posts = await prisma.blogPost.findMany({
      orderBy: { publishedAt: "desc" },
    });
    return NextResponse.json({ posts });
  } catch (error) {
    return handleApiError(error);
  }
}

/** POST /api/admin/blog — create a post (admin only). */
export async function POST(request: Request) {
  try {
    requireAdminSession(request);
    enforceRateLimit(request, {
      key: "admin:blog:create",
      limit: 30,
      windowMs: 60 * 60 * 1000,
    });

    const input = blogCreateSchema.parse(await readJson(request));

    const created = await prisma.blogPost.create({
      data: {
        slug: input.slug,
        titleFr: input.titleFr,
        titleEn: input.titleEn,
        titleAr: input.titleAr ?? null,
        excerptFr: input.excerptFr,
        excerptEn: input.excerptEn,
        excerptAr: input.excerptAr ?? null,
        contentFr: input.contentFr,
        contentEn: input.contentEn,
        contentAr: input.contentAr ?? null,
        category: input.category,
        coverImage: input.coverImage,
        readingMinutes: input.readingMinutes,
        isPublished: input.isPublished,
      },
    });

    return NextResponse.json({ post: created }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

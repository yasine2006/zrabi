import { NextResponse } from "next/server";
import { ApiError, handleApiError, readJson } from "@/lib/api/errors";
import { blogUpdateSchema } from "@/lib/api/schemas";
import { requireAdminSession } from "@/lib/admin/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

/** GET /api/admin/blog/[id] — single post. */
export async function GET(
  _request: Request,
  { params }: { params: { id: string } },
) {
  try {
    requireAdminSession(_request);
    const post = await prisma.blogPost.findUnique({ where: { id: params.id } });
    if (!post) throw new ApiError(404, "Post not found.", "NOT_FOUND");
    return NextResponse.json({ post });
  } catch (error) {
    return handleApiError(error);
  }
}

/** PUT /api/admin/blog/[id] — update. */
export async function PUT(
  request: Request,
  { params }: { params: { id: string } },
) {
  try {
    requireAdminSession(request);
    const input = blogUpdateSchema.parse(await readJson(request));
    const { publishedAt, ...fields } = input;
    const updated = await prisma.blogPost.update({
      where: { id: params.id },
      data: {
        ...fields,
        ...(publishedAt ? { publishedAt: new Date(publishedAt) } : {}),
      },
    });
    return NextResponse.json({ post: updated });
  } catch (error) {
    return handleApiError(error);
  }
}

/** DELETE /api/admin/blog/[id] — delete. */
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } },
) {
  try {
    requireAdminSession(request);
    await prisma.blogPost.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}

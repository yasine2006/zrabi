import { prisma } from "@/lib/db";
import { adminPostToBlogPost, type BlogPost } from "@/lib/blog";

/**
 * Server-only helpers for posts authored in the admin "Journal" tab.
 * They are merged with the editorial library on the storefront.
 */

export async function getPublishedBlogPosts(limit = 3): Promise<BlogPost[]> {
  const posts = await prisma.blogPost.findMany({
    where: { isPublished: true },
    orderBy: { publishedAt: "desc" },
    take: limit,
  });
  return posts.map(adminPostToBlogPost);
}

export async function getPublishedBlogPost(
  slug: string,
): Promise<BlogPost | null> {
  const post = await prisma.blogPost.findFirst({
    where: { slug, isPublished: true },
  });
  return post ? adminPostToBlogPost(post) : null;
}

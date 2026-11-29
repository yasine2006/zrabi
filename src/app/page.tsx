import { HomeView } from "@/components/pages/HomeView";
import { getPublishedBlogPosts } from "@/lib/blog-server";
import { getStorefrontRugs } from "@/lib/storefront";

/**
 * The storefront must reflect live stock and 15-minute reservations, so the
 * home page is rendered on demand instead of being frozen at build time.
 */
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [rugs, journalPosts] = await Promise.all([
    getStorefrontRugs(),
    getPublishedBlogPosts(3),
  ]);

  return <HomeView rugs={rugs} journalPosts={journalPosts} />;
}

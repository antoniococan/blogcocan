// The paths of all posts, for src/pages/posts/[...slug]/index.astro
import { type CollectionEntry, getCollection } from "astro:content";
import { getPostSlug } from "@/utils/getPostPaths";
import { getSortedPosts } from "@/utils/getSortedPosts";
import { getSeriesSlug, sortForReading } from "@/utils/getTopicTree";
import { postTitle } from "@/utils/postTitle";

export async function postPaths() {
  const posts = await getCollection("posts");
  const sortedPosts = getSortedPosts(posts);

  // Previous/next follow the series a post belongs to, in reading order.
  // Posts outside a series link to each other, oldest to newest.
  const groups = new Map<string, CollectionEntry<"posts">[]>();
  for (const post of sortedPosts) {
    const slug = getSeriesSlug(post);
    groups.set(slug, [...(groups.get(slug) ?? []), post]);
  }

  const toLink = (post: CollectionEntry<"posts"> | undefined) =>
    post
      ? {
          id: post.id,
          title: postTitle(post).inSeries,
          filePath: post.filePath,
        }
      : null;

  return [...groups].flatMap(([slug, group]) => {
    const ordered = slug ? sortForReading(group) : [...group].reverse();

    return ordered.map((post, index) => ({
      params: { slug: getPostSlug(post.id, post.filePath) },
      props: {
        post,
        prevPost: toLink(ordered[index - 1]),
        nextPost: toLink(ordered[index + 1]),
        // The first part of a new series also shows its series
        series:
          slug && (group.length > 1 || / - \d+$/.test(post.data.title))
            ? { slug, size: group.length }
            : null,
      },
    }));
  });
}

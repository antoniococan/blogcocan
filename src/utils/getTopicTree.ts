import type { CollectionEntry } from "astro:content";

type Post = CollectionEntry<"posts">;

export type TopicNode = {
  slug: string;
  name: string;
  posts: Post[];
  children: TopicNode[];
};

type MutableTopic = {
  slug: string;
  segment: string;
  children: Map<string, MutableTopic>;
};

const customNames: Record<string, string> = {
  ai: "Artificial Intelligence",
  cpp: "C++",
  "cpp-pogramming": "C++ Programming",
  "geometers-laboratory": "The Geometer’s Laboratory",
  "intro-algebraic-geometry": "Introduction to Algebraic Geometry",
  opengl: "OpenGL",
  phd: "PhD",
};

/** A second line below the name of a series, by the name of the series. */
export const seriesSubtitles: Record<string, string> = {
  "The Geometer’s Laboratory":
    "Algebraic Geometry With Computer Algebra Systems",
};

export function formatTopicName(segment: string): string {
  if (customNames[segment]) return customNames[segment];

  return segment
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, char => char.toUpperCase());
}

export function getTopicTree(posts: Post[]): TopicNode[] {
  const roots = new Map<string, MutableTopic>();

  for (const post of posts) {
    // Every directory except the filename becomes a topic.
    const segments = post.id.split("/").filter(Boolean).slice(0, -1);

    // Ignore posts stored directly inside posts/.
    if (segments.length === 0) continue;

    let currentMap = roots;
    let currentSlug = "";

    for (const segment of segments) {
      currentSlug = currentSlug ? `${currentSlug}/${segment}` : segment;

      let node = currentMap.get(segment);

      if (!node) {
        node = {
          slug: currentSlug,
          segment,
          children: new Map(),
        };

        currentMap.set(segment, node);
      }

      currentMap = node.children;
    }
  }

  function convert(node: MutableTopic): TopicNode {
    const prefix = `${node.slug}/`;

    // Include every post inside this topic and its subtopics.
    const topicPosts = posts.filter(post => post.id.startsWith(prefix));

    const children = [...node.children.values()].map(convert);

    return {
      slug: node.slug,
      name: formatTopicName(node.segment),
      posts: topicPosts,
      children,
    };
  }

  return [...roots.values()].map(convert);
}

/** The folder a post belongs to, or "" for posts stored directly in posts/. */
export function getSeriesSlug(post: Post): string {
  return post.id.split("/").slice(0, -1).join("/");
}

/**
 * Sorts a series from its first part to its last. Numbered posts come first,
 * in numeric order; the rest follow in the order they were published.
 */
export function sortForReading(posts: Post[]): Post[] {
  const isNumbered = (post: Post) => /-\d+$/.test(post.id);

  return [...posts].sort((a, b) => {
    if (isNumbered(a) !== isNumbered(b)) return isNumbered(a) ? -1 : 1;
    if (isNumbered(a)) {
      return a.id.localeCompare(b.id, "en", { numeric: true });
    }
    return a.data.pubDatetime.getTime() - b.data.pubDatetime.getTime();
  });
}

/** Topics that directly contain posts, such as "Linear Algebra". */
export function getSeries(nodes: TopicNode[]): TopicNode[] {
  return nodes.flatMap(node =>
    node.children.length > 0 ? getSeries(node.children) : [node]
  );
}

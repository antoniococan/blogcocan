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
  opengl: "OpenGL",
  phd: "PhD",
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
      currentSlug = currentSlug
        ? `${currentSlug}/${segment}`
        : segment;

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
    const topicPosts = posts.filter(post =>
      post.id.startsWith(prefix)
    );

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

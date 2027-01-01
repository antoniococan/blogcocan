import type { CollectionEntry } from "astro:content";
import { chapters } from "@/chapters";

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
  "cpp-programming": "C++ Programming",
  "geometers-laboratory": "The Geometer’s Laboratory",
  "intro-algebraic-geometry": "Classical Algebraic Geometry",
  opengl: "OpenGL",
  phd: "PhD",
};

/**
 * A second line below the name of a series, by the name of the series. Every
 * series has one, so please add a line here for a new series.
 */
export const seriesSubtitles: Record<string, string> = {
  "Abstract Algebra": "Symmetry, and the Rules of Calculating",
  "Algebraic Topology": "Counting Holes",
  "Classical Algebraic Geometry": "From Equations to Shapes",
  "Commutative Algebra": "Rings and Their Ideals",
  Foundations: "Sets and Maps",
  "Linear Algebra": "Vectors, Maps and Matrices",
  Schemes: "Modern Algebraic Geometry",
  "Sheaves And Cohomology": "Modern Algebraic Geometry, Continued",
  "Smooth Manifolds": "Calculus on Curved Spaces",
  "The Geometer’s Laboratory": "Algebraic Geometry by Computer",
  Topology: "Shapes Without Distances",
  "Classical Mechanics": "How Things Move",
  Electromagnetism: "Charges, Magnets and Light",
  "Special Relativity": "Space and Time Together",
  "General Relativity": "Gravity Is Curvature",
  "What Waves Reveal": "Looking Inside a Material",
  "C++ Programming": "From the First Line to Real Programs",
  "Game Programming": "Making Worlds to Play In",
  "Vulkan Engine": "From an Empty Screen to a World",
};

export function formatTopicName(segment: string): string {
  if (customNames[segment]) return customNames[segment];

  return segment
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, char => char.toUpperCase());
}

export function getTopicTree(posts: Post[]): TopicNode[] {
  const roots = new Map<string, MutableTopic>();

  // Every directory except the filename becomes a topic. A series that
  // has chapters is a topic even before its first post is written.
  const folders = [
    ...posts.map(post => post.id.split("/").filter(Boolean).slice(0, -1)),
    ...Object.keys(chapters).map(series => series.split("/")),
  ];

  for (const segments of folders) {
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
 * in the order of the numbers in their titles; the rest follow in the order
 * they were published. A folder can hold two series: then one follows the other.
 * A post with the number 0 opens the folder, and so it stands before both.
 */
export function sortForReading(posts: Post[]): Post[] {
  const numbered = (post: Post) =>
    post.data.title.match(/^(.+) - (\d+(?:\.\d+)?)( \(.+\))?$/);

  return [...posts].sort((a, b) => {
    const [first, second] = [numbered(a), numbered(b)];
    if (first && second) {
      const isOpening = (order: string) => Number(order) === 0;
      return (
        Number(isOpening(second[2])) - Number(isOpening(first[2])) ||
        first[1].localeCompare(second[1], "en") ||
        Number(first[2]) - Number(second[2])
      );
    }
    if (first || second) return first ? -1 : 1;
    return a.data.pubDatetime.getTime() - b.data.pubDatetime.getTime();
  });
}

/** Topics that directly contain posts, such as "Linear Algebra". */
export function getSeries(nodes: TopicNode[]): TopicNode[] {
  return nodes.flatMap(node =>
    node.children.length > 0 ? getSeries(node.children) : [node]
  );
}

// The paths of all topics, for src/pages/topics/[...topic].astro
import { getCollection } from "astro:content";
import { getSortedPosts } from "@/utils/getSortedPosts";
import {
  getSeriesSlug,
  getTopicTree,
  sortForReading,
  type TopicNode,
} from "@/utils/getTopicTree";

export async function topicPaths() {
  const posts = await getCollection("posts", ({ data }) => !data.draft);

  const sortedPosts = getSortedPosts(posts);
  const topics = getTopicTree(sortedPosts);

  function flatten(nodes: TopicNode[]): TopicNode[] {
    return nodes.flatMap(node => [node, ...flatten(node.children)]);
  }

  return flatten(topics).map(topic => ({
    params: { topic: topic.slug },
    props: {
      topic,
      // Subtopics have their own pages, so list only this topic's own posts.
      posts: sortForReading(
        topic.posts.filter(post => getSeriesSlug(post) === topic.slug)
      ),
    },
  }));
}

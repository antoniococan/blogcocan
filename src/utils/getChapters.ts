import { getCollection, type CollectionEntry } from "astro:content";
import { chapters, type Chapter } from "@/chapters";

type Post = CollectionEntry<"posts">;

export type ChapterWithPosts = Chapter & { number: string; posts: Post[] };

const roman = "I II III IV V VI VII VIII IX X XI XII".split(" ");

/**
 * Divides the posts of a series, which are already in reading order, into the
 * chapters from src/chapters.ts. Without chapters, all posts are in `opening`.
 */
export async function getChapters(series: string, posts: Post[]) {
  const list = chapters[series] ?? [];
  const position = (file: string) =>
    posts.findIndex(post => post.id === `${series}/${file}`);

  // A wrong file name stops the build, so that no chapter gets lost silently.
  const all = await getCollection("posts");
  for (const { title, from } of list) {
    if (from && !all.some(post => post.id === `${series}/${from}`)) {
      throw new Error(
        `src/chapters.ts: the chapter "${title}" begins with "${from}", ` +
          `but there is no such post in src/content/posts/${series}/.`
      );
    }
  }

  // How many chapters before this one are counted with I, II, III, ...
  const count = (i: number) =>
    list.slice(0, i).filter(chapter => !chapter.number).length;

  const starts = list.map(({ from }) => (from ? position(from) : -1));
  const known = starts.filter(start => start >= 0);
  known.forEach((start, i) => {
    if (i > 0 && start <= known[i - 1]) {
      throw new Error(
        `src/chapters.ts: the chapters of "${series}" are not in the order ` +
          `of their posts.`
      );
    }
  });

  return {
    opening: posts.slice(0, known[0] ?? posts.length),
    chapters: list.map((chapter, i): ChapterWithPosts => {
      const end = known.find(start => start > starts[i]);
      return {
        ...chapter,
        number: chapter.number ?? roman[count(i)] ?? String(count(i) + 1),
        posts: starts[i] < 0 ? [] : posts.slice(starts[i], end),
      };
    }),
  };
}

import type { CollectionEntry } from "astro:content";
import { formatTopicName } from "./getTopicTree";
import { getPart } from "./references.mjs";

type Post = Pick<CollectionEntry<"posts">, "id" | "data">;

/**
 * The names of a post, for the different places where they are shown.
 *
 * A part of a series has a title such as "Algebraic Topology - 7" and a
 * subtitle such as "Covering Spaces". A post without a subtitle keeps its
 * title everywhere, so a new post also works before it has got a subtitle.
 */
export type PostTitle = {
  /** "Covering Spaces" */
  name: string;
  /** "Part 7", if the post is a numbered part of a series */
  part?: string;
  /** "7 · Covering Spaces", for places where the series is already known */
  inSeries: string;
  /** "Algebraic Topology 7: Covering Spaces", for all other places */
  full: string;
  /** "Covering Spaces | Algebraic Topology 7", for the tab of the browser */
  tab: string;
  /** "Algebraic Topology 7", the line above the name */
  above?: string;
};

export function postTitle({ id, data }: Post): PostTitle {
  const { title, subtitle } = data;

  // "Algebraic Topology - 7", perhaps with "(In Progress)" at the end
  const numbered = title.match(/^(.+) - (\d+(?:\.\d+)?)( \(.+\))?$/);
  if (numbered && subtitle) {
    const [, series, order, note = ""] = numbered;
    // Its place in the series, so that no number is missing or there twice
    const part = getPart(id) ?? order;
    const name = `${subtitle}${note}`;
    const above = `${series} ${part}`;

    // A folder can hold two series, such as "Schemes" and "Motivating
    // Schemes". The one without the name of the folder shows its own name.
    const folder = formatTopicName(id.split("/").at(-2) ?? "");
    const isMain = series === folder;
    return {
      name,
      part: isMain ? `Part ${part}` : above,
      inSeries: `${isMain ? part : above} · ${name}`,
      full: `${above}: ${name}`,
      tab: `${name} | ${above}`,
      above,
    };
  }

  // "Schemes - Fibered Products"
  const named = id.includes("/") && title.match(/^(.+) - (\D.*)$/);
  if (named) {
    const [, series, name] = named;
    return {
      name,
      inSeries: name,
      full: `${series}: ${name}`,
      tab: `${name} | ${series}`,
      above: series,
    };
  }

  return { name: title, inSeries: title, full: title, tab: title };
}

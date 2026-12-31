/**
 * Labels and references, as in LaTeX. No number is typed by hand.
 *
 *   :::lemma{#lemma-gluing title="Gluing maps"}      a box with a label
 *   *Figure. The three sheets.*                      a caption
 *
 *   [](#lemma-gluing)                                "Lemma 3"
 *   [the lemma about gluing](#lemma-gluing)          your own words
 *   [](#figure-three-floors)                         "Figure 2"
 *   [](post:algebraic-topology-1)                    "Part 1"
 *   [](post:algebraic-topology-1#lemma-gluing)       "Lemma 3 in Part 1"
 *
 * - The label of a box begins with its kind. A box without a label is given
 *   one from its title.
 * - The label of a figure is the name of its picture: "threeFloors" or
 *   "three-floors.svg" becomes "figure-three-floors".
 * - "post:" is followed by the name of the file. The folder does not matter.
 * - The number of a part is its place in the series. The number in the title
 *   only gives the order, so "Algebraic Topology - 4.5" is a new Part 5.
 *
 * If a reference leads nowhere, the build stops and lists all such places.
 */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

export const boxNames = {
  theorem: "Theorem",
  lemma: "Lemma",
  corollary: "Corollary",
  proposition: "Proposition",
  definition: "Definition",
  example: "Example",
  examples: "Examples",
  remark: "Remark",
  conjecture: "Conjecture",
  law: "Law",
  experiment: "Experiment",
  exercise: "Exercise",
};

const ROOT = "src/content/posts";
const ADDRESS = "/blogcocan/posts/";
const kinds = Object.keys(boxNames).join("|");
const isLabel = label => new RegExp(`^(${kinds}|figure)-`).test(label ?? "");

const toWords = text =>
  text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f'’]/g, "")
    .replace(/\\[a-zA-Z]+/g, " ")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Counts the boxes and figures of one post, and gives each a label. */
export function createCounter() {
  const names = new Map();
  const count = { box: 0, exercise: 0, figure: 0 };

  function add(kind, label, words) {
    const type = kind === "exercise" || kind === "figure" ? kind : "box";
    const number = ++count[type];
    let id = label ?? `${kind}-${words || number}`;
    if (!label && names.has(id)) id = `${id}-${number}`;
    const name = `${boxNames[kind] ?? "Figure"} ${number}`;
    names.set(id, name);
    return { id, name };
  }

  return {
    names,
    addBox: (kind, label, title) => add(kind, label, toWords(title ?? "")),
    // "threeFloors.src" or "./figures/three-floors.svg"
    addFigure: (picture, label) =>
      add(
        "figure",
        label,
        toWords(
          (picture ?? "")
            .replace(/\.\w+$/, "")
            .replace(/^.*\//, "")
            .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
        )
      ),
  };
}

/** All posts, by the name of the file: address, series, number, labels. */
function readPosts() {
  const posts = new Map();
  const files = readdirSync(join(process.cwd(), ROOT), { recursive: true });

  for (const name of files) {
    const file = String(name).replaceAll("\\", "/");
    if (!/\.mdx?$/.test(file) || /(^|\/)_/.test(file)) continue;
    const text = readFileSync(join(process.cwd(), ROOT, file), "utf8");
    const [, head = ""] = text.match(/^\s*---\r?\n([\s\S]*?)\r?\n---/) ?? [];
    const title = head.match(/^title:\s*["']?(.*?)["']?\s*$/m)?.[1] ?? "";
    const path = file.replace(/\.mdx?$/, "").toLowerCase();
    const slug = path.split("/").at(-1);
    const [, series, order] =
      title.match(/^(.+) - (\d+(?:\.\d+)?)( \(.+\))?$/) ?? [];
    const isDraft = /^draft:\s*true/m.test(head);

    // Drafts can have the same name as a post. The post is the one we mean.
    if (isDraft && posts.has(slug)) continue;
    posts.set(slug, {
      file,
      path,
      text,
      title,
      isDraft,
      address: `${ADDRESS}${path}/`,
      series: series && `${path.split("/").slice(0, -1).join("/")}|${series}`,
      seriesName: series,
      order: Number(order),
    });
  }

  // The number of a part is its place among the published parts
  const groups = new Map();
  for (const post of posts.values()) {
    if (!post.series || post.isDraft) continue;
    if (!groups.has(post.series)) groups.set(post.series, []);
    groups.get(post.series).push(post);
  }
  for (const group of groups.values()) {
    group.sort((a, b) => a.order - b.order);
    const first = Math.floor(group[0].order);
    group.forEach((post, index) => (post.part = first + index));
  }
  return posts;
}

let posts;
let readAt = 0;
function getPosts() {
  // The build reads the files once. "pnpm dev" sees changes after a second.
  if (
    !posts ||
    (process.env.NODE_ENV === "development" && Date.now() - readAt > 1000)
  ) {
    posts = readPosts();
    readAt = Date.now();
  }
  return posts;
}

/** The number of a part, by the address of its post in the collection. */
export function getPart(id) {
  return getPosts().get(id.split("/").at(-1).toLowerCase())?.part;
}

/** The labels of a post, read line by line from its file. */
function namesIn(post) {
  if (post.names) return post.names;
  const counter = createCounter();
  const headings = new Set();
  const box = new RegExp(`^\\s*:{3,}(${kinds})(?:\\[.*?\\])?(\\{.*\\})?\\s*$`);
  let isCode = false;
  let picture = {};

  for (const line of post.text.split("\n")) {
    if (/^\s*```/.test(line)) isCode = !isCode;
    if (isCode || !line.trim()) continue;
    const [, kind, attributes = ""] = line.match(box) ?? [];
    const source =
      line.match(/\ssrc=\{(\w+)\.src\}/) ??
      line.match(/\ssrc="([^"]+)"/) ??
      line.match(/^!\[.*\]\((\S+?)(?:\s.*)?\)\s*$/);

    if (/^<picture/.test(line)) picture = { id: line.match(/id="(.+?)"/)?.[1] };
    if (source) picture.source = source[1];
    else if (/^\*Figure( \d+)?\. /.test(line)) {
      counter.addFigure(picture.source, picture.id);
      picture = {};
    } else if (kind) {
      counter.addBox(
        kind,
        attributes.match(/^\{#([\w-]+)/)?.[1],
        attributes.match(/title="([^"]*)"/)?.[1]
      );
    } else if (/^#{1,6} /.test(line)) {
      headings.add(
        line
          .replace(/^#+ /, "")
          .trim()
          .toLowerCase()
          .replace(/[^\p{L}\p{N}\s_-]/gu, "")
          .replace(/\s/g, "-")
      );
    }
  }
  post.names = counter.names;
  post.headings = headings;
  return post.names;
}

/** The post with a name such as "algebraic-topology-1", or with an address. */
function findPost(url) {
  if (url.startsWith("post:"))
    return getPosts().get(url.slice(5).toLowerCase());
  const path = url.slice(ADDRESS.length).replace(/\/$/, "").toLowerCase();
  return [...getPosts().values()].find(post => post.path === path);
}

/**
 * What a link leads to: its address, and the text for a link without words.
 * Returns null for all links that are not references, and { problem } if
 * there is no such place.
 */
export function resolve(url, from, ownNames) {
  const [target = "", label] = (url ?? "").split("#");
  const isOther = target.startsWith("post:") || target.startsWith(ADDRESS);
  if (!isOther && !(target === "" && isLabel(label))) return null;

  const post = isOther ? findPost(target) : from;
  if (isOther && !post) return { problem: `there is no post "${target}"` };
  if (isOther && post.isDraft && !from?.isDraft)
    return { problem: `"${target}" is a draft, so it has no page` };

  const names = !isOther && ownNames ? ownNames : namesIn(post);
  const box = label && names.get(label);
  if (label && !box && (isLabel(label) || !post.headings?.has(label)))
    return {
      problem: `there is no "${label}" in ${isOther ? post.file : "this post"}`,
    };

  const part =
    post?.part === undefined
      ? post?.title
      : post.series === from?.series
        ? `Part ${post.part}`
        : `${post.seriesName} ${post.part}`;
  return {
    url: (isOther ? post.address : "") + (label ? `#${label}` : ""),
    text: box ? (isOther ? `${box} in ${part}` : box) : part,
    isBox: Boolean(box),
  };
}

/** The post that a file belongs to. */
export const postOf = path =>
  getPosts().get(
    (path ?? "")
      .split(/[\\/]/)
      .at(-1)
      .replace(/\.mdx?$/, "")
      .toLowerCase()
  );

/** Astro integration: before the build, look at all references of all posts. */
export function checkReferences() {
  return {
    name: "check-references",
    hooks: {
      "astro:build:start": () => {
        const problems = [];
        for (const post of getPosts().values()) {
          if (post.isDraft) continue;
          const seen = new Set();
          let isCode = false;
          post.text.split("\n").forEach((line, index) => {
            const place = `${post.file}, line ${index + 1}`;
            if (/^\s*```/.test(line)) isCode = !isCode;
            if (isCode) return;
            for (const [, url] of line.matchAll(/\]\(([^)\s]+)\)/g)) {
              const problem = resolve(url, post)?.problem;
              if (problem) problems.push(`${place}: ${problem}`);
            }
            const label = line.match(/^\s*:{3,}[a-z]+\{#([\w-]+)/)?.[1];
            if (!label) return;
            if (!isLabel(label))
              problems.push(
                `${place}: the label "${label}" must begin with the kind of the box, as in "lemma-${label}"`
              );
            if (seen.has(label))
              problems.push(`${place}: the label "${label}" is used twice`);
            seen.add(label);
          });
        }
        if (problems.length)
          throw new Error(
            `${problems.length} reference(s) lead nowhere:\n\n` +
              problems.map(problem => `  - ${problem}`).join("\n") +
              `\n\nWas something deleted or renamed? Give the box its old label ` +
              `again, as in :::lemma{#lemma-gluing title="..."}, or change ` +
              `these references.\n`
          );
      },
    },
  };
}

/** The small "#" that is the link to a box or to a figure. */
export function boxLink({ id, name }) {
  return {
    type: "link",
    url: `#${id}`,
    children: [],
    data: {
      hProperties: {
        className: ["heading-link", "box-link"],
        ariaLabel: `Link to ${name}`,
      },
    },
  };
}

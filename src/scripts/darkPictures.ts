/**
 * The drawings of the posts are made for bright paper. In the dark theme this
 * script draws them in other colours: paper becomes the colour of the page, ink
 * becomes parchment, and green, gold and brown stay green, gold and brown.
 *
 * The files are not changed. A drawing is loaded, its colours are translated,
 * and the translated copy is shown. If this fails, or for photographs, the
 * picture stands on its paper as before (typography.css, "data-on-paper").
 */

/**
 * Drawings that stay on paper, because their text speaks of black, white, dark
 * or light, such as "the black point". The file name without ".svg" is enough,
 * and the moving picture follows it.
 */
const STAY_ON_PAPER = [
  "six-patterns", // white corners
  "crossings", // dark: -1
  "free-tree", // the black point
  "brick-by-brick", // the black path
  "earring", // the black point
  "until-they-are-small", // no white triangle is left
  "bump-on-a-sphere", // the darker the gold
  "divide-by-the-sum", // the dark line
  "along-and-across", // the gradient (dark)
  "parallel-transport", // the light arrow
];

const PAGE = "#17291f";

/** Lines, points and letters */
const LINES: Record<string, string> = {
  "#2f2b22": "#d9cfb8", // ink
  black: "#d9cfb8",
  "#154734": "#8cc4a4", // green
  "#7a5c1e": "#c98d50", // brown
  "#b8995a": "#d8ba6e", // gold
  "#77866c": "#8fa286",
  "#b0aa88": "#7d8a70",
  "#cdbf98": "#75795b",
  "#8a4b2f": "#de8a66", // red
  "#c0392b": "#e8806f",
  "#2f7ed8": "#7fb2ee", // blue
  "#e8710a": "#f2994a", // orange
  "#1a9850": "#63c48c",
  "#8e5bd6": "#b794ee",
  "#0f9fa8": "#57c7ce",
  "#8a8a8a": "#a5a79b",
};

type Rgb = [number, number, number];

const parse = (hex: string): Rgb => {
  const long = hex.length === 4 ? hex.replace(/[^#]/g, "$&$&") : hex;
  return [1, 3, 5].map(i => parseInt(long.slice(i, i + 2), 16)) as Rgb;
};

const between = (from: string, to: string, share: number) => {
  const [a, b] = [parse(from), parse(to)];
  const t = Math.min(Math.max(share, 0), 1);
  return `#${a
    .map((value, i) =>
      Math.round(value + (b[i] - value) * t)
        .toString(16)
        .padStart(2, "0")
    )
    .join("")}`;
};

const known = new Map<string, string>();

/** The colour in the dark theme. An area can need another one than a line. */
export function darkColour(colour: string, isArea: boolean): string {
  const name = colour.trim().toLowerCase();
  const key = `${name} ${isArea}`;
  let result = known.get(key);
  if (!result) known.set(key, (result = translate(name, isArea)));
  return result;
}

function translate(name: string, isArea: boolean): string {
  if (LINES[name]) return LINES[name];
  const hex = name === "white" ? "#ffffff" : name;
  if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/.test(hex)) return name; // none, url(…)

  const [r, g, b] = parse(hex);
  const light = 0.299 * r + 0.587 * g + 0.114 * b;
  const strength = Math.max(r, g, b) - Math.min(r, g, b);

  if (light > 245) return PAGE;
  if (light < 70) return between(hex, "#e6dcc4", 0.72);
  // Golden areas with letters in them
  if (isArea && strength > 75 && light > 165)
    return between("#665426", "#7d6a32", (light - 165) / 45);
  // Strong colours only become a little lighter
  if (strength > 85) return between(hex, "#fff3d6", light < 130 ? 0.4 : 0.16);
  if (!isArea || light < 160)
    return between("#93a58a", "#33493c", (light - 120) / 110);
  // Areas: what is brighter on paper is also brighter here, so that a sphere
  // still has its light on the same side. Sand colours stay warm.
  const isSand = strength > 50 - (light - 190) * 0.37;
  return isSand
    ? between("#433921", "#574b2b", (light - 190) / 50)
    : between("#1d3127", "#3a5543", (light - 165) / 75);
}

const COLOURS = ["fill", "stroke", "stop-color", "flood-color"];
const firstColours = new WeakMap<Element, Map<string, string>>();

/** Translates all colours of a drawing, or brings the first ones back. */
export function paintDrawing(root: Element, isDark: boolean) {
  for (const item of [root, ...root.querySelectorAll("*")]) {
    // In a mask, black and white say what is hidden and what is seen
    if (item.closest("mask")) continue;
    let first = firstColours.get(item);
    const read = (name: string) => first?.get(name) ?? item.getAttribute(name);
    const write = (name: string, dark: () => string) => {
      const value = read(name);
      if (value === null) return;
      if (!first) firstColours.set(item, (first = new Map()));
      first.set(name, value);
      item.setAttribute(name, isDark ? dark() : value);
    };

    // An area with a line in its own colour is one piece of a surface
    const fill = read("fill");
    const isPiece = fill !== null && fill === read("stroke");
    for (const name of COLOURS)
      write(name, () => darkColour(read(name)!, name !== "stroke" || isPiece));

    const changes = item.getAttribute("attributeName");
    if (changes && COLOURS.includes(changes)) {
      const isArea = changes !== "stroke";
      for (const name of ["values", "from", "to"])
        write(name, () =>
          read(name)!
            .split(";")
            .map(value => darkColour(value, isArea))
            .join(";")
        );
    }
    const inStyle = (text: string) =>
      text.replace(
        /(fill|stroke|stop-color)(\s*:\s*)([^;}"]+)/g,
        (_, name, colon, value) =>
          name + colon + darkColour(value, name !== "stroke")
      );
    if (item.hasAttribute("style"))
      write("style", () => inStyle(read("style")!));
    if (item.localName === "style") {
      const text = first?.get("text") ?? item.textContent ?? "";
      if (!first) firstColours.set(item, (first = new Map()));
      first.set("text", text);
      item.textContent = isDark ? inStyle(text) : text;
    }
  }
  // What has no colour is black
  if (isDark && (firstColours.get(root)?.get("fill") ?? null) === null)
    root.setAttribute("fill", LINES.black);
  else if (!isDark && !firstColours.get(root)?.has("fill"))
    root.removeAttribute("fill");
}

export const isDarkTheme = () =>
  document.documentElement.getAttribute("data-theme") === "dark";

const isDrawing = (address: string) =>
  /\.svg($|[?#])/.test(address) || address.startsWith("data:image/svg+xml");

export const staysOnPaper = (address: string) =>
  STAY_ON_PAPER.some(name =>
    new RegExp(`/${name}(-moving|-still)?\\.`).test(address)
  );

/** The translated copies, and from which file each of them comes */
const copies = new Map<string, Promise<string>>();
const sources = new Map<string, string>();

function getCopy(address: string): Promise<string> {
  let copy = copies.get(address);
  if (!copy) {
    copy = fetch(address).then(async answer => {
      if (!answer.ok) throw new Error(`${answer.status}`);
      const text = await answer.text();
      const drawing = new DOMParser().parseFromString(text, "image/svg+xml");
      const root = drawing.documentElement;
      if (root.localName !== "svg") throw new Error("not a drawing");
      paintDrawing(root, true);
      const url = URL.createObjectURL(
        new Blob([new XMLSerializer().serializeToString(drawing)], {
          type: "image/svg+xml",
        })
      );
      sources.set(url, address);
      return url;
    });
    copy.catch(() => copies.delete(address));
    copies.set(address, copy);
  }
  return copy;
}

let isPrinting = false;

async function paint(image: HTMLImageElement) {
  const shown = image.getAttribute("src") ?? "";
  const address = sources.get(shown) ?? shown;
  if (!isDrawing(address)) return;
  if (staysOnPaper(address)) {
    image.dataset.onPaper = "";
    return;
  }
  if (!isDarkTheme() || isPrinting) {
    if (shown !== address) image.src = address;
    return;
  }
  if (shown !== address) return; // it is already dark
  try {
    const copy = await getCopy(address);
    // The reader may have changed the theme or the picture in the meantime
    if (isDarkTheme() && !isPrinting && image.getAttribute("src") === shown)
      image.src = copy;
  } catch {
    image.dataset.onPaper = "";
  }
}

const PICTURES =
  "#article img, .box-card img, body > [role='dialog'][aria-modal='true'] img";

let nearby: IntersectionObserver | undefined;

/** In the dark theme, a drawing is loaded shortly before it is seen. */
function setUp() {
  nearby?.disconnect();
  const images = document.querySelectorAll<HTMLImageElement>(PICTURES);
  if (!isDarkTheme()) {
    images.forEach(image => void paint(image));
    return;
  }
  nearby = new IntersectionObserver(
    entries => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        nearby?.unobserve(target);
        void paint(target as HTMLImageElement);
      }
    },
    { rootMargin: "1200px 0px" }
  );
  images.forEach(image => nearby?.observe(image));
}

document.addEventListener("astro:page-load", setUp);
new MutationObserver(setUp).observe(document.documentElement, {
  attributeFilter: ["data-theme"],
});

// Cards of references and the large picture are added to the page later
new MutationObserver(changes => {
  for (const { addedNodes } of changes)
    for (const node of addedNodes)
      if (node instanceof HTMLElement && node.matches("[role='dialog']"))
        node.querySelectorAll("img").forEach(image => void paint(image));
}).observe(document.documentElement, { childList: true, subtree: true });

for (const name of ["beforeprint", "afterprint"])
  addEventListener(name, () => {
    isPrinting = name === "beforeprint";
    document
      .querySelectorAll<HTMLImageElement>(PICTURES)
      .forEach(image => void paint(image));
  });

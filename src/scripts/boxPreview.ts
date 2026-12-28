/**
 * A reference to a theorem, a definition, a figure, … shows it in a small card.
 *
 * - Mouse: point at the reference. A click goes there, as with every link.
 * - Touch: the first tap opens the card, and the card has a link to the box.
 * - Keyboard: the card opens when the link has the focus. Escape closes it.
 *
 * Nothing is loaded before it is needed. If something fails, or without
 * JavaScript, the reference is a normal link.
 */
const SHOW_AFTER = 180;
const HIDE_AFTER = 260;

const posts = new Map<string, Promise<Document>>();
let card: HTMLElement | null = null;
let current: HTMLAnchorElement | null = null;
let timer = 0;
let byTouch = false;

const referenceAt = (target: EventTarget | null) =>
  target instanceof Element
    ? target.closest<HTMLAnchorElement>("#article a.box-ref")
    : null;

/** The post with the box: this page, or another one, which is loaded once. */
function getPost(url: URL): Promise<Document> {
  if (url.pathname === location.pathname) return Promise.resolve(document);
  let post = posts.get(url.pathname);
  if (!post) {
    post = fetch(url.pathname).then(async answer => {
      if (!answer.ok) throw new Error(`${answer.status}`);
      return new DOMParser().parseFromString(await answer.text(), "text/html");
    });
    post.catch(() => posts.delete(url.pathname));
    posts.set(url.pathname, post);
  }
  return post;
}

/** A copy without addresses and buttons, so that nothing is there twice. */
function copyOf(element: Element) {
  const copy = document.importNode(element, true);
  copy.removeAttribute("id");
  copy.classList.remove("animation", "is-shown", "is-on");
  copy
    .querySelectorAll(".box-link, .proof-toggle, .animation-buttons, object")
    .forEach(item => item.remove());
  copy.querySelectorAll("[id]").forEach(item => item.removeAttribute("id"));
  copy.querySelectorAll("img").forEach(image => {
    for (const name of ["role", "tabindex", "aria-haspopup", "aria-label"])
      image.removeAttribute(name);
    image.loading = "eager";
  });
  return copy;
}

function close() {
  clearTimeout(timer);
  card?.remove();
  card = null;
  current?.removeAttribute("aria-expanded");
  current = null;
}

const later = (action: () => void, time: number) => {
  clearTimeout(timer);
  timer = window.setTimeout(action, time);
};

/** Below the reference, or above it if there is more room. */
function place(link: HTMLElement, box: HTMLElement, x?: number) {
  const lines = [...link.getClientRects()];
  const line =
    lines.find(rect => x !== undefined && x >= rect.left && x <= rect.right) ??
    lines[0];
  if (!line) return;
  const width = document.documentElement.clientWidth;
  const top = document.querySelector("header")?.getBoundingClientRect();
  const above = line.top - Math.max(top?.bottom ?? 0, 0) - 16;
  const below = window.innerHeight - line.bottom - 16;
  const isBelow = below >= Math.min(box.offsetHeight, 260) || below >= above;

  box.style.maxHeight = `${Math.max(isBelow ? below : above, 120)}px`;
  const left = Math.min(
    Math.max((x ?? line.left) - 60, 12),
    width - box.offsetWidth - 12
  );
  box.style.left = `${left + window.scrollX}px`;
  box.style.top = `${
    window.scrollY +
    (isBelow ? line.bottom + 6 : line.top - box.offsetHeight - 6)
  }px`;
}

async function show(link: HTMLAnchorElement, touch: boolean, x?: number) {
  if (current === link && card) return;
  close();
  current = link;

  const url = new URL(link.href);
  let target: Element | null = null;
  let post = document;
  try {
    post = await getPost(url);
    target = post.getElementById(decodeURIComponent(url.hash.slice(1)));
  } catch {
    // The link still works, and it says what is wrong
  }
  if (current !== link) return; // the reader has already moved on
  if (!target) {
    current = null;
    if (touch) location.assign(link.href);
    return;
  }

  const box = document.createElement("div");
  box.className = "box-card app-prose";
  box.setAttribute("role", "dialog");

  const content = document.createElement("div");
  content.className = "box-card-content";
  content.append(copyOf(target));
  const isFigure = !target.matches(".theorem-env");
  const caption = target.nextElementSibling;
  if (isFigure && caption?.matches(".figure-caption"))
    content.append(copyOf(caption));

  const label =
    (isFigure ? caption : target)
      ?.querySelector("strong")
      ?.textContent?.match(/^\w+ \d+/)?.[0] ?? "it";
  const title = post
    .querySelector("h1[data-pagefind-meta]")
    ?.getAttribute("data-pagefind-meta")
    ?.replace(/^title:/, "");
  box.setAttribute("aria-label", label);

  const foot = document.createElement("p");
  foot.className = "box-card-foot";
  const go = document.createElement("a");
  go.href = link.href;
  go.textContent = `Go to ${label}`;
  foot.append(go);
  if (post !== document && title) foot.append(` in ${title}`);

  if (touch) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Close";
    button.addEventListener("click", close);
    foot.append(button);
  }
  box.append(content, foot);

  box.addEventListener("pointerenter", () => clearTimeout(timer));
  box.addEventListener("pointerleave", event => {
    if (event.pointerType === "mouse") later(close, HIDE_AFTER);
  });
  go.addEventListener("click", () => setTimeout(close));

  document.body.append(box);
  card = box;
  link.setAttribute("aria-expanded", "true");
  // On a small screen the card is at the bottom (theorem.css)
  if (getComputedStyle(box).position === "absolute") place(link, box, x);
}

document.addEventListener("pointerdown", event => {
  byTouch = event.pointerType !== "mouse";
  if (
    card &&
    !card.contains(event.target as Node) &&
    !referenceAt(event.target)
  )
    close();
});

document.addEventListener("pointerover", event => {
  const link = referenceAt(event.target);
  if (!link || event.pointerType !== "mouse") return;
  if (link === current) clearTimeout(timer);
  else later(() => void show(link, false, event.clientX), SHOW_AFTER);
});

document.addEventListener("pointerout", event => {
  const link = referenceAt(event.target);
  if (!link || event.pointerType !== "mouse") return;
  if (!link.contains(event.relatedTarget as Node | null))
    later(close, HIDE_AFTER);
});

// In the capture phase, before the page changes
document.addEventListener(
  "click",
  event => {
    const link = referenceAt(event.target);
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (byTouch && event.detail > 0 && current !== link) {
      event.preventDefault();
      void show(link, true);
    } else {
      close();
    }
  },
  true
);

document.addEventListener("focusin", event => {
  const link = referenceAt(event.target);
  if (link?.matches(":focus-visible") && !byTouch) void show(link, false);
});

document.addEventListener("focusout", event => {
  const next = event.relatedTarget as Node | null;
  if (referenceAt(event.target) && !byTouch && !card?.contains(next))
    later(close, HIDE_AFTER);
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") close();
});

document.addEventListener("astro:before-swap", close);

// The "#" of a box is a link to it. A click also copies the address.
document.addEventListener("click", event => {
  const link =
    event.target instanceof Element
      ? event.target.closest<HTMLAnchorElement>("a.box-link")
      : null;
  if (!link) return;
  navigator.clipboard?.writeText(link.href).then(
    () => {
      link.classList.add("is-copied");
      setTimeout(() => link.classList.remove("is-copied"), 1400);
    },
    () => {} // not allowed: the address is still in the address bar
  );
});

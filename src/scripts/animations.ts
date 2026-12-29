/**
 * Play, pause and "back to the start" for all animations, and one switch for
 * all of them. The buttons are made here, so nothing is written in the posts.
 *
 * A picture on a page cannot be paused. So when the reader presses "Play", the
 * moving picture is loaded as a small document of its own, on top of the still
 * one, and its clock can be stopped and started. An animation that is not on
 * the screen waits until the reader comes back.
 */
import { isDarkTheme, paintDrawing, staysOnPaper } from "./darkPictures";

type Animation = {
  picture: HTMLElement;
  /** The reader wants to see it move */
  isOn: boolean;
  /** It is on the screen */
  isVisible: boolean;
  frame?: HTMLObjectElement;
  isLoaded: boolean;
  play: HTMLButtonElement;
  reset: HTMLButtonElement;
};

const icons = {
  play: "M4 2.5v11l9-5.5z",
  pause: "M4 2.5h3v11H4zM9 2.5h3v11H9z",
  reset: "M8 2.6V0L3.6 3.7 8 7.4V4.7a3.9 3.9 0 1 1-3.9 3.9H2A6 6 0 1 0 8 2.6z",
};

let animations: Animation[] = [];
let observer: IntersectionObserver | undefined;

function createButton(label: string) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = label;
  return button;
}

function setLabel(
  button: HTMLButtonElement,
  icon: keyof typeof icons,
  text: string,
  label: string
) {
  button.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${icons[icon]}"/></svg>`;
  button.append(text);
  button.setAttribute("aria-label", label);
  button.title = label;
}

/** Sets the clock of the moving picture. */
function setClock(animation: Animation, isRunning: boolean, time?: number) {
  const inside = animation.frame?.contentDocument;
  const root = inside?.documentElement as unknown as SVGSVGElement | undefined;
  if (!inside || !root?.pauseAnimations) return;
  if (time !== undefined) root.setCurrentTime(time);
  if (isRunning) root.unpauseAnimations();
  else root.pauseAnimations();

  // A few pictures move with CSS instead
  for (const item of inside.getAnimations?.() ?? []) {
    if (!("animationName" in item)) continue;
    if (time !== undefined) item.currentTime = time;
    if (isRunning) item.play();
    else item.pause();
  }
}

/** The moving picture, on top of the still one. */
function load(animation: Animation) {
  const { picture } = animation;
  const image = picture.querySelector("img");
  if (!image?.dataset.animation) return;

  const frame = document.createElement("object");
  frame.type = "image/svg+xml";
  frame.data = image.dataset.animation;
  frame.tabIndex = -1;
  frame.setAttribute("aria-hidden", "true");
  frame.style.aspectRatio = `${image.width} / ${image.height}`;
  const { width, height } = image.getBoundingClientRect();
  if (width && height) frame.style.aspectRatio = `${width} / ${height}`;
  frame.style.maxWidth = `${image.getAttribute("width") ?? 720}px`;

  frame.addEventListener("load", () => {
    if (animation.frame !== frame) return;
    const root = frame.contentDocument?.documentElement;
    if (!root) return showWithoutClock(animation, image);
    root.setAttribute("width", "100%");
    root.setAttribute("height", "100%");
    paintFrame(animation);
    animation.isLoaded = true;
    setClock(animation, false, 0);
    picture.classList.add("is-shown");
    update(animation);
  });
  frame.addEventListener("error", () => showWithoutClock(animation, image));

  animation.frame = frame;
  image.after(frame);
}

/** The moving picture gets the same colours as the still one. */
function paintFrame({ frame }: Animation) {
  const root = frame?.contentDocument?.documentElement;
  if (!frame || !root) return;
  if (staysOnPaper(frame.data)) frame.dataset.onPaper = "";
  else paintDrawing(root, isDarkTheme());
}

/** If a browser cannot do this, the picture still moves, without a pause. */
function showWithoutClock(animation: Animation, image: HTMLImageElement) {
  animation.frame?.remove();
  animation.frame = undefined;
  image.dataset.still ??= image.src;
  image.src = animation.isOn ? image.dataset.animation! : image.dataset.still;
}

function update(animation: Animation) {
  const { picture, play, reset, isOn, isVisible } = animation;
  const isRunning = isOn && isVisible;
  if (isRunning && !animation.frame) load(animation);
  if (animation.isLoaded) setClock(animation, isRunning);

  if (isOn) setLabel(play, "pause", "Pause", "Pause this animation");
  else setLabel(play, "play", "Play", "Play this animation");
  picture.classList.toggle("is-on", isOn);
  reset.hidden = !isOn && !animation.frame;
}

/** Back to the still picture. "Play" then begins at the start. */
function goToStart(animation: Animation) {
  const image = animation.picture.querySelector("img");
  if (image?.dataset.still) image.src = image.dataset.still;
  animation.frame?.remove();
  animation.frame = undefined;
  animation.isLoaded = false;
  animation.isOn = false;
  animation.picture.classList.remove("is-shown");
  update(animation);
}

function readChoice() {
  try {
    return localStorage.getItem("animations") === "on";
  } catch {
    return false;
  }
}

function setUp() {
  const pictures = document.querySelectorAll<HTMLElement>(
    "#article picture.animation"
  );
  observer?.disconnect();
  animations = [];
  const row = document.querySelector("#main-content > div.my-2");
  if (!pictures.length || !row || document.querySelector(".animations-button"))
    return;

  let areOn = readChoice();
  observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const animation = animations.find(item => item.picture === entry.target);
      if (!animation) continue;
      animation.isVisible = entry.isIntersecting;
      update(animation);
    }
  });

  pictures.forEach(picture => {
    const play = createButton("animation-play");
    const reset = createButton("animation-reset");
    setLabel(reset, "reset", "", "Back to the start");
    const animation: Animation = {
      picture,
      isOn: areOn,
      isVisible: false,
      isLoaded: false,
      play,
      reset,
    };
    play.addEventListener("click", () => {
      animation.isOn = !animation.isOn;
      update(animation);
    });
    reset.addEventListener("click", () => {
      goToStart(animation);
      play.focus({ preventScroll: true });
    });

    const buttons = document.createElement("span");
    buttons.className = "animation-buttons";
    buttons.append(play, reset);
    picture.append(buttons);
    animations.push(animation);
    update(animation);
    observer?.observe(picture);
  });

  // The switch for all animations, next to "Show proofs"
  const all = createButton("animations-button post-button");
  const label = () => {
    all.textContent = areOn ? "Stop animations" : "Play animations";
  };
  label();
  all.addEventListener("click", () => {
    areOn = !areOn;
    label();
    try {
      localStorage.setItem("animations", areOn ? "on" : "off");
    } catch {}
    for (const animation of animations) {
      if (!areOn) goToStart(animation);
      else {
        animation.isOn = true;
        update(animation);
      }
    }
  });
  addPostButton(all);
}

/** The buttons under the title of a post stand in one row. */
export function addPostButton(button: HTMLButtonElement) {
  const date = document.querySelector("#main-content > div.my-2");
  let row = document.querySelector(".post-buttons");
  if (!row) {
    row = document.createElement("div");
    row.className = "post-buttons";
    date?.after(row);
  }
  row.append(button);
}

document.addEventListener("astro:page-load", setUp);

new MutationObserver(() => {
  for (const animation of animations)
    if (animation.isLoaded) paintFrame(animation);
}).observe(document.documentElement, { attributeFilter: ["data-theme"] });

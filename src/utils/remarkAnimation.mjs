/**
 * Animations are still at first, and they get buttons (animations.ts).
 *
 * Nothing special has to be written for this. It works for every picture that
 * has a moving and a still version:
 *
 *   <picture>
 *     <source media="(prefers-reduced-motion: reduce)" srcset={still.src} />
 *     <img src={moving.src} alt="..." width="720" height="354" loading="lazy" />
 *   </picture>
 *
 * The page then shows the still picture and only remembers the address of the
 * moving one, which is not loaded before the reader wants to see it.
 */
export default function remarkAnimation() {
  const find = (node, test) =>
    node.children.find(child => child.attributes && test(child));
  const attribute = (node, name) =>
    node.attributes.find(item => item.name?.toLowerCase() === name);

  function visit(node) {
    for (const child of node.children ?? []) {
      if (child.name !== "picture") {
        visit(child);
        continue;
      }
      const source = find(
        child,
        item =>
          item.name === "source" &&
          /prefers-reduced-motion/.test(attribute(item, "media")?.value)
      );
      const image = find(child, item => item.name === "img");
      const still = source && attribute(source, "srcset");
      const moving = image && attribute(image, "src");
      if (!still || !moving) continue;

      image.attributes.push({ ...moving, name: "data-animation" });
      moving.value = still.value;
      child.children = child.children.filter(item => item !== source);
      child.attributes.push({
        type: "mdxJsxAttribute",
        name: "class",
        value: "animation",
      });
    }
  }

  return visit;
}

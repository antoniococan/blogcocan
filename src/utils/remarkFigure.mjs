/**
 * Captions. A paragraph in italics that starts with "Figure 3." becomes
 * a caption, and its number is set apart from the text:
 *
 *   *Figure 3. A sphere and a double cone.*
 */
export default function remarkFigure() {
  return tree => {
    for (const node of tree.children) {
      if (node.type !== "paragraph" || node.children.length !== 1) continue;

      const [caption] = node.children;
      const first = caption.children?.[0];
      if (caption.type !== "emphasis" || first?.type !== "text") continue;

      const match = first.value.match(/^(Figure \d+\.)\s*/);
      if (!match) continue;

      first.value = " " + first.value.slice(match[0].length);
      node.data = { hProperties: { className: ["figure-caption"] } };
      node.children.unshift({
        type: "strong",
        children: [{ type: "text", value: match[1] }],
      });
    }
  };
}

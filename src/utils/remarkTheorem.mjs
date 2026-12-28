import {
  boxLink,
  boxNames,
  createCounter,
  postOf,
  resolve,
} from "./references.mjs";

function source(node) {
  return (node.value ?? "") + (node.children ?? []).map(source).join("");
}

/** The picture of a caption: the block before it. */
function pictureOf(node) {
  if (node?.type === "mdxJsxFlowElement") {
    const get = (element, name) => {
      const value = element?.attributes?.find(a => a.name === name)?.value;
      return typeof value === "string" ? value : value?.value;
    };
    const image =
      node.name === "img"
        ? node
        : node.children.find(child => child.name === "img");
    return { source: get(image, "src"), id: get(node, "id") };
  }
  const image = node?.children?.[0];
  return image?.type === "image" ? { source: image.url } : null;
}

/**
 * Boxes, captions and references. How to write them: see references.mjs.
 */
export default function remarkTheorem() {
  return (tree, file) => {
    const counter = createCounter();
    const post = postOf(file.path);
    const references = [];

    // Captions: a paragraph in italics that starts with "Figure."
    tree.children.forEach((node, index) => {
      if (node.type !== "paragraph" || node.children.length !== 1) return;
      const [caption] = node.children;
      const first = caption.children?.[0];
      const start =
        caption.type === "emphasis" &&
        first?.type === "text" &&
        first.value.match(/^Figure( \d+)?\.\s+/);
      if (!start) return;

      const above = tree.children[index - 1];
      const picture = pictureOf(above);
      const figure = counter.addFigure(picture?.source, picture?.id);

      first.value = " " + first.value.slice(start[0].length);
      node.data = { hProperties: { className: ["figure-caption"] } };
      node.children.unshift({
        type: "strong",
        children: [{ type: "text", value: `${figure.name}.` }],
      });
      node.children.push(boxLink(figure));

      if (!picture) node.data.hProperties.id = figure.id;
      else if (above.type !== "mdxJsxFlowElement")
        above.data = { hProperties: { id: figure.id } };
      else if (!picture.id)
        above.attributes.push({
          type: "mdxJsxAttribute",
          name: "id",
          value: figure.id,
        });
    });

    function visit(node) {
      if (!node.children) return;

      for (const child of node.children) {
        // The "#" of a box has data already, and it is not a reference
        if (child.type === "link" && !child.data) references.push(child);

        const isBox = child.name in boxNames;
        const isProof = child.name === "proof";
        const isTakeaway = child.name === "takeaway";

        if (
          child.type === "containerDirective" &&
          (isBox || isProof || isTakeaway)
        ) {
          const title = child.attributes?.title;
          const box = isBox
            ? counter.addBox(child.name, child.attributes?.id, title)
            : null;
          const name = box?.name ?? (isProof ? "Proof" : "Key takeaway");

          child.data = child.data || {};
          child.data.hName = "div";
          child.data.hProperties = {
            className: ["theorem-env", `theorem-${child.name}`],
          };

          // Some proofs already end with a hand-typed mark
          if (isProof && !/□|∎|\\(black)?square/.test(source(child))) {
            child.data.hProperties.className.push("theorem-qed");
          }

          const headingLine = {
            type: "paragraph",
            children: [
              {
                type: "strong",
                children: [
                  {
                    type: "text",
                    value: `${name}${title ? ` (${title})` : ""}`,
                  },
                ],
              },
            ],
          };
          child.children.unshift(headingLine);

          if (box) {
            child.data.hProperties.id = box.id;
            headingLine.children.push(boxLink(box));
          }
        }

        visit(child);
      }
    }

    visit(tree);

    // A reference that leads nowhere stops the build (checkReferences), so
    // here it only matters for drafts and while writing.
    for (const link of references) {
      const place = resolve(link.url, post, counter.names);
      if (!place) continue;
      if (place.url) link.url = place.url;
      // A reference to a box shows it in a small card (boxPreview.ts)
      if (place.isBox) link.data = { hProperties: { className: ["box-ref"] } };
      if (!link.children.length)
        link.children = [{ type: "text", value: place.text ?? "??" }];
    }
  };
}

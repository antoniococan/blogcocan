const environments = {
  theorem: "Theorem",
  lemma: "Lemma",
  corollary: "Corollary",
  proposition: "Proposition",
  definition: "Definition",
  example: "Example",
  examples: "Examples",
  remark: "Remark",
  conjecture: "Conjecture",
};

function source(node) {
  return (node.value ?? "") + (node.children ?? []).map(source).join("");
}

export default function remarkTheorem() {
  return tree => {
    let counter = 0;
    let exerciseCounter = 0;

    function visit(node) {
      if (!node.children) return;

      for (const child of node.children) {
        const isExercise = child.name === "exercise";
        const isProof = child.name === "proof";
        const isTakeaway = child.name === "takeaway";

        if (
          child.type === "containerDirective" &&
          (environments[child.name] || isExercise || isProof || isTakeaway)
        ) {
          const number =
            isProof || isTakeaway
              ? null
              : isExercise
                ? ++exerciseCounter
                : ++counter;

          const name = isProof
            ? "Proof"
            : isTakeaway
              ? "Key takeaway"
              : isExercise
                ? "Exercise"
                : environments[child.name];

          const title = child.attributes?.title;

          child.data = child.data || {};
          child.data.hName = "div";
          child.data.hProperties = {
            className: ["theorem-env", `theorem-${child.name}`],
          };

          // Some proofs already end with a hand-typed mark
          if (isProof && !/□|∎|\\(black)?square/.test(source(child))) {
            child.data.hProperties.className.push("theorem-qed");
          }

          const heading =
            isProof || isTakeaway
              ? `${name}${title ? ` (${title})` : ""}`
              : `${name} ${number}${title ? ` (${title})` : ""}`;

          child.children.unshift({
            type: "paragraph",
            children: [
              {
                type: "strong",
                children: [
                  {
                    type: "text",
                    value: heading,
                  },
                ],
              },
            ],
          });
        }

        visit(child);
      }
    }

    visit(tree);
  };
}

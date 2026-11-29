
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

export default function remarkTheorem() {
  return (tree) => {
    let counter = 0;
    let exerciseCounter = 0;

    function visit(node) {
      if (!node.children) return;

      for (const child of node.children) {
        const isExercise = child.name === "exercise";

        if (
          child.type === "containerDirective" &&
          (environments[child.name] || isExercise)
        ) {
          const number = isExercise
            ? ++exerciseCounter
            : ++counter;

          const name = isExercise
            ? "Exercise"
            : environments[child.name];

          const title = child.attributes?.title;

          child.data = child.data || {};
          child.data.hName = "div";
          child.data.hProperties = {
            className: [
              "theorem-env",
              `theorem-${child.name}`,
            ],
          };

          const heading = `${name} ${number}${
            title ? ` (${title})` : ""
          }`;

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

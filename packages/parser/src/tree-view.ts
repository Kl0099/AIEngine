type TreeNode = {
  [key: string]: TreeNode | null;
};

export function generateTree(
  paths: string[]
) {

  const tree: TreeNode = {};

  for (const filePath of paths) {

    const parts =
      filePath.split(/[/\\]/);

    let current = tree;

    for (
      let i = 0;
      i < parts.length;
      i++
    ) {

      const part =
        parts[i];

      if (
        !current[part]
      ) {

        current[part] =
          i ===
          parts.length - 1
            ? null
            : {};

      }

      current =
        current[
          part
        ] as TreeNode;
    }
  }

  return tree;
}

export function printTree(
  node: TreeNode,
  prefix = ""
) {

  const entries =
    Object.entries(node);

  entries.forEach(
    (
      [name, child],
      index
    ) => {

      const isLast =
        index ===
        entries.length - 1;

      console.log(

        prefix +

        (
          isLast
            ? "└── "
            : "├── "
        ) +

        name

      );

      if (child) {

        printTree(

          child,

          prefix +

          (
            isLast
              ? "    "
              : "│   "
          )

        );

      }

    }
  );

}

export function treeToString(
  node: TreeNode,
  prefix = ""
): string {

  let output = "";

  const entries =
    Object.entries(node);

  entries.forEach(
    (
      [name, child],
      index
    ) => {

      const isLast =
        index ===
        entries.length - 1;

      output +=

        prefix +

        (
          isLast
            ? "└── "
            : "├── "
        ) +

        name +

        "\n";

      if (child) {

        output +=
          treeToString(

            child,

            prefix +

            (
              isLast
                ? "    "
                : "│   "
            )

          );

      }

    }
  );

  return output;
}
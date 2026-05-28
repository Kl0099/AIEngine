export function buildComponentTree(
  graph: any
) {

  const tree: Record<
    string,
    string[]
  > = {};

  for (const edge of graph.edges) {

    if (
      edge.to.includes(
        "Components"
      )
    ) {

      if (
        !tree[edge.from]
      ) {
        tree[edge.from] = [];
      }

      tree[edge.from].push(
        edge.to
      );
    }
  }

  return tree;
}

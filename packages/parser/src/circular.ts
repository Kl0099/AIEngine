
import type {
  RepositoryGraph
} from "./graph-builder.js";

export function detectCircularDependencies(
  graph: RepositoryGraph
) {

  const visited =
    new Set<string>();

  const stack =
    new Set<string>();

  const cycles: string[][] =
    [];

  const adjacency =
    new Map<
      string,
      string[]
    >();

  // build adjacency list
  for (const edge of graph.edges) {

    if (
      !adjacency.has(
        edge.from
      )
    ) {
      adjacency.set(
        edge.from,
        []
      );
    }

    adjacency
      .get(edge.from)!
      .push(edge.to);
  }

  function dfs(
    node: string,
    path: string[]
  ) {

    if (
      stack.has(node)
    ) {

      const cycleStart =
        path.indexOf(node);

      cycles.push(
        path.slice(cycleStart)
      );

      return;
    }

    if (
      visited.has(node)
    ) {
      return;
    }

    visited.add(node);

    stack.add(node);

    const neighbors =
      adjacency.get(node) || [];

    for (const neighbor of neighbors) {

      dfs(
        neighbor,
        [
          ...path,
          neighbor
        ]
      );
    }

    stack.delete(node);
  }

  for (const node of graph.nodes) {

    dfs(node.id, [node.id]);

  }

  return cycles;
}

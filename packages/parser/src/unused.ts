import type {
  RepositoryGraph
} from "./graph-builder.js";

export function findUnusedFiles(
  graph: RepositoryGraph
) {

  const imported =
    new Set<string>();

  for (const edge of graph.edges) {

    imported.add(edge.to);

  }

  return graph.nodes.filter(
    (node) =>
      !imported.has(node.id)
  );
}

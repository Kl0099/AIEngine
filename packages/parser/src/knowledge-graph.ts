export type GraphNode = {
  id: string;
  path: string;
  language: string;

  entities: {
    functions: string[];
    classes: string[];
    components: string[];
  };

  imports: string[];
};

export type GraphEdge = {
  from: string;
  to: string;
  type: "imports";
};

export type KnowledgeGraph = {
  nodes: GraphNode[];
  edges: GraphEdge[];
};

export function createKnowledgeGraph(
  files: any[],
  allEntities: any[],
  allImports: any[]
): KnowledgeGraph {

  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];

  for (const file of files) {

    const fileEntities =
      allEntities.filter(
        (e) => e.file === file.relativePath
      );

    const fileImports =
      allImports.filter(
        (i) => i.file === file.relativePath
      );

    nodes.push({
      id: file.relativePath,

      path: file.relativePath,

      language: file.language,

      entities: {
        functions:
          fileEntities
            .filter(
              (e) =>
                e.type === "function"
            )
            .map((e) => e.name),

        classes:
          fileEntities
            .filter(
              (e) =>
                e.type === "class"
            )
            .map((e) => e.name),

        components:
          fileEntities
            .filter(
              (e) =>
                e.type === "component"
            )
            .map((e) => e.name),
      },

      imports:
        fileImports.map(
          (i) => i.target
        ),
    });

    for (const imp of fileImports) {
      edges.push({
        from: file.relativePath,
        to: imp.target,
        type: "imports",
      });
    }
  }

  return {
    nodes,
    edges,
  };
}
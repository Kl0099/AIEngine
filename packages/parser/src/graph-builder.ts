
import path from "path";

export interface GraphNode {
  id: string;
  path: string;
}

export interface GraphEdge {
  from: string;
  to: string;
  type: "imports";
}

export interface RepositoryGraph {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

const EXTENSIONS = [
  ".js",
  ".jsx",
  ".ts",
  ".tsx"
];

function resolveImportPath(
  currentFile: string,
  importPath: string,
  allFiles: string[]
) {
  // external package
  if (
    !importPath.startsWith(".")
  ) {
    return null;
  }

  const currentDir =
    path.dirname(currentFile);

  const absoluteImport =
    path.normalize(
      path.join(
        currentDir,
        importPath
      )
    );

  // direct file check
  for (const ext of EXTENSIONS) {

    const fullPath =
      normalizePath(path.normalize(
        absoluteImport + ext
      ));

    if (
      allFiles.includes(fullPath)
    ) {
      return fullPath;
    }
  }

  // index file check
  for (const ext of EXTENSIONS) {

    const indexPath =
      normalizePath(path.normalize(
        path.join(
          absoluteImport,
          `index${ext}`
        )
      ));

    if (
      allFiles.includes(indexPath)
    ) {
      return indexPath;
    }
  }

  return null;
}
function normalizePath(
  filePath: string
) {
  return filePath.replace(
    /\\/g,
    "/"
  );
}
export function buildRepositoryGraph(
  files: {
    relativePath: string;
    imports: {
      source: string;
    }[];
  }[]
): RepositoryGraph {

  const nodes: GraphNode[] = [];

  const edges: GraphEdge[] = [];

  const allPaths =
    files.map(
      (f) =>
        path.normalize(
          f.relativePath
        )
    );

  // CREATE NODES
  for (const file of files) {

    nodes.push({
      id: normalizePath(path.normalize(
        file.relativePath
      )),
      path: normalizePath(path.normalize(
        file.relativePath
      ))
    });

  }

  // CREATE EDGES
  for (const file of files) {

    for (const imp of file.imports) {

      // ONLY LOCAL IMPORTS
      if (
        imp.source.startsWith(".")
      ) {

        const resolved =
          resolveImportPath(
            file.relativePath,
            imp.source,
            allPaths
          );

        edges.push({
          from: normalizePath(path.normalize(
            file.relativePath
          )),

          to:
            resolved ||
            imp.source,

          type: "imports"
        });

      }
    }
  }

  return {
    nodes,
    edges
  };
}


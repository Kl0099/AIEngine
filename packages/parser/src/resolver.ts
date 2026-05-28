import path from "path";
import fs from "fs";

const EXTENSIONS = [
  ".js",
  ".jsx",
  ".ts",
  ".tsx"
];

export function resolveImportPath(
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

  let absoluteImport =
    path.normalize(
      path.join(
        currentDir,
        importPath
      )
    );

  // direct file check
  for (const ext of EXTENSIONS) {
    const fullPath =
      absoluteImport + ext;

    if (
      allFiles.includes(fullPath)
    ) {
      return fullPath;
    }
  }

  // index file check
  for (const ext of EXTENSIONS) {
    const indexPath =
      path.join(
        absoluteImport,
        `index${ext}`
      );

    if (
      allFiles.includes(indexPath)
    ) {
      return indexPath;
    }
  }

  return null;
}
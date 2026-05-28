import Parser from "tree-sitter";

export interface ImportEntity {
  type: "import";
  source: string;
}

export interface ExportEntity {
  type: "export";
  name: string;
}

export function extractDependencies(
  tree: Parser.Tree
) {
  const imports: ImportEntity[] = [];

  const exports: ExportEntity[] = [];

  function walk(node: Parser.SyntaxNode) {

    // IMPORTS
    if (
      node.type === "import_statement"
    ) {

      const sourceNode =
        node.childForFieldName(
          "source"
        );

      if (sourceNode) {
        imports.push({
          type: "import",
          source: sourceNode.text
            .replace(/['"]/g, "")
        });
      }
    }

    // EXPORTS
    if (
      node.type === "export_statement"
    ) {

      const text = node.text;

      const match =
        text.match(
          /export\s+(?:default\s+)?(?:function|class|const|let|var)?\s*([A-Za-z0-9_]+)/,
        );

      if (match) {
        exports.push({
          type: "export",
          name: match[1]
        });
      }
    }

    for (const child of node.children) {
      walk(child);
    }
  }

  walk(tree.rootNode);

  return {
    imports,
    exports
  };
}
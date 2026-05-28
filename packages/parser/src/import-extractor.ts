import Parser from "tree-sitter";

export function extractImports(
  tree: Parser.Tree,
  grammar: any
) {

  const query = new Parser.Query(
    grammar,
    `
    (import_statement
      source: (string) @import.source
    )
    `
  );

  const captures =
    query.captures(
      tree.rootNode
    );

  const imports = [];

  for (const capture of captures) {

    const text =
      capture.node.text
        .replace(/['"]/g, "");

    imports.push({
      type: "import",

      target: text,

      startRow:
        capture.node.startPosition.row,

      endRow:
        capture.node.endPosition.row,
    });

  }

  return imports;
}
import Parser from "tree-sitter";

export function extractEntities(
  tree: Parser.Tree,
  grammar: any,
  queryStrings: string[]
) {
  const entities: any[] = [];

  for (const queryString of queryStrings) {
    try {
      const query = new Parser.Query(
        grammar,
        queryString
      );

      const matches = query.matches(
        tree.rootNode
      );

      for (const match of matches) {
        const entity: any = {};

        for (const capture of match.captures) {
          if (
            capture.name.endsWith(".name")
          ) {
            entity.name =
              capture.node.text;
          }

          if (
            capture.name.endsWith(".def")
          ) {
            entity.type =
              capture.name.replace(
                ".def",
                ""
              );

            entity.startRow =
              capture.node.startPosition.row;

            entity.endRow =
              capture.node.endPosition.row;
          }
        }

        if (entity.name) {
          entities.push(entity);
        }
      }

    } catch (err) {
      console.log(
        "QUERY FAILED"
      );
    }
  }

  return entities;
}
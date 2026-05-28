import fs from "fs/promises";
import parser from "@babel/parser";
import traverse from "@babel/traverse";

export async function chunkFile(filePath) {
  const code = await fs.readFile(filePath, "utf-8");

  const ast = parser.parse(code, {
    sourceType: "module",
    plugins: ["jsx"],
  });

  const chunks = [];

  traverse.default(ast, {

    // FUNCTIONS
    FunctionDeclaration(path) {
      chunks.push({
        type: "function",
        name: path.node.id?.name || "anonymous",
        code: code.slice(path.node.start, path.node.end),
        file: filePath,
      });
    },

    // VARIABLE FUNCTIONS
    VariableDeclarator(path) {
      if (
        path.node.init &&
        (
          path.node.init.type === "ArrowFunctionExpression" ||
          path.node.init.type === "FunctionExpression"
        )
      ) {
        chunks.push({
          type: "function",
          name: path.node.id.name,
          code: code.slice(path.node.start, path.node.end),
          file: filePath,
        });
      }
    },

  });

  return chunks;
}
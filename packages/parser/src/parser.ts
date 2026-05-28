import Parser from "tree-sitter";

import JavaScript from "tree-sitter-javascript";

import TypeScript from "tree-sitter-typescript";

import Python from "tree-sitter-python";

const parsers = new Map();

function createParser(language: any) {
  const parser = new Parser();

  parser.setLanguage(language);

  return parser;
}

parsers.set(
  "javascript",
  createParser(JavaScript)
);

parsers.set(
  "typescript",
  createParser(
    TypeScript.typescript
  )
);

parsers.set(
  "tsx",
  createParser(TypeScript.tsx)
);

parsers.set(
  "python",
  createParser(Python)
);

export function parseCode(
  code: string,
  language: string
) {
  const parser =
    parsers.get(language);

  if (!parser) {
    throw new Error(
      `Unsupported language: ${language}`
    );
  }

  return parser.parse(code);
}

export function getLanguageGrammar(
  language: string
) {
  switch (language) {
    case "javascript":
      return JavaScript;

    case "typescript":
      return TypeScript.typescript;

    case "tsx":
      return TypeScript.tsx;

    case "python":
      return Python;

    default:
      return null;
  }
}
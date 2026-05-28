import { trimContext } from "./context-trimmer.js";

export function assembleContext(
  results: any[]
) {

  let context = "";

  for (const result of results) {

    context += `
====================================
FILE:
${result.file}

TYPE:
${result.type}

NAME:
${result.name}

CODE:
${trimContext(result.code)}

====================================
`;
  }

  return context;
}
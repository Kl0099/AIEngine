	// src/ai/context-assembler.ts

export function assembleContext(results: any[]) {
  let context = "";

  for (const result of results) {
    context += `
====================================
FILE: ${result.file}

TYPE: ${result.type}

NAME: ${result.name}

CODE:
${result.code}

====================================
`;
  }

  return context;
}
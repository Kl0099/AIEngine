import crypto from "crypto";

export interface CodeChunk {
  id: string;

  file: string;

  type: string;

  name: string;

  code: string;

  searchText: string;

  startLine: number;

  endLine: number;
}

function compressCode(code: string) {
  return (
    code

      // remove large classNames
      .replace(/className=".*?"/gs, 'className=""')

      // remove extra blank lines
      .replace(/\n\s*\n/g, "\n")

      // limit size
      .slice(0, 3000)

      .trim()
  );
}

export function chunkCode(
  filePath: string,
  code: string,
  entities: any[],
): CodeChunk[] {
  const lines = code.split("\n");

  const chunks: CodeChunk[] = [];

  for (const entity of entities) {
    const snippet = lines.slice(entity.startRow, entity.endRow + 1).join("\n");

    // LOGIC DETECTION
    const logicKeywords = [
      "fetch",
      "axios",
      "await",
      "async",
      "login",
      "auth",
      "signup",
      "password",
      "jwt",
      "token",
      "session",
      "navigate",
      "submit",
      "handleSubmit",
      "api",
      "request",
      "response",
      "useEffect",
      "mutation",
      "query",
    ];

    const isLogicHeavy = logicKeywords.some((keyword) =>
      snippet.toLowerCase().includes(keyword.toLowerCase()),
    );

    // SMALLER CHUNKS FOR UI
    let finalCode = snippet;

    if (!isLogicHeavy && snippet.length > 1200) {
      finalCode = snippet.slice(0, 1200);
    }

    chunks.push({
      id: crypto.randomUUID(),

      file: filePath,

      type: entity.type,

      name: entity.name || "anonymous",

      code: compressCode(finalCode),

      searchText: `
${entity.name || "anonymous"}
${entity.type}
${filePath}

${compressCode(finalCode)}
`,

      startLine: entity.startRow,

      endLine: entity.endRow,
    });
  }

  return chunks;
}

// src/indexing/index-repository.ts

import fs from "fs/promises";

import {
  loadHashes,
  saveHashes,
  hashFile,
} from "./hash-manager.js";

import { scanRepository } from "../scanner.js";

import { parseCode } from "../parser.js";

import { queries } from "../queries.js";

import { extractEntities } from "../extractor.js";

import { chunkCode } from "../chunker.js";

import {
  generateEmbedding,
} from "../embedder.js";

import {
  storeEmbedding,
} from "../vector-db.js";

import {
  getLanguageGrammar,
} from "../parser.js";

export async function indexRepository(repoPath: string) {
  const hashes = await loadHashes();

  const files = await scanRepository(repoPath);

  let changed = 0;

  for (const file of files) {
    try {
      const code = await fs.readFile(
        file.absolutePath,
        "utf8"
      );

      const currentHash = await hashFile(code);

      if (
        hashes[file.relativePath] === currentHash
      ) {
        console.log("SKIPPED:", file.relativePath);
        continue;
      }

      console.log("INDEXING:", file.relativePath);

      const tree = parseCode(code, file.language);

      const grammar = getLanguageGrammar(
        file.language
      );

      if (!grammar) continue;

      const entities = extractEntities(
        tree,
        grammar,
        queries[file.language]
      );

      const chunks = chunkCode(
        file.relativePath,
        code,
        entities
      );

      for (const chunk of chunks) {
        const embeddingText = `
FILE:
${chunk.file}

TYPE:
${chunk.type}

NAME:
${chunk.name}

CODE:
${chunk.code.slice(0, 1500)}
`;

        const embedding =
          await generateEmbedding(embeddingText);

        await storeEmbedding({
          ...chunk,
          embedding,
        });

        console.log("EMBEDDED:", chunk.name);
      }

      hashes[file.relativePath] = currentHash;

      changed++;
    } catch (err) {
      console.log("FAILED:", file.relativePath);
    }
  }

  await saveHashes(hashes);

  console.log(`
INDEXING COMPLETE
Changed Files: ${changed}
`);
}
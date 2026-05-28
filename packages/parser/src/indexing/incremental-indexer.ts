// src/indexing/incremental-indexer.ts

import { indexRepository } from "./index-repository.js";

export async function incrementalIndex(
  repoPath: string
) {
  console.log(
    "\nRUNNING INCREMENTAL INDEXER...\n"
  );

  await indexRepository(repoPath);
}
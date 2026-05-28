// src/cli/index.ts

import { cloneRepository } from "../cloner.js";

import { initVectorDB } from "../vector-db.js";

import { indexRepository } from "../indexing/index-repository.js";

// const REPO =
// "https://github.com/vercel/next.js";

// const REPO =
// "https://github.com/Kl0099/Smart_Hospital_Management_System.git";

const REPO =
  "https://github.com/Kl0099/Paytmwallate.git";

async function run() {
  console.log("\nCLONING REPOSITORY...\n");

  const repoPath = await cloneRepository(REPO);

  console.log("REPO PATH:", repoPath);

  console.log("\nINITIALIZING VECTOR DB...\n");

  await initVectorDB();

  console.log("\nSTARTING INDEXING...\n");

  await indexRepository(repoPath);

  console.log("\nINDEXING FINISHED\n");
}

run();
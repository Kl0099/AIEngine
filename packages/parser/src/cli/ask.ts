// src/cli/ask.ts

import { retrieveRelevantCode as retrieve } from "../retrieval/retriever.js";

import { assembleContext } from "../ai/context-assembler.js";

import { summarizeCodebase } from "../ai/summarizer.js";

const query =
  process.argv.slice(2).join(" ");

async function run() {
  console.log("\nQUESTION:", query);

  const results = await retrieve(query);

  const context =
    assembleContext(results);

  console.log("\nGENERATING SUMMARY...\n");

  const summary =
    await summarizeCodebase(
      query,
      context
    );

  console.log(summary);
}

run();
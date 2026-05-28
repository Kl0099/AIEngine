import fs from "fs/promises";

import { cloneRepository } from "../../../packages/parser/src/cloner.js";

import { detectCircularDependencies } from "../../../packages/parser/src/circular.js";

import { scanRepository as scanFiles } from "../../../packages/parser/src/scanner.js";
import {
  generateTree,
  printTree,
  treeToString,
} from "../../../packages/parser/src/tree-view.js";
import { generateHtmlReport } from "../../../packages/parser/src/report-generator.js";
import { parseCode } from "../../../packages/parser/src/parser.js";

import { queries } from "../../../packages/parser/src/queries.js";

import { extractEntities } from "../../../packages/parser/src/extractor.js";

import { getLanguageGrammar } from "../../../packages/parser/src/parser.js";
import { extractDependencies } from "../../../packages/parser/src/dependency-extractor.js";
import { buildRepositoryGraph } from "../../../packages/parser/src/graph-builder.js";
import { extractImports } from "../../../packages/parser/src/import-extractor.js";
import { findUnusedFiles } from "../../../packages/parser/src/unused.js";
import { buildComponentTree } from "../../../packages/parser/src/component-tree.js";
import { chunkCode } from "../../../packages/parser/src/chunker.js";
import { extractRoutes } from "../../../packages/parser/src/routes.js";
import { generateEmbedding } from "../../../packages/parser/src/embedder.js";
import { assembleContext } from "../../../packages/parser/src/context-assembler.js";
import {
  initVectorDB,
  storeEmbedding,
} from "../../../packages/parser/src/vector-db.js";
import { retrieveRelevantCode } from "../../../packages/parser/src/retrieval/retriever.js";
import { rerankResults } from "../../../packages/parser/src/retrieval/reranker.js";
import { hybridSearch } from "../../../packages/parser/src/retrieval/hybrid-search.js";
import { summarizeCodebase } from "../../../packages/parser/src/ai/summarizer.js";

// const REPO =
//   "https://github.com/vercel/next.js";
// const REPO = "https://github.com/Kl0099/Smart_Hospital_Management_System.git";
const REPO = "https://github.com/Kl0099/Paytmwallate.git";

async function main() {
  const repoPath = await cloneRepository(REPO);
  const table = await initVectorDB();

  // ADD THIS:
  console.log("Vector DB initialized");
  console.log("Table exists:", table ? "YES" : "NO");
  console.log("Attempting to read existing data...");
  // console.log("Existing records in DB:", allData.length);

  console.log("Cloned:", repoPath);

  const files = await scanFiles(repoPath);

  console.log("Files Found:", files.length);

  const tree = generateTree(files.map((f) => f.relativePath));

  console.log("\n");

  printTree(tree); // if you want to see file and folder structure

  const graphFiles: any[] = [];
  const allEntities: any[] = [];
  const allImports: any[] = [];
  const analyzedFiles: any[] = [];
  const allChunks: any[] = [];
  const embeddedChunks: any[] = [];

  // Process in batches to avoid memory issues
  const BATCH_SIZE = 50;

  for (let i = 0; i < files.length; i += BATCH_SIZE) {
    const batch = files.slice(i, i + BATCH_SIZE);

    for (const file of batch) {
      try {
        const code = await fs.readFile(file.absolutePath, "utf8");

        const tree = parseCode(code, file.language);

        const deps = extractDependencies(tree);

        graphFiles.push({
          relativePath: file.relativePath,
          imports: deps.imports,
        });

        const grammar = getLanguageGrammar(file.language);

        const imports = extractImports(tree, grammar);

        const routes = extractRoutes(code);

        if (
          grammar &&
          (file.language === "javascript" ||
            file.language === "typescript" ||
            file.language === "tsx")
        ) {
          const queryList = queries[file.language];

          const entities = extractEntities(tree, grammar, queryList);

          const chunks = chunkCode(file.relativePath, code, entities);

          allChunks.push(...chunks);

          for (const chunk of chunks) {
            const relatedImports = imports.map((i: any) => i.source);

            const embeddingText = `
FILE:
${chunk.file}

TYPE:
${chunk.type}

NAME:
${chunk.name}

SEARCH_CONTEXT:
${chunk.searchText}

IMPORTS:
${relatedImports.join(", ")}

CODE:
${chunk.code.slice(0, 1500)}
`;

            const embedding = await generateEmbedding(embeddingText);

            const embeddedChunk = {
              ...chunk,
              imports: relatedImports,
              embedding,
            };

            embeddedChunks.push(embeddedChunk);

            await storeEmbedding(embeddedChunk);

            console.log("EMBEDDED:", chunk.name);
          }

          for (const entity of entities) {
            allEntities.push({
              ...entity,
              file: file.relativePath,
            });
          }

          for (const imp of imports) {
            allImports.push({
              ...imp,
              file: file.relativePath,
            });
          }

          analyzedFiles.push({
            relativePath: file.relativePath,

            imports,

            routes,

            entities,
          });
        }
      } catch (err) {
        console.log("FAILED:", file.relativePath);

        console.error(err);
      }
    }

    console.log(
      `Processed ${Math.min(i + BATCH_SIZE, files.length)} / ${files.length}`,
    );
  }

  // graph
  const graph = buildRepositoryGraph(graphFiles);

  // console.log("\nGRAPH:");

  // console.dir(graph, { depth: null });

  // component tree
  const componentTree = buildComponentTree(graph);

  // console.log("\nCOMPONENT TREE:");

  // console.dir(componentTree, { depth: null });

  // ALl routes

  // console.log("\n ALL ROUTES:");

  // for (const file of analyzedFiles) {
  //   if (file.routes.length > 0) {
  //     console.log("\nFILE:", file.relativePath);

  //     console.dir(file.routes, { depth: null });
  //   }
  // }

  // circular cycle
  const cycles = detectCircularDependencies(graph);

  // console.log("\nCIRCULAR DEPENDENCIES:\n");

  // console.dir(cycles, { depth: null });

  // un used file detector
  const unused = findUnusedFiles(graph);

  // console.log("\nUNUSED FILES:\n");

  // console.dir(unused, { depth: null });

  // generating html file insted of console.log

  await generateHtmlReport({
    imp: {
      TotalFiles: `Total files : ${files.length}`,
      TotalEntities: `Total entities : ${allEntities.length}`,
      TotalImports: `Total imports : ${allImports.length}`,
      TotalGraphNodes: `Total graph nodes : ${graph.nodes.length}`,
      TotalGraphEdges: `Total graph edges : ${graph.edges.length}`,
      TotalCircularDependencies: `Total circular dependencies : ${cycles.length}`,
      TotalUnusedFiles: `Total unused files : ${unused.length}`,
    },

    // repository folder structure
    tree: treeToString(tree),
    chunks: allChunks,

    // complete graph
    graph,

    // component hierarchy
    components: componentTree,

    // all routes
    routes: analyzedFiles.flatMap((f) => ({
      file: f.relativePath,
      routes: f.routes,
    })),

    // all entities
    entities: allEntities,

    // all imports
    imports: allImports,

    // circular dependencies
    circularDependencies: cycles,

    // unused files
    unusedFiles: unused,

    // analyzed files full info
    analyzedFiles,

    // raw graph files
    graphFiles,
    //embeded chunks
    embeddedChunks,
  });

  // let results = await retrieveRelevantCode("How does authentication work?");
  let results = await retrieveRelevantCode("How does authentication work?");

  results = hybridSearch("How does authentication work?", results);

  results = rerankResults(results);

  console.log("\nAI RETRIEVAL RESULTS:\n");

  const seen = new Set();
  console.log("res : ", results);

  for (const result of results) {
    const key = `${result.file}-${result.name}`;

    if (seen.has(key)) {
      continue;
    }

    seen.add(key);

    console.log("\n================");

    console.log("FILE:", result.file);

    console.log("TYPE:", result.type);

    console.log("NAME:", result.name);

    console.log("DISTANCE:", result._distance);

    console.log("\nCODE:\n");

    console.log(result.code.slice(0, 300));
  }

  const context = assembleContext(results);

console.log("\nAI CONTEXT:\n");

console.log(context);

console.log("\nGENERATING SUMMARY...\n");

const summary =
  await summarizeCodebase(
    "How does authentication work?",
    context
  );

console.log("\nAI SUMMARY:\n");

console.log(summary);
}

main();

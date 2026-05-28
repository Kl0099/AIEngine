import * as lancedb from "@lancedb/lancedb";

let db: any;
let table: any;

export async function initVectorDB() {
  db = await lancedb.connect("./.lancedb");

  try {
    // Try to open existing table
    table = await db.openTable("repo_chunks");
    console.log(
      "✅ Opened existing table with",
      await table.countRows(),
      "rows",
    );
  } catch (err) {
    console.log("Creating new table...");
    // Only create if doesn't exist
    table = await db.createTable("repo_chunks", [
      {
        id: "init",
        file: "init",
        type: "init",
        name: "init",
        code: "init",
        searchText: "init",
        embedding: Array(768).fill(0),
      },
    ]);

    await table.delete("id='init'");
    console.log("✅ Created new table");
  }

  return table;
}

export async function storeEmbedding(chunk: any) {
  if (!table) {
    throw new Error("Vector DB not initialized");
  }

  await table.add([
    {
      id: chunk.id,
      file: chunk.file,
      type: chunk.type,
      name: chunk.name,
      code: chunk.code,
      searchText: chunk.searchText,
      embedding: chunk.embedding,
    },
  ]);
}

export async function searchSimilarCode(
  embedding: number[],
  query: string,
  limit = 5,
) {
  const vectorResults = await table.search(embedding).limit(20).toArray();

  const keywords = query.toLowerCase().split(" ");
  console.log("Raw vector results:", vectorResults.length);

  const rescored = vectorResults.map((item: any) => {
    let keywordScore = 0;
    let penalty = 0;

    // Enhanced generic component detection
    const genericComponents = [
      "button",
      "switch",
      "modal",
      "card",
      "input",
      "label",
      "checkbox",
      "radio",
      "dropdown",
      "table",
      "list",
      "grid",
      "container",
      "wrapper",
      "header",
      "footer",
      "navbar",
      "sidebar",
      "layout",
      "section",
    ];

    const itemName = item.name.toLowerCase();

    // Strong penalty for pure generic components
    // These are UI framework components without business logic
    if (genericComponents.includes(itemName)) {
      penalty = 500; // Increased from 150
    }

    // Slight bonus if query explicitly mentions the component type
    // e.g., searching for "button" shouldn't penalize Button component
    if (query.toLowerCase().includes(itemName)) {
      penalty = Math.max(0, penalty - 250);
    }

    const searchable = `
      ${item.file}
      ${item.name}
      ${item.type}
      ${item.code}
    `.toLowerCase();

    // Improved keyword scoring
    for (const keyword of keywords) {
      // Count total occurrences
      const hitCount = (searchable.match(new RegExp(keyword, "g")) || [])
        .length;

      if (hitCount > 0) {
        // First hit: 100pts, each additional hit: +50pts (capped at 400)
        keywordScore += Math.min(100 + (hitCount - 1) * 50, 400);
      }
    }

    // Final hybrid score:
    // keywordScore: 0-400 (keyword relevance)
    // _distance: 0-1 (vector distance)
    // penalty: 0-500 (generic component penalty)
    // const hybridScore = keywordScore - item._distance * 100 - penalty;
    const normalizedDistance = item._distance / 1000;

    const hybridScore = keywordScore - normalizedDistance * 100 - penalty;

    return {
      ...item,
      keywordScore,
      penalty,
      hybridScore,
    };
  });

  rescored.sort((a: any, b: any) => b.hybridScore - a.hybridScore);

  // Enhanced filtering with stricter thresholds for generic components
  const filtered = rescored.filter((item: any) => {
    const genericComponents = [
      "button",
      "switch",
      "modal",
      "card",
      "input",
      "label",
      "checkbox",
      "radio",
      "dropdown",
    ];

    const isGeneric = genericComponents.includes(item.name.toLowerCase());

    // TEMP DEBUG
    console.log({
      name: item.name,
      hybridScore: item.hybridScore,
      distance: item._distance,
      keywordScore: item.keywordScore,
      isGeneric,
    });

    // TEMPORARY: allow everything
    return true;
  });

  return filtered.slice(0, limit);
}

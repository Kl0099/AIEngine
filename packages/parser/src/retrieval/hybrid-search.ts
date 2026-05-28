export function hybridSearch(query: string, results: any[]) {
  console.log("\nHYBRID SEARCH SCORING:");
  console.log("Query:", query);
  const NOISE_WORDS = new Set([
    "how",
    "does",
    "what",
    "is",
    "are",
    "the",
    "a",
    "an",
    "work",
    "works",
    "do",
    "in",
    "for",
    "on",
    "at",
    "be",
    "this",
    "that",
    "with",
    "from",
    "to",
    "by",
    "or",
    "and",
  ]);

  const keywords = query
    .toLowerCase()
    .split(/\s+/)
    .filter((k) => k.length > 2 && !NOISE_WORDS.has(k)); // Filter out short words

  console.log("Keywords for scoring:", keywords);

  // Calculate keyword scores for all results
  const scoredResults = results.map((result) => {
    let keywordScore = 0;

    const searchableText = `
      ${result.name || ""}
      ${result.file || ""}
      ${result.type || ""}
      ${result.code || ""}
    `.toLowerCase();

    // Count keyword hits (not just presence)
    for (const keyword of keywords) {
      // Use regex to find all occurrences
      const matches = (searchableText.match(new RegExp(keyword, "g")) || [])
        .length;

      // More matches = higher score
      // First occurrence worth 50pts, each additional +25pts (capped at 300pts)
      if (matches > 0) {
        keywordScore += Math.min(50 + (matches - 1) * 25, 300);
      }
    }

    // Recalculate hybrid score combining vector + keyword
    // Normalize huge LanceDB distances
    const normalizedDistance = (result._distance || 0) / 1000;

    // Convert distance → similarity
    // Lower distance = higher similarity
    const vectorScore = 1 - normalizedDistance;

    // Normalize keyword score
    const normalizedKeywordScore = Math.min(keywordScore / 300, 1);

    // Better hybrid scoring
    const hybridScore = vectorScore * 0.7 + normalizedKeywordScore * 0.3;

    return {
      ...result,
      keywordScore,
      vectorScore,
      hybridScore,
    };
  });

  console.log("\nScored results:");
  scoredResults.forEach((r) => {
    console.log(
      `  ${r.name} - Vector: ${r.vectorScore.toFixed(2)}, Keyword: ${r.keywordScore}, Hybrid: ${r.hybridScore.toFixed(2)}`,
    );
  });

  // Sort by hybrid score (descending)
  scoredResults.sort((a, b) => b.hybridScore - a.hybridScore);

  // Return results above confidence threshold
  const filtered = scoredResults.filter((r) => r.hybridScore > -999);

  console.log(
    `\nHybrid search returning ${filtered.length} results (threshold: -999)`,
  );

  return filtered.length > 0 ? filtered : scoredResults.slice(0, 5);
}

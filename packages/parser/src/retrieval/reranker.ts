export function rerankResults(results: any[]) {
  const unique = new Map();

  for (const result of results) {
    const key = `${result.file}-${result.name}`;

    if (!unique.has(key)) {
      unique.set(key, result);
    }
  }

  // CRITICAL FIX: Use hybridScore if available, fallback to distance
  // hybridScore = keywordScore - distance - penalty
  // Higher score = better relevance
  return Array.from(unique.values()).sort(
    (a: any, b: any) => {
      // If hybridScore exists, use it (calculated in vector-db.ts)
      if (a.hybridScore !== undefined && b.hybridScore !== undefined) {
        return b.hybridScore - a.hybridScore; // Higher score = better
      }

      // Fallback: invert distance (lower distance = higher score)
      const scoreA = a._distance !== undefined ? -a._distance : 0;
      const scoreB = b._distance !== undefined ? -b._distance : 0;
      return scoreB - scoreA;
    }
  );
}

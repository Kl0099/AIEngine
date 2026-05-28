import { generateEmbedding } from "../embedder.js";
import { searchSimilarCode } from "../vector-db.js";

// Comprehensive domain-specific synonyms
const SEARCH_SYNONYMS: Record<string, string[]> = {
  // Authentication domain
  authentication: ["auth", "login", "signin", "signup", "logout", "session"],
  login: ["auth", "signin", "password", "credentials", "authenticate"],
  token: ["jwt", "bearer", "access_token", "refresh_token", "session"],
  password: ["credentials", "secret", "hash", "bcrypt", "encrypt"],
  authorize: ["permission", "role", "access", "allowed"],

  // User domain
  user: ["account", "profile", "customer", "person", "identity"],
  profile: ["account", "user", "settings", "preferences", "data"],

  // API domain
  api: ["endpoint", "route", "handler", "request", "response"],
  request: ["fetch", "axios", "http", "call", "invoke", "submit"],
  response: ["return", "result", "data", "output", "reply"],
  endpoint: ["route", "path", "url", "handler"],

  // Database domain
  database: ["db", "sql", "query", "schema", "table", "model"],
  query: ["search", "filter", "find", "select", "retrieve"],
  schema: ["model", "table", "structure", "definition"],

  // Component/UI domain
  component: ["ui", "react", "element", "widget", "page"],
  button: ["click", "action", "submit", "trigger"],
  form: ["input", "submit", "validation", "field"],
  modal: ["dialog", "popup", "overlay"],

  // Business logic
  payment: ["transaction", "billing", "charge", "purchase"],
  order: ["cart", "checkout", "purchase", "transaction"],
};

// Words to exclude from expansion (noise words)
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
  "get",
  "set",
  "put",
  "post",
  "all",
  "can",
  "will",
  "should",
  "would",
  "could",
  "as",
  "of",
]);

export async function retrieveRelevantCode(query: string, limit = 5) {
  console.log("\n=== RETRIEVAL PIPELINE ===");
  console.log("Original Query:", query);

  // Smart query expansion
  const words = query.toLowerCase().split(/\s+/);

  const expandedTerms = new Set<string>();

  // Process each word
  for (const word of words) {
    // Clean the word
    const cleanWord = word.replace(/[?.,!]/g, "");

    // Skip noise words
    if (NOISE_WORDS.has(cleanWord)) {
      continue;
    }

    // Add original word if it's meaningful
    if (cleanWord.length > 2) {
      expandedTerms.add(cleanWord);

      // Add synonyms if available
      if (SEARCH_SYNONYMS[cleanWord]) {
        // Only add top 3 most relevant synonyms (avoid noise)
        SEARCH_SYNONYMS[cleanWord].slice(0, 3).forEach((syn) => {
          expandedTerms.add(syn);
        });
      }
    }
  }

  // Create contextual query (without noise)
  const expandedQuery = Array.from(expandedTerms).join(" ");

  console.log("Expanded Terms:", Array.from(expandedTerms));
  console.log("Expansion Ratio:", expandedTerms.size, "meaningful terms");
  console.log("Final Query for Embedding:", expandedQuery);

  // Generate embedding from expanded query
  const embedding = await generateEmbedding(expandedQuery);

  console.log("Embedding generated, searching vector DB...");

  // Search vector DB with expanded query
  const results = await searchSimilarCode(embedding, expandedQuery, limit);

  console.log(`Retrieved ${results.length} results`);

  return results;
}

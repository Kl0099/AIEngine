// src/indexing/hash-manager.ts

import fs from "fs/promises";
import crypto from "crypto";

const HASH_FILE = ".repohash.json";

export async function loadHashes() {
  try {
    const data = await fs.readFile(HASH_FILE, "utf8");
    return JSON.parse(data);
  } catch {
    return {};
  }
}

export async function saveHashes(hashes: any) {
  await fs.writeFile(
    HASH_FILE,
    JSON.stringify(hashes, null, 2)
  );
}

export async function hashFile(content: string) {
  return crypto
    .createHash("sha256")
    .update(content)
    .digest("hex");
}
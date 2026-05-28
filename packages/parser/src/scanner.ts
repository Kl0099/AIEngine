import { readdir, stat } from "fs/promises";
import path from "path";

const SUPPORTED_EXTENSIONS: Record<string, string> = {
  ".js": "javascript",
  ".jsx": "javascript",
  ".ts": "typescript",
  ".tsx": "tsx",
  ".py": "python",
};

const IGNORE_FOLDERS = new Set([
  "node_modules",
  ".git",
  ".next",
  "dist",
  "build",
  "coverage",
  "out",
]);

export async function scanRepository(basePath: string) {
  const results: {
    absolutePath: string;
    relativePath: string;
    language: string;
  }[] = [];

  async function walk(currentPath: string) {
    const entries = await readdir(currentPath);

    for (const entry of entries) {
      const fullPath = path.join(currentPath, entry);

      const fileStat = await stat(fullPath);

      if (fileStat.isDirectory()) {
        if (IGNORE_FOLDERS.has(entry)) continue;

        await walk(fullPath);
      } else {
        const ext = path.extname(entry);

        const language = SUPPORTED_EXTENSIONS[ext];

        if (!language) continue;

        // skip large files
        if (fileStat.size > 200000) continue;

        results.push({
          absolutePath: fullPath,
          relativePath: path.relative(basePath, fullPath),
          language,
        });
      }
    }
  }

  await walk(basePath);

  return results;
} 
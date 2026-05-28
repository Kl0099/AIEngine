import { simpleGit } from "simple-git";

import { mkdtemp } from "fs/promises";

import { tmpdir } from "os";

import path from "path";

export async function cloneRepository(
  repoUrl: string
) {
  const tempDir = await mkdtemp(
    path.join(tmpdir(), "repo-engine-")
  );

  const git = simpleGit();

  await git.clone(repoUrl, tempDir, [
    "--depth",
    "1",
  ]);

  return tempDir;
}
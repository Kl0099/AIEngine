import { Queue, Worker } from "bullmq";
import {Redis} from "ioredis";

const redis = new Redis({
  host: process.env.REDIS_HOST || "localhost",
  port: parseInt(process.env.REDIS_PORT || "6379"),
});

export const parsingQueue = new Queue("repo-parsing", {
  connection: redis,
});

export interface ParsingJob {
  repoUrl: string;
  repoPath: string;
  userId: string;
}

export async function submitParsingJob(job: ParsingJob) {
  const jobId = await parsingQueue.add("parse-repo", job, {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 2000,
    },
    removeOnComplete: true,
  });

  return jobId;
}

export function monitorJob(jobId: string) {
  return parsingQueue.getJob(jobId);
}
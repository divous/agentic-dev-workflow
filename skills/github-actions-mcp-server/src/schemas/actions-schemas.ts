import { z } from "zod";

export const repoParam = {
  owner: z.string().describe("Repository owner (user or organization)"),
  repo: z.string().describe("Repository name"),
};

export const listWorkflowsSchema = {
  ...repoParam,
};

export const triggerWorkflowSchema = {
  ...repoParam,
  workflow_id: z.union([z.string(), z.number()]).describe("Workflow ID (number) or filename (e.g., 'ci.yml')"),
  ref: z.string().default("main").describe("Git ref to run the workflow on (branch, tag, or SHA)"),
  inputs: z.record(z.string()).optional().describe("Workflow input parameters as key-value pairs"),
};

export const getRunSchema = {
  ...repoParam,
  run_id: z.number().describe("Workflow run ID"),
};

export const listRunsSchema = {
  ...repoParam,
  workflow_id: z.union([z.string(), z.number()]).optional().describe("Filter by workflow ID or filename"),
  branch: z.string().optional().describe("Filter by branch name"),
  status: z.enum(["completed", "action_required", "cancelled", "failure", "neutral", "skipped", "stale", "success", "timed_out", "in_progress", "queued", "requested", "waiting", "pending"]).optional().describe("Filter by run status"),
  per_page: z.number().min(1).max(100).default(10).describe("Results per page (1-100, default 10)"),
};

export const cancelRunSchema = {
  ...repoParam,
  run_id: z.number().describe("Workflow run ID to cancel"),
};

export const listArtifactsSchema = {
  ...repoParam,
  run_id: z.number().describe("Workflow run ID"),
};

export const getRunLogsSchema = {
  ...repoParam,
  run_id: z.number().describe("Workflow run ID"),
};

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { GitHubClient } from "../services/github-client.js";
import {
  listWorkflowsSchema,
  triggerWorkflowSchema,
  getRunSchema,
  listRunsSchema,
  cancelRunSchema,
  listArtifactsSchema,
  getRunLogsSchema,
} from "../schemas/actions-schemas.js";

interface WorkflowsResponse {
  total_count: number;
  workflows: Array<{ id: number; name: string; path: string; state: string }>;
}

interface RunsResponse {
  total_count: number;
  workflow_runs: Array<{
    id: number;
    name: string;
    status: string;
    conclusion: string | null;
    head_branch: string;
    html_url: string;
    created_at: string;
    updated_at: string;
    run_started_at: string;
  }>;
}

interface RunDetail {
  id: number;
  name: string;
  status: string;
  conclusion: string | null;
  head_branch: string;
  head_sha: string;
  html_url: string;
  created_at: string;
  updated_at: string;
  run_started_at: string;
  jobs_url: string;
}

interface ArtifactsResponse {
  total_count: number;
  artifacts: Array<{
    id: number;
    name: string;
    size_in_bytes: number;
    archive_download_url: string;
    expired: boolean;
    created_at: string;
  }>;
}

export function registerWorkflowTools(server: McpServer, client: GitHubClient): void {
  // ── List Workflows ────────────────────────────────────

  server.registerTool(
    "gha_list_workflows",
    {
      title: "List GitHub Actions Workflows",
      description: "List all workflows defined in a repository. Returns workflow IDs, names, and states.",
      inputSchema: listWorkflowsSchema,
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async ({ owner, repo }) => {
      const result = await client.get<WorkflowsResponse>(`/repos/${owner}/${repo}/actions/workflows`);
      const workflows = result.workflows.map((w) => ({
        id: w.id,
        name: w.name,
        file: w.path.replace(".github/workflows/", ""),
        state: w.state,
      }));
      return {
        content: [{ type: "text" as const, text: JSON.stringify({ total: result.total_count, workflows }, null, 2) }],
      };
    }
  );

  // ── Trigger Workflow ──────────────────────────────────

  server.registerTool(
    "gha_trigger_workflow",
    {
      title: "Trigger GitHub Actions Workflow",
      description:
        "Dispatch a workflow run. The workflow must have a 'workflow_dispatch' trigger defined. Returns immediately — use gha_list_runs to check status.",
      inputSchema: triggerWorkflowSchema,
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    },
    async ({ owner, repo, workflow_id, ref, inputs }) => {
      const body: Record<string, unknown> = { ref };
      if (inputs && Object.keys(inputs).length > 0) body.inputs = inputs;

      await client.post(`/repos/${owner}/${repo}/actions/workflows/${workflow_id}/dispatches`, body);

      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify(
              {
                status: "dispatched",
                workflow_id,
                ref,
                note: "Workflow dispatched. Use gha_list_runs to find the run ID and check status.",
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // ── Get Run ───────────────────────────────────────────

  server.registerTool(
    "gha_get_run",
    {
      title: "Get GitHub Actions Run",
      description: "Get detailed status of a specific workflow run including status, conclusion, timing, and URL.",
      inputSchema: getRunSchema,
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async ({ owner, repo, run_id }) => {
      const run = await client.get<RunDetail>(`/repos/${owner}/${repo}/actions/runs/${run_id}`);

      const duration =
        run.run_started_at && run.updated_at
          ? Math.round((new Date(run.updated_at).getTime() - new Date(run.run_started_at).getTime()) / 1000)
          : null;

      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify(
              {
                id: run.id,
                name: run.name,
                status: run.status,
                conclusion: run.conclusion,
                branch: run.head_branch,
                sha: run.head_sha.substring(0, 8),
                duration_seconds: duration,
                url: run.html_url,
                started_at: run.run_started_at,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // ── List Runs ─────────────────────────────────────────

  server.registerTool(
    "gha_list_runs",
    {
      title: "List GitHub Actions Runs",
      description:
        "List recent workflow runs for a repository. Filter by workflow, branch, or status. Returns run IDs, statuses, and conclusions.",
      inputSchema: listRunsSchema,
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async ({ owner, repo, workflow_id, branch, status, per_page }) => {
      let path: string;
      if (workflow_id) {
        path = `/repos/${owner}/${repo}/actions/workflows/${workflow_id}/runs`;
      } else {
        path = `/repos/${owner}/${repo}/actions/runs`;
      }

      const params: string[] = [`per_page=${per_page}`];
      if (branch) params.push(`branch=${encodeURIComponent(branch)}`);
      if (status) params.push(`status=${status}`);
      path += `?${params.join("&")}`;

      const result = await client.get<RunsResponse>(path);
      const runs = result.workflow_runs.map((r) => ({
        id: r.id,
        name: r.name,
        status: r.status,
        conclusion: r.conclusion,
        branch: r.head_branch,
        url: r.html_url,
        started: r.run_started_at,
      }));

      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify({ total: result.total_count, showing: runs.length, runs }, null, 2),
          },
        ],
      };
    }
  );

  // ── Cancel Run ────────────────────────────────────────

  server.registerTool(
    "gha_cancel_run",
    {
      title: "Cancel GitHub Actions Run",
      description: "Cancel a workflow run that is in progress or queued.",
      inputSchema: cancelRunSchema,
      annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
    },
    async ({ owner, repo, run_id }) => {
      await client.post(`/repos/${owner}/${repo}/actions/runs/${run_id}/cancel`, {});
      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify({ status: "cancelled", run_id }, null, 2),
          },
        ],
      };
    }
  );

  // ── List Artifacts ────────────────────────────────────

  server.registerTool(
    "gha_list_artifacts",
    {
      title: "List Run Artifacts",
      description: "List build artifacts produced by a workflow run. Shows names, sizes, and download URLs.",
      inputSchema: listArtifactsSchema,
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async ({ owner, repo, run_id }) => {
      const result = await client.get<ArtifactsResponse>(
        `/repos/${owner}/${repo}/actions/runs/${run_id}/artifacts`
      );
      const artifacts = result.artifacts
        .filter((a) => !a.expired)
        .map((a) => ({
          id: a.id,
          name: a.name,
          size_mb: Math.round((a.size_in_bytes / 1024 / 1024) * 100) / 100,
          created_at: a.created_at,
        }));

      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify({ total: result.total_count, artifacts }, null, 2),
          },
        ],
      };
    }
  );

  // ── Get Run Logs ──────────────────────────────────────

  server.registerTool(
    "gha_get_run_logs",
    {
      title: "Get Run Logs",
      description:
        "Get log information for a workflow run. For full logs, use `gh run view <run_id> --log` via CLI. This tool provides a pointer to the logs.",
      inputSchema: getRunLogsSchema,
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async ({ owner, repo, run_id }) => {
      const logInfo = await client.getRunLogs(owner, repo, run_id);
      return {
        content: [{ type: "text" as const, text: logInfo }],
      };
    }
  );
}

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { GitHubClient } from "./services/github-client.js";
import { registerWorkflowTools } from "./tools/workflows.js";

/**
 * GitHub Actions MCP Server
 *
 * Provides tools for managing GitHub Actions workflows:
 * - gha_list_workflows: List repository workflows
 * - gha_trigger_workflow: Dispatch a workflow run
 * - gha_get_run: Get run status and details
 * - gha_list_runs: List recent runs with filters
 * - gha_cancel_run: Cancel a running workflow
 * - gha_list_artifacts: List build artifacts from a run
 * - gha_get_run_logs: Get log info for a run
 *
 * Configuration:
 * - GITHUB_TOKEN: Personal access token with 'actions' scope
 */

const server = new McpServer({
  name: "github-actions-mcp-server",
  version: "1.0.0",
});

const client = new GitHubClient();

registerWorkflowTools(server, client);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("GitHub Actions MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Failed to start GitHub Actions MCP Server:", error);
  process.exit(1);
});

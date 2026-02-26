import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { JiraClient } from "./services/jira-client.js";
import { registerIssueTools } from "./tools/issues.js";

/**
 * Jira MCP Server
 *
 * Provides tools for interacting with Jira:
 * - jira_search: Search issues with JQL
 * - jira_get_issue: Get full issue details
 * - jira_create_issue: Create new issues
 * - jira_update_issue: Update issue fields
 * - jira_transition: Change issue status
 * - jira_add_comment: Add comments
 * - jira_link_issue: Link issues together
 *
 * Configuration (environment variables):
 * - JIRA_BASE_URL: Jira instance URL (e.g., https://yourcompany.atlassian.net)
 * - JIRA_EMAIL: Email for authentication
 * - JIRA_API_TOKEN: API token
 */

const server = new McpServer({
  name: "jira-mcp-server",
  version: "1.0.0",
});

const client = new JiraClient();

registerIssueTools(server, client);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Jira MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Failed to start Jira MCP Server:", error);
  process.exit(1);
});

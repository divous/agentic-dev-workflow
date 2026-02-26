# GitHub Actions MCP Server

MCP server for GitHub Actions. Enables Claude Code to trigger workflows, monitor runs, and retrieve build results.

## Setup

### 1. Install and build

```bash
cd github-actions-mcp-server
npm install
npm run build
```

### 2. Configure

```bash
export GITHUB_TOKEN="ghp_your_personal_access_token"
```

The token needs the `actions` scope (and `repo` scope for private repositories).

### 3. Register with Claude Code

Add to your MCP configuration:

```json
{
  "mcpServers": {
    "github-actions": {
      "command": "node",
      "args": ["path/to/github-actions-mcp-server/dist/index.js"],
      "env": {
        "GITHUB_TOKEN": "ghp_your_token"
      }
    }
  }
}
```

## Available Tools

| Tool | Description |
|------|-------------|
| `gha_list_workflows` | List all workflows in a repository |
| `gha_trigger_workflow` | Dispatch a workflow run |
| `gha_get_run` | Get status and details of a specific run |
| `gha_list_runs` | List recent runs with optional filters |
| `gha_cancel_run` | Cancel a running workflow |
| `gha_list_artifacts` | List build artifacts from a run |
| `gha_get_run_logs` | Get log info for a run |

## Notes

For detailed log viewing, this server recommends using `gh run view <run_id> --log` via CLI, since GitHub's logs API returns zip archives that are complex to parse in an MCP context. The `gha_get_run_logs` tool provides a pointer to the appropriate CLI command.

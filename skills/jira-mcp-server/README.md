# Jira MCP Server

MCP server for Jira integration. Enables Claude Code to search, read, create, update, and transition Jira issues.

## Setup

### 1. Install dependencies

```bash
cd jira-mcp-server
npm install
```

### 2. Build

```bash
npm run build
```

### 3. Configure environment variables

```bash
export JIRA_BASE_URL="https://yourcompany.atlassian.net"
export JIRA_EMAIL="you@company.com"
export JIRA_API_TOKEN="your-api-token"
```

Generate an API token at: https://id.atlassian.com/manage-profile/security/api-tokens

### 4. Register with Claude Code

Add to your Claude Code MCP configuration (`.claude/mcp.json` or similar):

```json
{
  "mcpServers": {
    "jira": {
      "command": "node",
      "args": ["path/to/jira-mcp-server/dist/index.js"],
      "env": {
        "JIRA_BASE_URL": "https://yourcompany.atlassian.net",
        "JIRA_EMAIL": "you@company.com",
        "JIRA_API_TOKEN": "your-api-token"
      }
    }
  }
}
```

## Available Tools

| Tool | Description |
|------|-------------|
| `jira_search` | Search issues with JQL queries |
| `jira_get_issue` | Get full details of an issue |
| `jira_create_issue` | Create a new issue |
| `jira_update_issue` | Update fields on an issue |
| `jira_transition` | Change issue status |
| `jira_add_comment` | Add a comment to an issue |
| `jira_link_issue` | Create a link between two issues |

## Usage Examples

Search for open bugs:
```
jira_search: project = PROJ AND type = Bug AND status != Done
```

Transition an issue:
```
jira_transition: issue_key = PROJ-123, transition_name = "In Progress"
```

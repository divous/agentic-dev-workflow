import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { JiraClient } from "../services/jira-client.js";
import {
  searchSchema,
  getIssueSchema,
  createIssueSchema,
  updateIssueSchema,
  transitionSchema,
  addCommentSchema,
  linkIssueSchema,
} from "../schemas/jira-schemas.js";

/**
 * Register all Jira issue-related tools on the MCP server.
 */
export function registerIssueTools(server: McpServer, client: JiraClient): void {
  // ── Search ──────────────────────────────────────────

  server.registerTool(
    "jira_search",
    {
      title: "Search Jira Issues",
      description:
        "Search for Jira issues using JQL (Jira Query Language). Returns matching issues with key fields. Examples: 'project = PROJ AND status = \"In Progress\"', 'assignee = currentUser() AND sprint in openSprints()'",
      inputSchema: searchSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ jql, max_results, fields }) => {
      const fieldList = fields ?? "summary,status,assignee,priority,created,updated";
      const result = await client.get<{
        total: number;
        issues: Array<{
          key: string;
          fields: Record<string, unknown>;
        }>;
      }>(`/search?jql=${encodeURIComponent(jql)}&maxResults=${max_results}&fields=${fieldList}`);

      const issues = result.issues.map((issue) => ({
        key: issue.key,
        summary: (issue.fields.summary as string) ?? "",
        status: (issue.fields.status as { name: string })?.name ?? "",
        assignee: (issue.fields.assignee as { displayName: string })?.displayName ?? "Unassigned",
        priority: (issue.fields.priority as { name: string })?.name ?? "",
      }));

      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify({ total: result.total, count: issues.length, issues }, null, 2),
          },
        ],
      };
    }
  );

  // ── Get Issue ───────────────────────────────────────

  server.registerTool(
    "jira_get_issue",
    {
      title: "Get Jira Issue",
      description:
        "Get full details of a Jira issue by its key (e.g., PROJ-123). Returns all fields including description, comments, and linked issues.",
      inputSchema: getIssueSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ issue_key, fields, expand }) => {
      let path = `/issue/${issue_key}`;
      const params: string[] = [];
      if (fields) params.push(`fields=${fields}`);
      if (expand) params.push(`expand=${expand}`);
      if (params.length) path += `?${params.join("&")}`;

      const issue = await client.get<Record<string, unknown>>(path);
      return {
        content: [{ type: "text" as const, text: JSON.stringify(issue, null, 2) }],
      };
    }
  );

  // ── Create Issue ────────────────────────────────────

  server.registerTool(
    "jira_create_issue",
    {
      title: "Create Jira Issue",
      description:
        "Create a new Jira issue in a project. Specify project key, issue type, summary, and optional fields like description, priority, labels, and assignee.",
      inputSchema: createIssueSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: false,
      },
    },
    async ({ project_key, issue_type, summary, description, priority, assignee_id, labels, parent_key }) => {
      const fields: Record<string, unknown> = {
        project: { key: project_key },
        issuetype: { name: issue_type },
        summary,
      };

      if (description) {
        fields.description = {
          type: "doc",
          version: 1,
          content: [
            {
              type: "paragraph",
              content: [{ type: "text", text: description }],
            },
          ],
        };
      }
      if (priority) fields.priority = { name: priority };
      if (assignee_id) fields.assignee = { accountId: assignee_id };
      if (labels) fields.labels = labels;
      if (parent_key) fields.parent = { key: parent_key };

      const result = await client.post<{ key: string; id: string; self: string }>(
        "/issue",
        { fields }
      );

      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify(
              {
                key: result.key,
                id: result.id,
                url: `${process.env.JIRA_BASE_URL}/browse/${result.key}`,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // ── Update Issue ────────────────────────────────────

  server.registerTool(
    "jira_update_issue",
    {
      title: "Update Jira Issue",
      description:
        "Update fields on an existing Jira issue. Only provide the fields you want to change.",
      inputSchema: updateIssueSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ issue_key, summary, description, priority, assignee_id, labels }) => {
      const fields: Record<string, unknown> = {};

      if (summary !== undefined) fields.summary = summary;
      if (description !== undefined) {
        fields.description = {
          type: "doc",
          version: 1,
          content: [
            {
              type: "paragraph",
              content: [{ type: "text", text: description }],
            },
          ],
        };
      }
      if (priority !== undefined) fields.priority = { name: priority };
      if (assignee_id !== undefined) {
        fields.assignee = assignee_id === "" ? null : { accountId: assignee_id };
      }
      if (labels !== undefined) fields.labels = labels;

      await client.put(`/issue/${issue_key}`, { fields });

      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify({ status: "updated", issue_key }, null, 2),
          },
        ],
      };
    }
  );

  // ── Transition Issue ────────────────────────────────

  server.registerTool(
    "jira_transition",
    {
      title: "Transition Jira Issue",
      description:
        "Change the status of a Jira issue (e.g., move from 'To Do' to 'In Progress'). Provide the target status name — the server resolves the transition ID automatically.",
      inputSchema: transitionSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ issue_key, transition_name, comment }) => {
      // First, get available transitions
      const transitionsResult = await client.get<{
        transitions: Array<{ id: string; name: string; to: { name: string } }>;
      }>(`/issue/${issue_key}/transitions`);

      // Find matching transition by target status name (case-insensitive)
      const match = transitionsResult.transitions.find(
        (t) =>
          t.name.toLowerCase() === transition_name.toLowerCase() ||
          t.to.name.toLowerCase() === transition_name.toLowerCase()
      );

      if (!match) {
        const available = transitionsResult.transitions
          .map((t) => `"${t.name}" → ${t.to.name}`)
          .join(", ");
        throw new Error(
          `No transition matching "${transition_name}" found for ${issue_key}. Available transitions: ${available}`
        );
      }

      const body: Record<string, unknown> = {
        transition: { id: match.id },
      };

      if (comment) {
        body.update = {
          comment: [
            {
              add: {
                body: {
                  type: "doc",
                  version: 1,
                  content: [
                    {
                      type: "paragraph",
                      content: [{ type: "text", text: comment }],
                    },
                  ],
                },
              },
            },
          ],
        };
      }

      await client.post(`/issue/${issue_key}/transitions`, body);

      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify(
              {
                status: "transitioned",
                issue_key,
                from: match.name,
                to: match.to.name,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // ── Add Comment ─────────────────────────────────────

  server.registerTool(
    "jira_add_comment",
    {
      title: "Add Comment to Jira Issue",
      description: "Add a comment to an existing Jira issue.",
      inputSchema: addCommentSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: false,
      },
    },
    async ({ issue_key, body }) => {
      const result = await client.post<{ id: string }>(`/issue/${issue_key}/comment`, {
        body: {
          type: "doc",
          version: 1,
          content: [
            {
              type: "paragraph",
              content: [{ type: "text", text: body }],
            },
          ],
        },
      });

      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify({ status: "comment_added", issue_key, comment_id: result.id }, null, 2),
          },
        ],
      };
    }
  );

  // ── Link Issue ──────────────────────────────────────

  server.registerTool(
    "jira_link_issue",
    {
      title: "Link Jira Issues",
      description:
        "Create a link between two Jira issues. Link types include 'Relates', 'Blocks', 'is blocked by', 'Duplicate', etc.",
      inputSchema: linkIssueSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ inward_issue, outward_issue, link_type }) => {
      await client.post("/issueLink", {
        type: { name: link_type },
        inwardIssue: { key: inward_issue },
        outwardIssue: { key: outward_issue },
      });

      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify(
              {
                status: "linked",
                inward_issue,
                outward_issue,
                link_type,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );
}

import { z } from "zod";

// ── Search ──────────────────────────────────────────────

export const searchSchema = {
  jql: z.string().describe("JQL query string (e.g., 'project = PROJ AND status = \"In Progress\"')"),
  max_results: z.number().min(1).max(100).default(25).describe("Maximum results to return (1-100, default 25)"),
  fields: z.string().optional().describe("Comma-separated field names to include (default: summary,status,assignee,priority,created,updated)"),
};

// ── Get Issue ───────────────────────────────────────────

export const getIssueSchema = {
  issue_key: z.string().describe("Issue key (e.g., PROJ-123)"),
  fields: z.string().optional().describe("Comma-separated field names to include (default: all navigable fields)"),
  expand: z.string().optional().describe("Comma-separated expansions (e.g., 'changelog,renderedFields')"),
};

// ── Create Issue ────────────────────────────────────────

export const createIssueSchema = {
  project_key: z.string().describe("Project key (e.g., PROJ)"),
  issue_type: z.string().describe("Issue type name (e.g., 'Bug', 'Task', 'Story')"),
  summary: z.string().describe("Issue title/summary"),
  description: z.string().optional().describe("Issue description (Atlassian Document Format plain text)"),
  priority: z.string().optional().describe("Priority name (e.g., 'High', 'Medium', 'Low')"),
  assignee_id: z.string().optional().describe("Assignee account ID"),
  labels: z.array(z.string()).optional().describe("Labels to apply"),
  parent_key: z.string().optional().describe("Parent issue key for sub-tasks (e.g., PROJ-100)"),
};

// ── Update Issue ────────────────────────────────────────

export const updateIssueSchema = {
  issue_key: z.string().describe("Issue key to update (e.g., PROJ-123)"),
  summary: z.string().optional().describe("New summary"),
  description: z.string().optional().describe("New description"),
  priority: z.string().optional().describe("New priority name"),
  assignee_id: z.string().optional().describe("New assignee account ID (use empty string to unassign)"),
  labels: z.array(z.string()).optional().describe("Replace all labels with this list"),
};

// ── Transition Issue ────────────────────────────────────

export const transitionSchema = {
  issue_key: z.string().describe("Issue key (e.g., PROJ-123)"),
  transition_name: z.string().describe("Target status name (e.g., 'In Progress', 'Done', 'To Do'). The server will find the matching transition ID."),
  comment: z.string().optional().describe("Optional comment to add with the transition"),
};

// ── Add Comment ─────────────────────────────────────────

export const addCommentSchema = {
  issue_key: z.string().describe("Issue key (e.g., PROJ-123)"),
  body: z.string().describe("Comment text"),
};

// ── Link Issue ──────────────────────────────────────────

export const linkIssueSchema = {
  inward_issue: z.string().describe("Inward issue key (e.g., PROJ-123)"),
  outward_issue: z.string().describe("Outward issue key (e.g., PROJ-456)"),
  link_type: z.string().default("Relates").describe("Link type name (e.g., 'Relates', 'Blocks', 'is blocked by', 'Duplicate')"),
};

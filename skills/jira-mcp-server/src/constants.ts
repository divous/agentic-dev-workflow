/**
 * Jira MCP Server constants.
 *
 * Configuration is loaded from environment variables:
 * - JIRA_BASE_URL: Your Jira instance URL (e.g., https://yourcompany.atlassian.net)
 * - JIRA_EMAIL: Email for API authentication
 * - JIRA_API_TOKEN: API token (generate at https://id.atlassian.com/manage-profile/security/api-tokens)
 */

export const JIRA_BASE_URL = process.env.JIRA_BASE_URL ?? "";
export const JIRA_EMAIL = process.env.JIRA_EMAIL ?? "";
export const JIRA_API_TOKEN = process.env.JIRA_API_TOKEN ?? "";

export const DEFAULT_MAX_RESULTS = 25;
export const MAX_RESULTS_LIMIT = 100;

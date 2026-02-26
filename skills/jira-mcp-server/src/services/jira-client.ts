import { JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN } from "../constants.js";

/**
 * Low-level Jira REST API client.
 * Handles authentication, request formatting, and error mapping.
 */
export class JiraClient {
  private baseUrl: string;
  private authHeader: string;

  constructor() {
    if (!JIRA_BASE_URL || !JIRA_EMAIL || !JIRA_API_TOKEN) {
      throw new Error(
        "Missing Jira configuration. Set JIRA_BASE_URL, JIRA_EMAIL, and JIRA_API_TOKEN environment variables."
      );
    }
    this.baseUrl = JIRA_BASE_URL.replace(/\/$/, "");
    this.authHeader =
      "Basic " + Buffer.from(`${JIRA_EMAIL}:${JIRA_API_TOKEN}`).toString("base64");
  }

  async request<T>(
    method: string,
    path: string,
    body?: Record<string, unknown>
  ): Promise<T> {
    const url = `${this.baseUrl}/rest/api/3${path}`;
    const headers: Record<string, string> = {
      Authorization: this.authHeader,
      Accept: "application/json",
      "Content-Type": "application/json",
    };

    const response = await fetch(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const errorBody = await response.text();
      let message = `Jira API error ${response.status}: ${response.statusText}`;

      try {
        const errorJson = JSON.parse(errorBody);
        if (errorJson.errorMessages?.length) {
          message += ` — ${errorJson.errorMessages.join(", ")}`;
        }
        if (errorJson.errors) {
          const fieldErrors = Object.entries(errorJson.errors)
            .map(([field, msg]) => `${field}: ${msg}`)
            .join(", ");
          if (fieldErrors) message += ` — ${fieldErrors}`;
        }
      } catch {
        if (errorBody) message += ` — ${errorBody.slice(0, 200)}`;
      }

      // Add actionable suggestions based on status code
      if (response.status === 401) {
        message += ". Check JIRA_EMAIL and JIRA_API_TOKEN.";
      } else if (response.status === 403) {
        message += ". The API token may lack permissions for this operation.";
      } else if (response.status === 404) {
        message += ". Verify the issue key or project key exists.";
      }

      throw new Error(message);
    }

    // Some endpoints return 204 No Content
    if (response.status === 204) {
      return {} as T;
    }

    return response.json() as Promise<T>;
  }

  get<T>(path: string): Promise<T> {
    return this.request<T>("GET", path);
  }

  post<T>(path: string, body: Record<string, unknown>): Promise<T> {
    return this.request<T>("POST", path, body);
  }

  put<T>(path: string, body: Record<string, unknown>): Promise<T> {
    return this.request<T>("PUT", path, body);
  }

  delete<T>(path: string): Promise<T> {
    return this.request<T>("DELETE", path);
  }
}

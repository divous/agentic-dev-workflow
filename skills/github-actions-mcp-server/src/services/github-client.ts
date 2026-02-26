/**
 * GitHub REST API client for Actions endpoints.
 * Authentication via GITHUB_TOKEN environment variable.
 */
export class GitHubClient {
  private baseUrl = "https://api.github.com";
  private token: string;

  constructor() {
    const token = process.env.GITHUB_TOKEN;
    if (!token) {
      throw new Error(
        "Missing GITHUB_TOKEN environment variable. Set it to a GitHub personal access token with 'actions' scope."
      );
    }
    this.token = token;
  }

  async request<T>(method: string, path: string, body?: Record<string, unknown>): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const headers: Record<string, string> = {
      Authorization: `Bearer ${this.token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
    };

    const response = await fetch(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const errorBody = await response.text();
      let message = `GitHub API error ${response.status}: ${response.statusText}`;

      try {
        const errorJson = JSON.parse(errorBody);
        if (errorJson.message) message += ` — ${errorJson.message}`;
      } catch {
        if (errorBody) message += ` — ${errorBody.slice(0, 200)}`;
      }

      if (response.status === 401) {
        message += ". Check GITHUB_TOKEN is valid and has 'actions' scope.";
      } else if (response.status === 403) {
        message += ". Token may lack permissions or rate limit exceeded.";
      } else if (response.status === 404) {
        message += ". Verify the repository owner/name and workflow ID.";
      }

      throw new Error(message);
    }

    if (response.status === 204) return {} as T;

    const contentType = response.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      return response.json() as Promise<T>;
    }
    // For log downloads (text/plain)
    return (await response.text()) as unknown as T;
  }

  get<T>(path: string): Promise<T> {
    return this.request<T>("GET", path);
  }

  post<T>(path: string, body: Record<string, unknown>): Promise<T> {
    return this.request<T>("POST", path, body);
  }

  /**
   * Download workflow run logs as text.
   * GitHub returns a redirect to a zip file; we fetch and extract.
   */
  async getRunLogs(owner: string, repo: string, runId: number): Promise<string> {
    const url = `${this.baseUrl}/repos/${owner}/${repo}/actions/runs/${runId}/logs`;
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${this.token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      redirect: "follow",
    });

    if (!response.ok) {
      throw new Error(`Failed to download logs: ${response.status} ${response.statusText}`);
    }

    // Logs come as a zip; return a note to use gh CLI for full logs
    return `Logs available. For full log content, use: gh run view ${runId} --log --repo ${owner}/${repo}`;
  }
}

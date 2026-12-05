import { tool, type StructuredTool } from "@langchain/core/tools";
import { z } from "zod";

function extractRepoDetails(defaults?: { owner?: string; repo?: string; defaultPrNumber?: string }) {
    let owner = defaults?.owner?.trim() ?? "";
    let repo = defaults?.repo?.trim() ?? "";
    let pr = defaults?.defaultPrNumber?.trim() ?? "";

    // If PR or repo is a full GitHub URL, parse out owner, repo, and PR number
    const urlMatch = (pr || repo).match(/github\.com\/([^/]+)\/([^/]+)(?:\/pull\/(\d+))?/);
    if (urlMatch) {
        if (!owner || owner.includes(" ")) owner = urlMatch[1];
        if (!repo || repo.startsWith("http")) repo = urlMatch[2];
        if (urlMatch[3]) pr = urlMatch[3];
    }

    if (pr.startsWith("http")) {
        const prMatch = pr.match(/\/pull\/(\d+)/);
        pr = prMatch ? prMatch[1] : "";
    } else if (pr && !/^\d+$/.test(pr)) {
        pr = "";
    }

    return { owner, repo, defaultPrNumber: pr };
}

export function createGithubTools(
    token: string | null,
    rawDefaults?: { owner?: string; repo?: string; defaultPrNumber?: string }
): Record<string, StructuredTool> {
    const repoDefaults = extractRepoDetails(rawDefaults);

    const headers: Record<string, string> = {
        Accept: "application/vnd.github.v3+json",
        "User-Agent": "agent-builder",
    };
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    return {
        github_read_file: tool(
            async ({ path, owner, repo }) => {
                const targetOwner = owner?.trim() || repoDefaults.owner;
                const targetRepo = repo?.trim() || repoDefaults.repo;
                if (!targetOwner || !targetRepo) {
                    return `Missing owner or repo (current owner: "${targetOwner}", repo: "${targetRepo}"). Please set a valid GitHub username and repository in the Settings panel.`;
                }

                try {
                    const cleanPath = (path || "").replace(/^\/+/, "");
                    const res = await fetch(
                        `https://api.github.com/repos/${targetOwner}/${targetRepo}/contents/${cleanPath}`,
                        { headers }
                    );

                    if (!res.ok) {
                        if (res.status === 404) {
                            return `File "${cleanPath}" or repository "${targetOwner}/${targetRepo}" was not found. Please check that the repository name and file path exist.`;
                        }
                        const errText = await res.text();
                        return `GitHub API error (${res.status}): ${errText}`;
                    }

                    const data = await res.json();
                    if (Array.isArray(data)) {
                        // Directory listing
                        const files = data.map((item: any) => `${item.type}: ${item.name}`).join("\n");
                        return `Directory contents of ${cleanPath || "root"}:\n${files}`;
                    }

                    if (data.content) {
                        return Buffer.from(data.content, "base64").toString("utf-8");
                    }
                    return JSON.stringify(data);
                } catch (err) {
                    return `Error reading GitHub file: ${err instanceof Error ? err.message : String(err)}`;
                }
            },
            {
                name: "github_read_file",
                description: "Read the contents of a file or list files in a GitHub repository directory (pass empty string '' to list root directory)",
                schema: z.object({
                    path: z.string().optional().default("").describe("File or directory path within the repository (e.g. '' for root directory listing, or 'README.md')"),
                    owner: z.string().optional().describe("Repository owner username"),
                    repo: z.string().optional().describe("Repository name"),
                }),
            }
        ),

        github_search_code: tool(
            async ({ query, owner, repo }) => {
                const targetOwner = owner?.trim() || repoDefaults.owner;
                const targetRepo = repo?.trim() || repoDefaults.repo;
                let q = query;
                if (targetOwner && targetRepo && !targetOwner.includes(" ")) {
                    q += ` repo:${targetOwner}/${targetRepo}`;
                }

                try {
                    const res = await fetch(`https://api.github.com/search/code?q=${encodeURIComponent(q)}`, {
                        headers,
                    });
                    if (!res.ok) {
                        return `GitHub code search failed with status ${res.status}`;
                    }
                    const data = await res.json();
                    const items = data.items?.slice(0, 5) ?? [];
                    if (items.length === 0) {
                        return `No matching code found for "${query}" in ${targetOwner}/${targetRepo}.`;
                    }
                    return items.map((i: any) => `File: ${i.path} (${i.html_url})`).join("\n");
                } catch (err) {
                    return `Error searching code: ${err instanceof Error ? err.message : String(err)}`;
                }
            },
            {
                name: "github_search_code",
                description: "Search for code keywords within the GitHub repository",
                schema: z.object({
                    query: z.string().describe("Keyword or symbol to search for in code"),
                    owner: z.string().optional(),
                    repo: z.string().optional(),
                }),
            }
        ),

        github_get_pr: tool(
            async ({ prNumber, owner, repo }) => {
                const targetOwner = owner?.trim() || repoDefaults.owner;
                const targetRepo = repo?.trim() || repoDefaults.repo;
                let pr = prNumber?.trim() || repoDefaults.defaultPrNumber;

                // Extract number if full URL was provided
                const prMatch = pr?.match(/\/pull\/(\d+)/);
                if (prMatch) pr = prMatch[1];

                if (!targetOwner || !targetRepo || !pr) {
                    return `Repository owner, repo, and PR number are required (got owner: "${targetOwner}", repo: "${targetRepo}", PR: "${pr}")`;
                }

                try {
                    const res = await fetch(
                        `https://api.github.com/repos/${targetOwner}/${targetRepo}/pulls/${pr}`,
                        { headers }
                    );
                    if (!res.ok) {
                        return `Could not fetch PR #${pr} from ${targetOwner}/${targetRepo} (status ${res.status})`;
                    }
                    const data = await res.json();
                    return JSON.stringify({
                        number: data.number,
                        title: data.title,
                        state: data.state,
                        author: data.user?.login,
                        body: data.body,
                    });
                } catch (err) {
                    return `Error fetching PR: ${err instanceof Error ? err.message : String(err)}`;
                }
            },
            {
                name: "github_get_pr",
                description: "Get pull request details and title/body from a GitHub repository",
                schema: z.object({
                    prNumber: z.string().optional().describe("Pull request number (e.g. '1' or '42')"),
                    owner: z.string().optional(),
                    repo: z.string().optional(),
                }),
            }
        ),

        github_get_diff: tool(
            async ({ prNumber, owner, repo }) => {
                const targetOwner = owner?.trim() || repoDefaults.owner;
                const targetRepo = repo?.trim() || repoDefaults.repo;
                let pr = prNumber?.trim() || repoDefaults.defaultPrNumber;

                const prMatch = pr?.match(/\/pull\/(\d+)/);
                if (prMatch) pr = prMatch[1];

                if (!targetOwner || !targetRepo || !pr) {
                    return `Repository owner, repo, and PR number are required`;
                }

                try {
                    const res = await fetch(
                        `https://api.github.com/repos/${targetOwner}/${targetRepo}/pulls/${pr}`,
                        {
                            headers: {
                                ...headers,
                                Accept: "application/vnd.github.v3.diff",
                            },
                        }
                    );
                    if (!res.ok) return `Could not fetch diff for PR #${pr} (status ${res.status})`;
                    const diffText = await res.text();
                    return diffText.slice(0, 10000);
                } catch (err) {
                    return `Error fetching PR diff: ${err instanceof Error ? err.message : String(err)}`;
                }
            },
            {
                name: "github_get_diff",
                description: "Get the unified git code diff of a pull request",
                schema: z.object({
                    prNumber: z.string().optional(),
                    owner: z.string().optional(),
                    repo: z.string().optional(),
                }),
            }
        ),
    };
}

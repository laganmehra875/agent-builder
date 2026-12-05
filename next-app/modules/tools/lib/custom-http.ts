import { tool, type StructuredTool } from "@langchain/core/tools";
import { z } from "zod";
import { toToolName, type CustomToolConfig } from "@/modules/builder/lib/custom-tool";

export function buildCustomTool(config: CustomToolConfig): StructuredTool {
    return tool(
        async (args: Record<string, unknown>) => {
            try {
                let url = config.url;
                let body = config.body;

                for (const [k, v] of Object.entries(args)) {
                    url = url.replace(new RegExp(`{{${k}}}`, "g"), String(v));
                    body = body.replace(new RegExp(`{{${k}}}`, "g"), String(v));
                }

                const headers: Record<string, string> = {};
                for (const h of config.headers ?? []) {
                    if (h.key) headers[h.key] = h.value;
                }

                const res = await fetch(url, {
                    method: config.method,
                    headers,
                    body: config.method !== "GET" ? body : undefined,
                    signal: AbortSignal.timeout(config.timeoutMs || 10000),
                });

                return await res.text();
            } catch (err) {
                return err instanceof Error ? err.message : "Custom tool execution failed";
            }
        },
        {
            name: toToolName(config.name),
            description: config.description || "Custom HTTP API Tool",
            schema: z.record(z.string(), z.any()),
        }
    );
}

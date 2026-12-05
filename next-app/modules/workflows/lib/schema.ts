import { z } from "zod";

export const builderDefinitionSchema = z.object({
  schemaVersion: z.literal(2).default(2),
  instructions: z.string().default("You are a helpful assistant."),
  model: z
    .object({
      provider: z.string().default("groq"),
      modelId: z.string().default("qwen/qwen3.8-27b"),
    })
    .default({ provider: "groq", modelId: "qwen/qwen3.8-27b" }),
  tools: z
    .array(
      z.object({
        toolId: z.string(),
        config: z.record(z.string(), z.unknown()).default({}),
      })
    )
    .default([]),
  memory: z
    .object({
      enabled: z.boolean().default(false),
    })
    .default({ enabled: false }),
  limits: z
    .object({
      maxGraphSteps: z.number().default(10),
      maxToolCalls: z.number().default(5),
      timeoutMs: z.number().default(60000),
    })
    .default({ maxGraphSteps: 10, maxToolCalls: 5, timeoutMs: 60000 }),
  github: z
    .object({
      owner: z.string(),
      repo: z.string(),
      defaultPrNumber: z.string(),
    })
    .optional(),
  nodes: z.array(z.any()).default([]),
  edges: z.array(z.any()).default([]),
  entryNodeId: z.string().optional(),
  bindings: z.array(z.any()).default([]),
});

export type BuilderDefinition = z.infer<typeof builderDefinitionSchema>;

export type AgentNodeConfig = {
  label?: string;
  instructions: string;
  modelId: string;
  tools?: { toolId: string; config?: Record<string, unknown> }[];
  github?: { owner: string; repo: string; defaultPrNumber: string };
};

export function defaultBuilderDefinition(): BuilderDefinition {
  return builderDefinitionSchema.parse({
    schemaVersion: 2,
    instructions: "You are a helpful assistant.",
    model: { provider: "groq", modelId: "qwen/qwen3.8-27b" },
    tools: [],
    memory: { enabled: false },
    limits: { maxToolCalls: 5, timeoutMs: 60000 },
    entryNodeId: "start",
    nodes: [
      { id: "start", type: "start", label: "Start" },
      {
        id: "agent",
        type: "agent",
        config: {
          label: "Main agent",
          instructions: "You are a helpful assistant.",
          modelId: "qwen/qwen3.8-27b",
          tools: [],
          github: { owner: "", repo: "", defaultPrNumber: "" },
        },
      },
      { id: "end", type: "end", label: "End" },
    ],
    edges: [
      { id: "e-start-agent", source: "start", target: "agent" },
      { id: "e-agent-end", source: "agent", target: "end" },
    ],
  });
}

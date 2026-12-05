import type { Node, Edge } from "@xyflow/react";
import type { AgentDefinition } from "@/modules/auth/agents/actions/lib/definition";
import { builderDefinitionSchema, defaultBuilderDefinition, type BuilderDefinition } from "./schema";

export function migrateV1ToV2(v1: AgentDefinition): BuilderDefinition {
  return builderDefinitionSchema.parse({
    schemaVersion: 2,
    instructions: v1.instructions,
    model: v1.model,
    tools: v1.tools,
    memory: v1.memory,
    limits: v1.limits,
    github: v1.github,
    entryNodeId: "start",
    nodes: [
      { id: "start", type: "start", label: "Start" },
      {
        id: "agent",
        type: "agent",
        config: {
          label: "Main agent",
          instructions: v1.instructions,
          modelId: v1.model.modelId,
          tools: v1.tools,
          github: v1.github ?? { owner: "", repo: "", defaultPrNumber: "" },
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

/** Returns true if the stored draft JSON looks like a V1 AgentDefinition (schemaVersion: 1). */
export function isV1Definition(raw: unknown): raw is AgentDefinition {
  return (
    typeof raw === "object" &&
    raw !== null &&
    (raw as Record<string, unknown>).schemaVersion === 1
  );
}

/**
 * Returns true if the saved canvas nodes are from the old V1 format —
 * i.e. they don't have a "start" node (V2 always has one).
 */
export function isV1Canvas(nodes: Node[]): boolean {
  return nodes.length > 0 && !nodes.some((n) => n.type === "start");
}

/**
 * Parses any stored draftDefinition (V1 or V2) into a valid BuilderDefinition.
 * Falls back to the default if parsing fails.
 */
export function loadBuilderDefinition(raw: unknown): BuilderDefinition {
  if (isV1Definition(raw)) {
    return migrateV1ToV2(raw);
  }
  const result = builderDefinitionSchema.safeParse(raw);
  return result.success ? result.data : defaultBuilderDefinition();
}

/**
 * Migrates a V1-era canvas (nodes + edges without start/end nodes)
 * into a full V2 BuilderDefinition.
 * Optionally accepts the original V1 definition to preserve instructions/model/tools.
 */
export function migrateV1CanvasToV2(
  nodes: Node[],
  edges: Edge[],
  v1Definition?: AgentDefinition
): BuilderDefinition {
  const base = v1Definition ? migrateV1ToV2(v1Definition) : defaultBuilderDefinition();
  return builderDefinitionSchema.parse({
    ...base,
    nodes: [],
    edges: [],
  });
}

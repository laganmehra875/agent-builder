import type { Edge, Node } from "@xyflow/react";
import type { BuilderDefinition } from "@/modules/workflows/lib/schema";
import { defaultBuilderDefinition } from "@/modules/workflows/lib/schema";
import { getToolLabel, getToolIcon } from "@/modules/builder/lib/tools-catalog";
import {
    isV1Canvas,
    isV1Definition,
    loadBuilderDefinition,
    migrateV1CanvasToV2,
} from "@/modules/workflows/lib/migrate-v1";

export type SavedCanvas = {
    nodes: Node[];
    edges: Edge[];
};

const DEFAULT_POSITIONS = {
    start: { x: 80, y: 160 },
    agent: { x: 360, y: 120 },
    end: { x: 720, y: 160 },
};

function builderNodeToFlowNode(
    builder: BuilderDefinition,
    nodeId: string,
    position: { x: number; y: number }
): Node | null {
    const node = builder.nodes?.find((n) => n.id === nodeId);

    if (nodeId === "start") {
        return {
            id: "start",
            type: "start",
            position,
            data: { label: node?.label ?? "Start" },
        };
    }

    if (nodeId === "end") {
        return {
            id: "end",
            type: "end",
            position,
            data: { label: node?.label ?? "End" },
        };
    }

    if (nodeId === "agent") {
        const config = node?.type === "agent" ? node.config : null;
        return {
            id: "agent",
            type: "agent",
            position,
            data: {
                label: config?.label ?? "Main agent",
                instructions: config?.instructions ?? builder.instructions ?? "You are a helpful assistant.",
                modelId: config?.modelId ?? builder.model?.modelId ?? "gpt-4o-mini",
                tools: config?.tools ?? builder.tools ?? [],
                github: config?.github ?? builder.github ?? { owner: "", repo: "", defaultPrNumber: "" },
                memoryEnabled: builder.memory?.enabled ?? false,
            },
        };
    }

    return null;
}

export function definitionToCanvas(
    definition: BuilderDefinition,
    savedCanvas: SavedCanvas | null
) {
    const useSaved =
        savedCanvas?.nodes?.length &&
        !isV1Canvas(savedCanvas.nodes) &&
        savedCanvas.nodes.some((n) => n.type === "start");

    if (useSaved) {
        const agentNode = definition.nodes?.find((n) => n.type === "agent");
        const agentConfig =
            agentNode?.type === "agent" ? agentNode.config : null;

        const nodes = savedCanvas!.nodes.map((n) => {
            if (n.type === "agent" && agentConfig) {
                return {
                    ...n,
                    data: {
                        label: agentConfig.label,
                        instructions: agentConfig.instructions,
                        modelId: agentConfig.modelId,
                        tools: agentConfig.tools,
                        github: agentConfig.github ?? { owner: "", repo: "", defaultPrNumber: "" },
                        memoryEnabled: definition.memory?.enabled ?? false,
                    },
                };
            }
            return n;
        });

        return { nodes, edges: savedCanvas!.edges ?? [] };
    }

    const nodes: Node[] = [];
    for (const [id, pos] of Object.entries(DEFAULT_POSITIONS)) {
        const flowNode = builderNodeToFlowNode(definition, id, pos);
        if (flowNode) nodes.push(flowNode);
    }

    let edges: Edge[] = (definition.edges || []).map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        animated: true,
    }));

    // If definition has tools, spawn separate Tool Nodes connected to the Agent!
    const agentNode = definition.nodes?.find((n) => n.type === "agent");
    const agentConfig = agentNode?.type === "agent" ? agentNode.config : null;
    const initialTools = definition.tools?.length ? definition.tools : (agentConfig?.tools ?? []);

    initialTools.forEach((t: { toolId: string; config?: Record<string, unknown> }, i: number) => {
        const toolNodeId = `tool-${t.toolId}-${i}`;
        const total = initialTools.length;
        // Position tool nodes neatly spaced below the Agent node
        const xOffset = 360 - ((total - 1) * 95) + (i * 190);
        nodes.push({
            id: toolNodeId,
            type: "tool",
            position: { x: xOffset, y: 350 },
            data: {
                toolId: t.toolId,
                label: getToolLabel(t.toolId, t.config),
                icon: getToolIcon(t.toolId, t.config),
                config: t.config ?? {},
            },
        });
        edges.push({
            id: `e-${toolNodeId}-agent`,
            source: toolNodeId,
            target: "agent",
            targetHandle: "tools",
            animated: true,
            style: { stroke: "#06b6d4", strokeWidth: 1.5, strokeDasharray: "4,4" },
        });
    });

    if (edges.length === 0) {
        edges = [
            { id: "e-start-agent", source: "start", target: "agent", animated: true },
            { id: "e-agent-end", source: "agent", target: "end", animated: true },
        ];
    }

    return { nodes, edges };
}

export function canvasToBuilderDefinition(
    nodes: Node[],
    edges: Edge[],
    opts?: { memoryEnabled?: boolean; limits?: BuilderDefinition["limits"] }
): BuilderDefinition {
    const base = defaultBuilderDefinition();
    const memoryEnabled = opts?.memoryEnabled;
    const limits = opts?.limits ?? base.limits;
    const defaultAgent = base.nodes?.find((n) => n.type === "agent");
    const defaultConfig = defaultAgent?.type === "agent" ? defaultAgent.config : null;

    const startNode = nodes.find((n) => n.type === "start");
    const agentFlowNode = nodes.find((n) => n.type === "agent");
    const endNode = nodes.find((n) => n.type === "end");

    // Collect all separate Tool Nodes on the canvas
    const toolNodes = nodes.filter((n) => n.type === "tool");
    const collectedTools = toolNodes.map((n) => ({
        toolId: (n.data.toolId as string) || "tool",
        config: (n.data.config as Record<string, unknown>) ?? {},
    }));

    const agentConfig = {
        label: (agentFlowNode?.data.label as string) ?? defaultConfig?.label ?? "Main agent",
        instructions:
            (agentFlowNode?.data.instructions as string) ??
            defaultConfig?.instructions ??
            "You are a helpful assistant.",
        modelId:
            (agentFlowNode?.data.modelId as string) ?? defaultConfig?.modelId ?? "qwen/qwen3.8-27b",
        tools: collectedTools.length > 0 ? collectedTools : ((agentFlowNode?.data.tools as any[]) ?? []),
        github: (agentFlowNode?.data.github as {
            owner: string;
            repo: string;
            defaultPrNumber: string;
        }) ??
            defaultConfig?.github ?? { owner: "", repo: "", defaultPrNumber: "" },
    };

    const builderNodes: BuilderDefinition["nodes"] = [
        {
            id: startNode?.id ?? "start",
            type: "start",
            label: (startNode?.data.label as string) ?? "Start",
        },
        { id: agentFlowNode?.id ?? "agent", type: "agent", config: agentConfig },
        {
            id: endNode?.id ?? "end",
            type: "end",
            label: (endNode?.data.label as string) ?? "End",
        },
    ];

    let builderEdges = edges
        .filter((e) => {
            const ids = new Set(builderNodes.map((n) => n.id));
            return ids.has(e.source) && ids.has(e.target);
        })
        .map((e) => ({ id: e.id, source: e.source, target: e.target }));

    if (builderEdges.length === 0) {
        builderEdges = [
            { id: "e-start-agent", source: "start", target: "agent" },
            { id: "e-agent-end", source: "agent", target: "end" },
        ];
    }

    const memoryFromNode = agentFlowNode?.data.memoryEnabled as boolean | undefined;

    return {
        schemaVersion: 2,
        entryNodeId: startNode?.id ?? "start",
        instructions: agentConfig.instructions,
        model: { provider: "openai", modelId: agentConfig.modelId },
        tools: agentConfig.tools,
        github: agentConfig.github,
        nodes: builderNodes,
        edges: builderEdges,
        memory: { enabled: memoryEnabled ?? memoryFromNode ?? base.memory.enabled },
        limits,
        bindings: [],
    };
}

export function loadCanvasFromDraft(
    draftDefinition: unknown,
    savedCanvas: SavedCanvas | null
) {
    let builder = loadBuilderDefinition(draftDefinition);

    if (savedCanvas?.nodes?.length && isV1Canvas(savedCanvas.nodes)) {
        const fallback = isV1Definition(draftDefinition) ? draftDefinition : undefined;
        builder = migrateV1CanvasToV2(savedCanvas.nodes, savedCanvas.edges ?? [], fallback);
        return definitionToCanvas(builder, null);
    }

    return definitionToCanvas(builder, savedCanvas);
}
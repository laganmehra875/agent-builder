"use client";

import {
    Background,
    BackgroundVariant,
    Controls,
    MiniMap,
    ReactFlow,
    type NodeTypes,
    type DefaultEdgeOptions,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { AgentNode } from "@/modules/builder/components/nodes/agent-node";
import { EndNode } from "@/modules/builder/components/nodes/end-node";
import { StartNode } from "@/modules/builder/components/nodes/start-node";
import { ToolNode } from "@/modules/builder/components/nodes/tool-node";
import { useCanvasStore } from "@/modules/builder/store/canvas-store";

const nodeTypes: NodeTypes = {
    agent: AgentNode,
    start: StartNode,
    end: EndNode,
    tool: ToolNode,
};

const defaultEdgeOptions: DefaultEdgeOptions = {
    type: "smoothstep",
    animated: true,
    style: {
        stroke: "#6366f1",
        strokeWidth: 2,
    },
};

export function AgentCanvas() {
    const nodes = useCanvasStore((s) => s.nodes);
    const edges = useCanvasStore((s) => s.edges);
    const onNodesChange = useCanvasStore((s) => s.onNodesChange);
    const onEdgesChange = useCanvasStore((s) => s.onEdgesChange);
    const onConnect = useCanvasStore((s) => s.onConnect);
    const selectNode = useCanvasStore((s) => s.selectNode);

    return (
        <div className="relative h-full w-full bg-background/50">
            {/* Ambient subtle glow in canvas center */}
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(99,102,241,0.12),rgba(255,255,255,0))]" />

            <ReactFlow
                nodes={nodes}
                edges={edges}
                nodeTypes={nodeTypes}
                defaultEdgeOptions={defaultEdgeOptions}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                onNodeClick={(_, node) => selectNode(node.id)}
                onPaneClick={() => selectNode(null)}
                colorMode="dark"
                fitView
                fitViewOptions={{ padding: 0.25 }}
                minZoom={0.3}
                maxZoom={1.8}
            >
                <Background
                    variant={BackgroundVariant.Dots}
                    gap={22}
                    size={1.5}
                    color="#27272a"
                />
                <Controls
                    showInteractive={false}
                    className="!bg-card/90 !border !border-border/80 !rounded-xl !shadow-xl !backdrop-blur-md overflow-hidden [&>button]:!bg-transparent [&>button]:!border-border/40 [&>button:hover]:!bg-muted [&>button>svg]:!fill-foreground"
                />
                <MiniMap
                    zoomable
                    pannable
                    className="!bg-card/90 !border !border-border/80 !rounded-xl !shadow-xl !backdrop-blur-md overflow-hidden"
                    maskColor="rgba(0, 0, 0, 0.75)"
                    nodeColor={(node) => {
                        if (node.type === "start") return "#10b981";
                        if (node.type === "agent") return "#6366f1";
                        if (node.type === "end") return "#f43f5e";
                        return "#71717a";
                    }}
                    nodeStrokeWidth={3}
                />
            </ReactFlow>
        </div>
    );
}

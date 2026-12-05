"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Bot, Sparkles, Brain, Wrench } from "lucide-react";
import { useCanvasStore } from "@/modules/builder/store/canvas-store";

export function AgentNode({ id, data, selected }: NodeProps) {
    const selectNode = useCanvasStore((s) => s.selectNode);
    const nodes = useCanvasStore((s) => s.nodes);
    const edges = useCanvasStore((s) => s.edges);

    const modelId = (data.modelId as string) ?? "qwen/qwen3.8-27b";
    const memoryEnabled = Boolean(data.memoryEnabled);

    // Count how many tool nodes are connected to this agent
    const connectedToolCount = edges.filter(
        (e) => (e.target === id || e.source === id) && nodes.find((n) => (n.id === e.source || n.id === e.target) && n.type === "tool")
    ).length;

    return (
        <div
            onClick={() => selectNode(id)}
            className={`group relative min-w-[220px] max-w-[270px] rounded-2xl border bg-card/95 p-4 shadow-xl backdrop-blur-md transition-all duration-200 hover:shadow-2xl cursor-pointer ${
                selected
                    ? "border-primary ring-2 ring-primary/30 shadow-primary/10"
                    : "border-border/70 hover:border-primary/60"
            }`}
        >
            {/* Top gradient glow accent */}
            <div className="absolute inset-x-0 -top-px h-0.5 rounded-t-2xl bg-gradient-to-r from-violet-500 via-indigo-500 to-cyan-400" />

            {/* Input Handles */}
            <Handle
                type="target"
                position={Position.Left}
                id="left"
                className="!size-2.5 !border-2 !border-background !bg-primary transition-transform hover:scale-125"
                title="Input from Start"
            />
            <Handle
                type="target"
                position={Position.Bottom}
                id="tools"
                className="!size-2.5 !border-2 !border-background !bg-cyan-400 transition-transform hover:scale-125"
                title="Plug Tool Nodes Here"
            />

            {/* Header */}
            <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <div className="flex size-7 items-center justify-center rounded-lg bg-primary/15 text-primary">
                        <Bot className="size-4" />
                    </div>
                    <span className="font-semibold text-xs tracking-tight text-foreground">
                        Agent
                    </span>
                </div>
                <span className="flex items-center gap-1 rounded-full bg-muted/80 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                    <Sparkles className="size-2.5 text-primary" />
                    {modelId}
                </span>
            </div>

            {/* Agent Title & Description */}
            <div className="mt-2.5">
                <h4 className="font-semibold text-sm text-foreground line-clamp-1">
                    {(data.label as string) ?? "Main Agent"}
                </h4>
                <p className="mt-0.5 text-[11px] text-muted-foreground line-clamp-2">
                    {(data.instructions as string) || "System instructions configured"}
                </p>
            </div>

            {/* Connected Tools & Memory Bar */}
            <div className="mt-3 flex items-center justify-between border-t border-border/50 pt-2 text-[10px] font-medium text-muted-foreground">
                <div className="flex items-center gap-1.5 text-cyan-400">
                    <Wrench className="size-3" />
                    <span>{connectedToolCount} Tool Node{connectedToolCount === 1 ? "" : "s"}</span>
                </div>

                {memoryEnabled && (
                    <span className="flex items-center gap-1 text-primary">
                        <Brain className="size-3" />
                        Memory
                    </span>
                )}
            </div>

            {/* Output Handle to End */}
            <Handle
                type="source"
                position={Position.Right}
                id="right"
                className="!size-2.5 !border-2 !border-background !bg-primary transition-transform hover:scale-125"
                title="Output to End"
            />
        </div>
    );
}

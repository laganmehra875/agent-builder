"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Wrench, Trash2 } from "lucide-react";
import { AppIcon } from "@/components/app-icon";
import { useCanvasStore } from "@/modules/builder/store/canvas-store";

export function ToolNode({ id, data, selected }: NodeProps) {
    const selectNode = useCanvasStore((s) => s.selectNode);
    const nodes = useCanvasStore((s) => s.nodes);
    const edges = useCanvasStore((s) => s.edges);

    const toolId = (data.toolId as string) ?? "tool";
    const label = (data.label as string) ?? "Tool";
    const icon = (data.icon as string) ?? "bot";

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        // Remove this tool node and any connected edges
        useCanvasStore.setState({
            nodes: nodes.filter((n) => n.id !== id),
            edges: edges.filter((edge) => edge.source !== id && edge.target !== id),
            isDirty: true,
        });
    };

    return (
        <div
            onClick={() => selectNode(id)}
            className={`group relative min-w-[170px] max-w-[210px] rounded-2xl border bg-card/95 p-3.5 shadow-xl backdrop-blur-md transition-all duration-200 hover:shadow-2xl cursor-pointer ${
                selected
                    ? "border-cyan-500 ring-2 ring-cyan-500/30 shadow-cyan-500/10"
                    : "border-border/70 hover:border-cyan-500/60"
            }`}
        >
            {/* Top gradient glow accent */}
            <div className="absolute inset-x-0 -top-px h-0.5 rounded-t-2xl bg-gradient-to-r from-transparent via-cyan-400 to-transparent" />

            {/* Connecting Handle towards the Agent (Top) */}
            <Handle
                type="source"
                position={Position.Top}
                id="top"
                className="!size-2.5 !border-2 !border-background !bg-cyan-400 transition-transform hover:scale-125"
            />
            {/* Fallback Handle (Right) */}
            <Handle
                type="source"
                position={Position.Right}
                id="right"
                className="!size-2.5 !border-2 !border-background !bg-cyan-400 transition-transform hover:scale-125"
            />

            {/* Header */}
            <div className="flex items-center justify-between gap-2">
                <div className="flex size-7 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-400">
                    <AppIcon name={icon} className="size-4" />
                </div>
                <div className="flex items-center gap-1.5">
                    <span className="rounded-full bg-cyan-500/10 px-2 py-0.5 text-[9px] font-semibold tracking-wider text-cyan-400 uppercase">
                        Tool
                    </span>
                    <button
                        type="button"
                        onClick={handleDelete}
                        className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded hover:bg-destructive/20 text-muted-foreground hover:text-destructive"
                        title="Remove tool"
                    >
                        <Trash2 className="size-3" />
                    </button>
                </div>
            </div>

            {/* Tool Name */}
            <div className="mt-2.5">
                <h4 className="font-semibold text-xs text-foreground tracking-tight line-clamp-1">
                    {label}
                </h4>
                <p className="mt-0.5 text-[10px] text-muted-foreground flex items-center gap-1">
                    <Wrench className="size-2.5" />
                    Attached to Agent
                </p>
            </div>
        </div>
    );
}

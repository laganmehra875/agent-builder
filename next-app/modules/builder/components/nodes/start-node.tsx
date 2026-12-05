"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Play } from "lucide-react";
import { useCanvasStore } from "@/modules/builder/store/canvas-store";

export function StartNode({ data, selected }: NodeProps) {
    const setChatOpen = useCanvasStore((s) => s.setChatOpen);
    const setSettingsOpen = useCanvasStore((s) => s.setSettingsOpen);
    const selectNode = useCanvasStore((s) => s.selectNode);

    const handleRunClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        setSettingsOpen(false);
        selectNode(null);
        setChatOpen(true);
    };

    return (
        <div
            className={`group relative min-w-[170px] rounded-2xl border bg-card/95 p-4 shadow-xl backdrop-blur-md transition-all duration-200 hover:shadow-2xl ${
                selected
                    ? "border-emerald-500 ring-2 ring-emerald-500/30 shadow-emerald-500/10"
                    : "border-border/70 hover:border-emerald-500/60"
            }`}
        >
            {/* Top gradient glow */}
            <div className="absolute inset-x-0 -top-px h-0.5 rounded-t-2xl bg-gradient-to-r from-transparent via-emerald-500/70 to-transparent" />

            <div className="flex items-center justify-between gap-2">
                <div className="flex size-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
                    <Play className="size-3.5 fill-emerald-400 text-emerald-400" />
                </div>
                <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-emerald-400 uppercase">
                    Start
                </span>
            </div>

            <div className="mt-3">
                <h4 className="font-semibold text-xs text-foreground tracking-tight">
                    {(data.label as string) ?? "User Input"}
                </h4>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                    Initial prompt trigger
                </p>
            </div>

            {/* Run in Test Chat Action Button */}
            <button
                type="button"
                onClick={handleRunClick}
                className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-400 shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
                <Play className="size-2.5 fill-emerald-400" />
                <span>Run / Test Chat</span>
            </button>

            {/* Output Handles (both bottom and right for flexible layouts) */}
            <Handle
                type="source"
                position={Position.Right}
                id="right"
                className="!size-2.5 !border-2 !border-background !bg-emerald-500 transition-transform hover:scale-125"
            />
            <Handle
                type="source"
                position={Position.Bottom}
                id="bottom"
                className="!size-2.5 !border-2 !border-background !bg-emerald-500 transition-transform hover:scale-125"
            />
        </div>
    );
}

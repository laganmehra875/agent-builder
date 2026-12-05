"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Flag } from "lucide-react";

export function EndNode({ data, selected }: NodeProps) {
    return (
        <div
            className={`group relative min-w-[170px] rounded-2xl border bg-card/95 p-4 shadow-xl backdrop-blur-md transition-all duration-200 hover:shadow-2xl ${
                selected
                    ? "border-rose-500 ring-2 ring-rose-500/30 shadow-rose-500/10"
                    : "border-border/70 hover:border-rose-500/60"
            }`}
        >
            {/* Top gradient glow */}
            <div className="absolute inset-x-0 -top-px h-0.5 rounded-t-2xl bg-gradient-to-r from-transparent via-rose-500/70 to-transparent" />

            {/* Input Handles */}
            <Handle
                type="target"
                position={Position.Left}
                id="left"
                className="!size-2.5 !border-2 !border-background !bg-rose-500 transition-transform hover:scale-125"
            />
            <Handle
                type="target"
                position={Position.Top}
                id="top"
                className="!size-2.5 !border-2 !border-background !bg-rose-500 transition-transform hover:scale-125"
            />

            <div className="flex items-center justify-between gap-2">
                <div className="flex size-7 items-center justify-center rounded-lg bg-rose-500/15 text-rose-400">
                    <Flag className="size-3.5 fill-rose-400 text-rose-400" />
                </div>
                <span className="rounded-full bg-rose-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-rose-400 uppercase">
                    End
                </span>
            </div>

            <div className="mt-3">
                <h4 className="font-semibold text-xs text-foreground tracking-tight">
                    {(data.label as string) ?? "Assistant Output"}
                </h4>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                    Final response stream
                </p>
            </div>
        </div>
    );
}

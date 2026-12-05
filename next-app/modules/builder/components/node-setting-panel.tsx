"use client";

import { CustomToolSettings } from "@/modules/builder/components/custom-tool-settings";
import { GithubSettings } from "@/modules/builder/components/github-settings";
import type { GithubConfig } from "@/modules/auth/agents/actions/lib/definition";
import { isCustomToolConfig } from "@/modules/builder/lib/custom-tool";
import { popularGptModels } from "@/modules/builder/lib/models";
import { getToolLabel } from "@/modules/builder/lib/tools-catalog";
import { useCanvasStore } from "@/modules/builder/store/canvas-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type ToolEntry = { toolId: string; config: Record<string, unknown> };

export function NodeSettingsPanel() {
    const nodes = useCanvasStore((s) => s.nodes);
    const selectedNodeId = useCanvasStore((s) => s.selectedNodeId);
    const selectedToolIndex = useCanvasStore((s) => s.selectedToolIndex);
    const updateNodeData = useCanvasStore((s) => s.updateNodeData);
    const removeTool = useCanvasStore((s) => s.removeTool);
    const updateTool = useCanvasStore((s) => s.updateTool);
    const selectTool = useCanvasStore((s) => s.selectTool);
    const memoryEnabled = useCanvasStore((s) => s.memoryEnabled);
    const toggleMemory = useCanvasStore((s) => s.toggleMemory);

    const selectedNode = nodes.find((n) => n.id === selectedNodeId);
    const agentNode = nodes.find((n) => n.type === "agent");

    if (selectedToolIndex !== null && agentNode) {
        const tools = (agentNode.data.tools as ToolEntry[]) ?? [];
        const tool = tools[selectedToolIndex];

        if (tool && isCustomToolConfig(tool.config)) {
            return (
                <div className="space-y-4">
                    <Button variant="ghost" size="sm" onClick={() => selectTool(null)}>
                        ← Back to agent
                    </Button>
                    <h3 className="text-sm font-medium">Custom tool</h3>
                    <CustomToolSettings
                        config={tool.config}
                        onChange={(config) => updateTool(selectedToolIndex, config)}
                        onRemove={() => removeTool(selectedToolIndex)}
                    />
                </div>
            );
        }
    }

    if (!selectedNode) {
        return (
            <p className="text-muted-foreground text-sm">
                Click Start, Agent, or End on the canvas to edit settings.
            </p>
        );
    }

    if (selectedNode.type === "start") {
        return (
            <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-border/50 pb-2">
                    <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                        <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                        Start Node (Workflow Trigger)
                    </h3>
                </div>
                <p className="text-muted-foreground text-xs leading-relaxed">
                    This is the entry point of your workflow. When you send a message, it enters here and executes your agent graph.
                </p>

                <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4 space-y-3">
                    <div className="flex items-center gap-2 text-emerald-400 font-medium text-xs">
                        <span>▶</span>
                        <span>Run and Test Your Agent</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-normal">
                        Click below to open the Live Test Chat and send messages to test this workflow live.
                    </p>
                    <Button
                        size="sm"
                        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs shadow-md shadow-emerald-600/20"
                        onClick={() => {
                            useCanvasStore.getState().setChatOpen(true);
                            useCanvasStore.getState().selectNode(null);
                        }}
                    >
                        Open Live Test Chat
                    </Button>
                </div>
            </div>
        );
    }

    if (selectedNode.type === "end") {
        return (
            <div className="space-y-4">
                <h3 className="text-sm font-medium">End node</h3>
                <p className="text-muted-foreground text-sm">
                    Final output returned to the user after the Agent finishes.
                </p>
            </div>
        );
    }

    if (selectedNode.type === "tool") {
        const toolData = selectedNode.data as { toolId: string; label: string; config?: Record<string, unknown> };
        const isCustom = isCustomToolConfig(toolData.config);

        return (
            <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-border/50 pb-2">
                    <h3 className="text-sm font-semibold text-foreground">
                        {toolData.label || "Tool Node"}
                    </h3>
                    <Button
                        variant="destructive"
                        size="xs"
                        onClick={() => {
                            useCanvasStore.setState({
                                nodes: nodes.filter((n) => n.id !== selectedNode.id),
                                edges: useCanvasStore.getState().edges.filter(
                                    (e) => e.source !== selectedNode.id && e.target !== selectedNode.id
                                ),
                                selectedNodeId: null,
                                isDirty: true,
                            });
                        }}
                    >
                        Remove
                    </Button>
                </div>
                <p className="text-muted-foreground text-xs">
                    This tool node is wired directly to the Agent and provides specialized capabilities.
                </p>

                {isCustom && (
                    <CustomToolSettings
                        config={toolData.config as any}
                        onChange={(config) => updateNodeData(selectedNode.id, { config, label: config.name })}
                        onRemove={() => {
                            useCanvasStore.setState({
                                nodes: nodes.filter((n) => n.id !== selectedNode.id),
                                edges: useCanvasStore.getState().edges.filter(
                                    (e) => e.source !== selectedNode.id && e.target !== selectedNode.id
                                ),
                                selectedNodeId: null,
                                isDirty: true,
                            });
                        }}
                    />
                )}
            </div>
        );
    }

    if (selectedNode.type === "agent") {
        const github = (selectedNode.data.github as GithubConfig) ?? {
            owner: "",
            repo: "",
            defaultPrNumber: "",
        };
        const modelId = (selectedNode.data.modelId as string) ?? "gpt-4o-mini";
        const tools = (selectedNode.data.tools as ToolEntry[]) ?? [];

        return (
            <div className="space-y-4">
                <h3 className="text-sm font-medium">Agent</h3>

                <div className="space-y-2">
                    <Label htmlFor="agent-label">Label</Label>
                    <Input
                        id="agent-label"
                        defaultValue={(selectedNode.data.label as string) ?? "Main agent"}
                        onChange={(e) => updateNodeData(selectedNode.id, { label: e.target.value })}
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="instructions">Instructions</Label>
                    <Textarea
                        id="instructions"
                        rows={6}
                        defaultValue={(selectedNode.data.instructions as string) ?? ""}
                        onChange={(e) => updateNodeData(selectedNode.id, { instructions: e.target.value })}
                    />
                </div>

                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <Label htmlFor="model">Model ID</Label>
                        <span className="text-[10px] text-emerald-400 font-medium">Free via Groq</span>
                    </div>
                    <Input
                        id="model"
                        value={modelId}
                        placeholder="qwen/qwen3.8-27b"
                        onChange={(e) => updateNodeData(selectedNode.id, { modelId: e.target.value })}
                    />
                    <div className="flex flex-wrap gap-1.5">
                        {popularGptModels.map((model) => (
                            <Button
                                key={model}
                                type="button"
                                variant={modelId === model ? "default" : "outline"}
                                size="xs"
                                className="text-[11px]"
                                onClick={() => updateNodeData(selectedNode.id, { modelId: model })}
                            >
                                {model}
                            </Button>
                        ))}
                    </div>
                </div>

                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <Label>Connected Tools</Label>
                        <span className="text-[10px] text-cyan-400 font-medium">Modular Canvas Nodes</span>
                    </div>
                    <p className="text-muted-foreground text-xs">
                        Each tool is its own separate node on the canvas. Open the <strong>Tools</strong> drawer to attach more tools!
                    </p>
                </div>

                <div className="space-y-2">
                    <Label>Memory</Label>
                    <Button variant="outline" size="sm" onClick={toggleMemory}>
                        {memoryEnabled ? "Disable memory" : "Enable memory"}
                    </Button>
                </div>

                <GithubSettings nodeId={selectedNode.id} github={github} />
            </div>
        );
    }

    return null;
}
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    Save,
    Wrench,
    Settings2,
    Check,
    Sparkles,
    Sliders,
    MessageSquare,
} from "lucide-react";
import { useSaveAgent } from "@/modules/auth/agents/actions/hooks/use-agents";
import type { Agent } from "@/lib/generated/prisma/client";
import { AgentCanvas } from "@/modules/builder/components/agent-canvas";
import { NodeSettingsPanel } from "@/modules/builder/components/node-setting-panel";
import { ToolPicker } from "@/modules/builder/components/tool-picker";
import { ChatPanel } from "@/modules/playground/components/chat-panel";
import { useCanvasStore } from "@/modules/builder/store/canvas-store";
import { Button, buttonVariants } from "@/components/ui/button";

type AgentBuilderProps = {
    agent: Agent;
};

export function AgentBuilder({ agent }: AgentBuilderProps) {
    const init = useCanvasStore((s) => s.init);
    const getDefinition = useCanvasStore((s) => s.getDefinition);
    const getCanvas = useCanvasStore((s) => s.getCanvas);
    const markClean = useCanvasStore((s) => s.markClean);
    const isDirty = useCanvasStore((s) => s.isDirty);
    const selectedNodeId = useCanvasStore((s) => s.selectedNodeId);
    const selectNode = useCanvasStore((s) => s.selectNode);
    const chatOpen = useCanvasStore((s) => s.chatOpen);
    const setChatOpen = useCanvasStore((s) => s.setChatOpen);
    const settingsOpen = useCanvasStore((s) => s.settingsOpen);
    const setSettingsOpen = useCanvasStore((s) => s.setSettingsOpen);

    const [name, setName] = useState(agent.name);
    const [savedNotice, setSavedNotice] = useState(false);
    const [showToolsDrawer, setShowToolsDrawer] = useState(false);

    const saveAgent = useSaveAgent(agent.id);

    useEffect(() => {
        init(agent.draftDefinition, agent.canvas);
    }, [agent.draftDefinition, agent.canvas, init]);

    // When a node is clicked on the canvas, open the settings drawer and close chat
    useEffect(() => {
        if (selectedNodeId) {
            setSettingsOpen(true);
            setChatOpen(false);
        }
    }, [selectedNodeId, setSettingsOpen, setChatOpen]);

    const handleSave = () => {
        const draftDefinition = getDefinition();
        const canvas = getCanvas();

        saveAgent.mutate(
            {
                name,
                description: agent.description || "",
                draftDefinition,
                canvas,
            },
            {
                onSuccess: () => {
                    markClean();
                    setSavedNotice(true);
                    setTimeout(() => setSavedNotice(false), 2500);
                },
            }
        );
    };

    return (
        <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-background">
            {/* Top Navigation & Actions Bar */}
            <header className="flex h-14 shrink-0 items-center justify-between border-b border-border/60 bg-background/80 px-4 backdrop-blur-xl z-20">
                <div className="flex items-center gap-3">
                    <Link
                        href="/agents"
                        className={buttonVariants({
                            variant: "ghost",
                            size: "icon",
                            className: "size-8 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground",
                        })}
                        title="Back to agents"
                    >
                        <ArrowLeft className="size-4" />
                    </Link>

                    <div className="flex items-center gap-2.5">
                        <span className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 via-primary/10 to-transparent border border-primary/20 text-lg shadow-sm">
                            {agent.icon || "🤖"}
                        </span>
                        <input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="h-8 max-w-[260px] rounded-lg bg-transparent px-2 font-semibold text-sm tracking-tight hover:bg-muted/50 focus:bg-muted/70 focus:outline-none focus:ring-1 focus:ring-primary/40 transition-colors"
                            placeholder="Agent Name"
                        />
                        <span className="hidden sm:inline-flex items-center rounded-full bg-primary/10 border border-primary/20 px-2 py-0.5 text-[10px] font-medium text-primary">
                            Node Flow
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {/* Live Test Chat Toggle */}
                    <Button
                        variant={chatOpen ? "default" : "outline"}
                        size="sm"
                        onClick={() => {
                            if (!chatOpen) {
                                setSettingsOpen(false);
                                selectNode(null);
                            }
                            setChatOpen(!chatOpen);
                        }}
                        className={`gap-1.5 rounded-lg text-xs font-semibold transition-all ${
                            chatOpen
                                ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm shadow-emerald-500/30"
                                : "border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-300"
                        }`}
                    >
                        <MessageSquare className="size-3.5" />
                        <span>Test Chat</span>
                    </Button>

                    {/* Tools Drawer Toggle */}
                    <Button
                        variant={showToolsDrawer ? "secondary" : "outline"}
                        size="sm"
                        onClick={() => setShowToolsDrawer((prev) => !prev)}
                        className="gap-1.5 rounded-lg border-border/70 text-xs font-medium"
                    >
                        <Wrench className="size-3.5 text-primary" />
                        <span className="hidden sm:inline">Tools</span>
                    </Button>

                    {/* Settings Panel Toggle */}
                    <Button
                        variant={settingsOpen ? "secondary" : "outline"}
                        size="sm"
                        onClick={() => {
                            if (!settingsOpen) {
                                setChatOpen(false);
                            }
                            setSettingsOpen(!settingsOpen);
                        }}
                        className="gap-1.5 rounded-lg border-border/70 text-xs font-medium"
                    >
                        <Settings2 className="size-3.5 text-primary" />
                        <span className="hidden sm:inline">Settings</span>
                    </Button>

                    {/* Save Button */}
                    <Button
                        onClick={handleSave}
                        disabled={saveAgent.isPending}
                        size="sm"
                        className="gap-1.5 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm shadow-primary/25 font-medium text-xs px-3.5"
                    >
                        {savedNotice ? (
                            <>
                                <Check className="size-3.5 text-emerald-300" />
                                <span>Saved</span>
                            </>
                        ) : saveAgent.isPending ? (
                            <span>Saving...</span>
                        ) : (
                            <>
                                <Save className="size-3.5" />
                                <span>Save {isDirty ? "•" : ""}</span>
                            </>
                        )}
                    </Button>
                </div>
            </header>

            {/* Interactive Workspace Area */}
            <div className="relative flex flex-1 overflow-hidden">
                {/* Left Drawer: Tools Catalog */}
                {showToolsDrawer && (
                    <aside className="w-80 shrink-0 overflow-y-auto border-r border-border/60 bg-card/95 p-4 shadow-2xl backdrop-blur-xl z-10 transition-all">
                        <div className="mb-3 flex items-center justify-between pb-2 border-b border-border/50">
                            <h2 className="flex items-center gap-2 font-semibold text-xs tracking-tight text-foreground uppercase">
                                <Sparkles className="size-3.5 text-primary" />
                                Tools Catalog
                            </h2>
                            <Button
                                variant="ghost"
                                size="xs"
                                className="text-muted-foreground hover:text-foreground h-6 px-2 text-[11px]"
                                onClick={() => setShowToolsDrawer(false)}
                            >
                                Close
                            </Button>
                        </div>
                        <ToolPicker />
                    </aside>
                )}

                {/* Center: Node Canvas */}
                <main className="relative flex-1 h-full w-full">
                    <AgentCanvas />
                </main>

                {/* Right Drawer: Node Settings Panel */}
                {settingsOpen && (
                    <aside className="w-96 shrink-0 overflow-y-auto border-l border-border/60 bg-card/95 p-5 shadow-2xl backdrop-blur-xl z-10 transition-all">
                        <div className="mb-4 flex items-center justify-between border-b border-border/50 pb-2.5">
                            <h2 className="flex items-center gap-2 font-semibold text-xs tracking-tight text-foreground uppercase">
                                <Sliders className="size-3.5 text-primary" />
                                Configuration
                            </h2>
                            <Button
                                variant="ghost"
                                size="xs"
                                className="text-muted-foreground hover:text-foreground h-6 px-2 text-[11px]"
                                onClick={() => {
                                    setSettingsOpen(false);
                                    selectNode(null);
                                }}
                            >
                                Close
                            </Button>
                        </div>
                        <NodeSettingsPanel />
                    </aside>
                )}

                {/* Right Drawer: Live Test Chat Panel */}
                {chatOpen && (
                    <aside className="w-[420px] shrink-0 flex flex-col border-l border-border/60 bg-card/95 shadow-2xl backdrop-blur-xl z-10 transition-all">
                        <div className="flex h-12 items-center justify-between border-b border-border/50 px-4">
                            <h2 className="flex items-center gap-2 font-semibold text-xs tracking-tight text-foreground uppercase">
                                <MessageSquare className="size-3.5 text-emerald-400" />
                                Live Test Chat
                            </h2>
                            <Button
                                variant="ghost"
                                size="xs"
                                className="text-muted-foreground hover:text-foreground h-6 px-2 text-[11px]"
                                onClick={() => setChatOpen(false)}
                            >
                                Close
                            </Button>
                        </div>
                        <div className="flex-1 overflow-hidden">
                            <ChatPanel
                                agentId={agent.id}
                                welcomeMessage={agent.welcomeMessage}
                                starterPrompts={(agent.starterPrompts as string[]) ?? []}
                            />
                        </div>
                    </aside>
                )}
            </div>
        </div>
    );
}

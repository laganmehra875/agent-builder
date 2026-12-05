"use client";

import Link from "next/link";
import { Plus, Bot, MoreVertical, Trash2, ArrowRight, Loader2 } from "lucide-react";
import { useAgents, useCreateBlankAgent, useDeleteAgent } from "../actions/hooks/use-agents";
import { Button, buttonVariants } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";

export function AgentsPageContent() {
    const { data: agents, isLoading, error } = useAgents();
    const { mutate: createBlankAgent, isPending: isCreating } = useCreateBlankAgent();
    const { mutate: deleteAgent, isPending: isDeleting } = useDeleteAgent();

    return (
        <div className="flex flex-1 flex-col gap-6 p-6 md:p-8">
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="font-heading text-2xl font-bold tracking-tight">My Agents</h1>
                    <p className="text-muted-foreground text-sm">
                        Create, manage, and configure your autonomous AI agents.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        onClick={() => createBlankAgent()}
                        disabled={isCreating}
                    >
                        {isCreating ? (
                            <>
                                <Loader2 className="mr-2 size-4 animate-spin" />
                                Creating...
                            </>
                        ) : (
                            <>
                                <Plus className="mr-2 size-4" />
                                Quick Blank Agent
                            </>
                        )}
                    </Button>
                    <Link href="/agents/new" className={buttonVariants()}>
                        <Plus className="mr-2 size-4" />
                        New from Template
                    </Link>
                </div>
            </div>

            {/* Loading State */}
            {isLoading && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {[1, 2, 3].map((i) => (
                        <Card key={i} className="flex flex-col justify-between">
                            <CardHeader className="gap-2">
                                <Skeleton className="size-10 rounded-lg" />
                                <Skeleton className="h-5 w-3/4" />
                                <Skeleton className="h-4 w-full" />
                            </CardHeader>
                            <CardFooter>
                                <Skeleton className="h-8 w-24" />
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}

            {/* Error State */}
            {error && (
                <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-6 text-center text-sm text-destructive">
                    Failed to load agents: {error.message}
                </div>
            )}

            {/* Empty State */}
            {!isLoading && !error && (!agents || agents.length === 0) && (
                <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed p-12 text-center">
                    <div className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <Bot className="size-7" />
                    </div>
                    <h2 className="mt-4 font-heading text-lg font-semibold">No agents yet</h2>
                    <p className="text-muted-foreground mt-1 max-w-sm text-sm">
                        Get started by creating a blank agent from scratch or pick one from our pre-built templates.
                    </p>
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                        <Button
                            variant="outline"
                            onClick={() => createBlankAgent()}
                            disabled={isCreating}
                        >
                            <Plus className="mr-2 size-4" />
                            Blank Agent
                        </Button>
                        <Link href="/agents/new" className={buttonVariants()}>
                            Browse Templates
                        </Link>
                    </div>
                </div>
            )}

            {/* Agents Grid */}
            {!isLoading && !error && agents && agents.length > 0 && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {agents.map((agent) => (
                        <Card
                            key={agent.id}
                            className="group flex flex-col justify-between transition-all hover:border-primary/50 hover:shadow-sm"
                        >
                            <CardHeader>
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex size-10 items-center justify-center rounded-lg bg-muted text-xl shadow-xs">
                                        {agent.icon || "🤖"}
                                    </div>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger className="text-muted-foreground hover:text-foreground rounded p-1 outline-none">
                                            <MoreVertical className="size-4" />
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem
                                                onClick={() => deleteAgent(agent.id)}
                                                disabled={isDeleting}
                                                className="text-destructive focus:bg-destructive/10 focus:text-destructive cursor-pointer"
                                            >
                                                <Trash2 className="mr-2 size-4" />
                                                Delete
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                                <CardTitle className="mt-3 line-clamp-1">{agent.name}</CardTitle>
                                <CardDescription className="line-clamp-2">
                                    {agent.description || "No description provided."}
                                </CardDescription>
                            </CardHeader>
                            <CardFooter className="flex items-center justify-between border-t pt-3">
                                <span className="text-muted-foreground text-xs">
                                    {new Date(agent.updatedAt).toLocaleDateString()}
                                </span>
                                <Link
                                    href={`/agents/${agent.id}/builder`}
                                    className={buttonVariants({ variant: "ghost", size: "sm", className: "gap-1" })}
                                >
                                    Open Builder
                                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                                </Link>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}

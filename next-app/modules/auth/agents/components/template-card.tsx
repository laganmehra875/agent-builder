"use client";

import { useCreateFromTemplate } from "@/modules/auth/agents/actions/hooks/use-agents";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import type { AgentTemplate } from "@/modules/auth/agents/actions/lib/templates";

type TemplateCardProps = {
    template: AgentTemplate;
};

export function TemplateCard({ template }: TemplateCardProps) {
    const createFromTemplate = useCreateFromTemplate();

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <span className="text-2xl">{template.icon}</span>
                    {template.name}
                </CardTitle>
                <CardDescription>{template.description}</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground text-sm">{template.welcomeMessage}</p>
            </CardContent>
            <CardFooter>
                <Button
                    onClick={() => createFromTemplate.mutate(template.id)}
                    disabled={createFromTemplate.isPending}
                >
                    {createFromTemplate.isPending ? "Creating..." : "Use template"}
                </Button>
            </CardFooter>
        </Card>
    );
}

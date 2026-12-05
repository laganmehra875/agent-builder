export default async function AgentDetailPage({
    params,
}: {
    params: Promise<{ agentId: string }>;
}) {
    const { agentId } = await params;

    return (
        <div className="p-8">
            <h1 className="font-heading text-2xl font-bold">Agent Details</h1>
            <p className="text-muted-foreground text-sm">Agent ID: {agentId}</p>
        </div>
    );
}

import { ChatGroq } from "@langchain/groq";
import { ChatOpenAI } from "@langchain/openai";
import {
    AIMessage,
    AIMessageChunk,
    HumanMessage,
    SystemMessage,
    ToolMessage,
    type BaseMessage,
} from "@langchain/core/messages";
import type { AgentNodeConfig } from "@/modules/workflows/lib/schema";
import { getToolsForAgent } from "@/modules/tools/lib/registry";
import type { RunEvent } from "./run-agent";

type RunAgentNodeOptions = {
    config: AgentNodeConfig;
    history: { role: string; content: string }[];
    userMessage: string;
    userId: string;
    maxToolCalls: number;
    onEvent: (event: RunEvent) => void;
};

export async function runAgentNode({
    config,
    history,
    userMessage,
    userId,
    maxToolCalls,
    onEvent,
}: RunAgentNodeOptions) {
    const groqKey = process.env.GROQ_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;

    if (!groqKey && !openaiKey) {
        throw new Error("Add GROQ_API_KEY to your .env file to run agents");
    }

    const tools = await getToolsForAgent(config, userId);

    // Map or fallback to the active Groq models
    let modelId = config.modelId || "qwen/qwen3.8-27b";
    if (modelId.startsWith("llama-") || !modelId) {
        modelId = "qwen/qwen3.8-27b";
    }

    // Default to free open-source Groq if available
    const model = groqKey
        ? new ChatGroq({
              model: modelId,
              apiKey: groqKey,
              temperature: 0.7,
          })
        : new ChatOpenAI({
              model: config.modelId || "gpt-4o-mini",
              apiKey: openaiKey!,
          });

    const modelWithTools = tools.length > 0 ? model.bindTools(tools) : model;

    let systemInstruction = config.instructions || "You are an intelligent AI assistant.";
    if (config.github?.owner && config.github?.repo) {
        systemInstruction += `\n\n[GitHub Defaults]
- Target repository: ${config.github.owner}/${config.github.repo}
${config.github.defaultPrNumber ? `- Default Pull Request: #${config.github.defaultPrNumber}\n` : ""}
When the user asks about their repo, files, code, or pull requests without specifying a repository, always call your GitHub tools using this repository.`;
    }

    const messages: BaseMessage[] = [
        new SystemMessage(systemInstruction),
        ...history.map((m) =>
            m.role === "user" ? new HumanMessage(m.content) : new AIMessage(m.content)
        ),
        new HumanMessage(userMessage),
    ];

    let toolCallCount = 0;
    let finalText = "";

    while (true) {
        // Stream the reply so the user sees text as it is generated.
        let response: AIMessageChunk | undefined;

        for await (const chunk of await modelWithTools.stream(messages)) {
            response = response ? response.concat(chunk) : chunk;

            if (chunk.text) {
                finalText += chunk.text;
                onEvent({ type: "text_delta", text: chunk.text });
            }
        }

        if (!response) {
            throw new Error("The model returned an empty response");
        }

        messages.push(response);

        const toolCalls = response.tool_calls ?? [];

        // No tool calls means the model is done answering.
        if (toolCalls.length === 0) {
            return finalText;
        }

        for (const call of toolCalls) {
            toolCallCount++;

            if (toolCallCount > maxToolCalls) {
                throw new Error(`Too many tool calls (limit is ${maxToolCalls})`);
            }

            onEvent({ type: "tool_started", tool: call.name, input: call.args });

            const matchedTool = tools.find((t: any) => t.name === call.name);
            let output = "Tool not found";

            if (matchedTool) {
                try {
                    output = String(await matchedTool.invoke(call.args));
                } catch (err) {
                    output = err instanceof Error ? err.message : "Tool failed";
                }
            }

            onEvent({ type: "tool_completed", tool: call.name, output });

            messages.push(
                new ToolMessage({
                    content: output,
                    tool_call_id: call.id ?? call.name,
                })
            );
        }
    }
}

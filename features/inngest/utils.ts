import { Sandbox } from "@e2b/code-interpreter";
import type { AgentResult } from "@inngest/agent-kit";

export interface CodeAgentState {
    sandboxId: string;
    summary: string;
    files: Record<string, string>;
}

/** Plain text from agent output, with a fallback when nothing is found. */
export function agentOutputText(
    output: AgentResult["output"],
    fallback: string,
): string {
    return (
        lastAssistantTextMessageContent({ output }) ?? fallback
    );
}

/** Save `<task_summary>` from the agent's latest reply into network state. */
export function captureTaskSummary(
    result: AgentResult,
    network?: { state: { data: { summary?: string } } },
) {
    const text = lastAssistantTextMessageContent(result);
    if (text?.includes("<task_summary>") && network) {
        network.state.data.summary = text;
    }
}

export async function connectSandbox(sandboxId: string) {
    return Sandbox.connect(sandboxId);
}

export function lastAssistantTextMessageContent(result: Pick<AgentResult, "output">) {
    const message = result.output.findLast(
        (item) => item.type === "text" && item.role === "assistant",
    );
    if (message?.type !== "text" || !message.content) return undefined;

    return typeof message.content === "string"
        ? message.content
        : message.content.map((part) => part.text).join("");
}

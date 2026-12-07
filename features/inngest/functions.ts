import { Sandbox } from "@e2b/code-interpreter";
import { inngest } from "./client";
import { FRAGMENT_TITLE_PROMPT, PROMPT, RESPONSE_PROMPT } from "@/lib/prompt";
import {
    createAgent,
    createNetwork,
    createState,
    createTool,
    openai,
} from "@inngest/agent-kit";
import z from "zod";

import { buildAgentInput } from "./agent-input";
import { saveGenerationError } from "./errors";
import { createSiteSandbox } from "./sandbox";
import {
    agentOutputText,
    captureTaskSummary,
    connectSandbox,
    type CodeAgentState,
} from "./utils";
import { prisma } from "@/lib/prisma";
import { MessageRole, MessageType } from "@/app/generated/prisma/enums";
import { CHAI_CSS, CHAI_CSS_PATH } from "@/lib/chai-starter";

export const codeAgentFunction = inngest.createFunction(
    {
        id: "code-agent",
        triggers: { event: "code-agent/run" },
        // Runs once every retry is used up.
        onFailure: async ({ event, step }) => {
            await step.run("save-failure", () => saveGenerationError(event.data.event.data.projectId));
        },
    },
    async ({ event, step }) => {
        // What the site looks like now, so a follow-up changes it instead of starting over.
        const context = await step.run("load-context", async () => {
            const projectId = event.data.projectId;
            const latest = await prisma.fragment.findFirst({
                where: { message: { projectId } },
                orderBy: { createdAt: "desc" },
                select: { files: true },
            });
            const requests = await prisma.message.findMany({
                where: { projectId, role: MessageRole.USER },
                orderBy: { createdAt: "desc" },
                take: 4,
                select: { content: true },
            });

            // The request being handled is already saved; do not send it twice.
            const earlier = requests.map((r) => r.content);
            const current = earlier.indexOf(event.data.value);
            if (current !== -1) earlier.splice(current, 1);

            return {
                files: (latest?.files ?? {}) as Record<string, string>,
                earlierRequests: earlier.slice(0, 3).reverse(),
            };
        });

        const startingFiles: Record<string, string> = { [CHAI_CSS_PATH]: CHAI_CSS, ...context.files };

        const sandboxId = await step.run("get-sandbox-id", async () => {
            const sandbox = await createSiteSandbox(startingFiles);
            return sandbox.sandboxId;
        });

        const state = createState<CodeAgentState>({
            sandboxId,
            summary: "",
            files: { ...startingFiles },
        });

        const openaiModel = openai({
            model: "gpt-4o-mini",
            apiKey: process.env.OPENAI_API_KEY!,
        });

        const codeAgent = createAgent({
            name: "code-agent",
            description: "An expert front-end coding agent that builds HTML/CSS/JS apps",
            system: PROMPT,
            model: openai({
                model: "gpt-4o-mini",
                apiKey: process.env.OPENAI_API_KEY!,
            }),
            tools: [
                // 1. Terminal
                createTool({
                    name: "terminal",
                    description: "Use the terminal to run commands",
                    parameters: z.object({
                        command: z.string(),
                    }),
                    handler: async ({ command }, { step }) => {
                        return await step?.run("terminal", async () => {
                            const buffers = { stdout: "", stderr: "" };

                            try {
                                const sandbox =
                                    await Sandbox.connect(sandboxId);

                                const result = await sandbox.commands.run(
                                    command,
                                    {
                                        onStdout: (data) => {
                                            buffers.stdout += data;
                                        },

                                        onStderr: (data) => {
                                            buffers.stderr += data;
                                        },
                                    },
                                );

                                return result.stdout;
                            } catch (error) {
                                console.log(
                                    `Command failed: ${error} \n stdout: ${buffers.stdout}\n stderr: ${buffers.stderr}`,
                                );

                                return `Command failed: ${error} \n stdout: ${buffers.stdout}\n stderr: ${buffers.stderr}`;
                            }
                        });
                    },
                }),

                // 2. createOrUpdateFiles
                createTool({
                    name: "createOrUpdateFiles",
                    description: "Create or update multiple files in the sandbox",
                    parameters: z.object({
                        files: z.array(
                            z.object({
                                path: z.string(),
                                content: z.string(),
                            }),
                        ),
                    }),

                    handler: async ({ files }, { step, network }) => {
                        const newFiles = await step?.run(
                            "createOrUpdateFiles",
                            async () => {
                                try {
                                    const updatedFiles =
                                        network?.state?.data.files || {};

                                    const sandbox =
                                        await Sandbox.connect(sandboxId);

                                    for (const file of files) {
                                        const cleanPath = file.path
                                            .replace(/^\/home\/user\//, "")
                                            .replace(/^\//, "")
                                            .replace(/^\.\//, "");
                                        const absolutePath = `/home/user/${cleanPath}`;

                                        await sandbox.files.write(
                                            absolutePath,
                                            file.content,
                                        );
                                        updatedFiles[cleanPath] = file.content;
                                    }

                                    return updatedFiles;
                                } catch (error) {
                                    return "Error: " + error;
                                }
                            },
                        );

                        if (typeof newFiles === "object" && newFiles !== null) {
                            if (network?.state?.data) {
                                network.state.data.files = newFiles;
                            }
                            return `Successfully updated ${files.length} file(s): ${files.map((f) => f.path).join(", ")}`;
                        }
                        return String(newFiles);
                    },
                }),

                // 2b. createOrUpdateFile (single file helper)
                createTool({
                    name: "createOrUpdateFile",
                    description: "Create or update a single file in the sandbox",
                    parameters: z.object({
                        path: z.string(),
                        content: z.string(),
                    }),
                    handler: async ({ path, content }, { step, network }) => {
                        const newFiles = await step?.run(
                            "createOrUpdateFile",
                            async () => {
                                try {
                                    const updatedFiles =
                                        network?.state?.data.files || {};

                                    const sandbox =
                                        await Sandbox.connect(sandboxId);

                                    const cleanPath = path
                                        .replace(/^\/home\/user\//, "")
                                        .replace(/^\//, "")
                                        .replace(/^\.\//, "");
                                    const absolutePath = `/home/user/${cleanPath}`;

                                    await sandbox.files.write(absolutePath, content);
                                    updatedFiles[cleanPath] = content;

                                    return updatedFiles;
                                } catch (error) {
                                    return "Error: " + error;
                                }
                            },
                        );

                        if (typeof newFiles === "object" && newFiles !== null) {
                            if (network?.state?.data) {
                                network.state.data.files = newFiles;
                            }
                            return `Successfully updated file: ${path}`;
                        }
                        return String(newFiles);
                    },
                }),

                // 3. readFiles
                createTool({
                    name: "readFiles",
                    description: "Read files in the sandbox",

                    parameters: z.object({
                        files: z.array(z.string()),
                    }),
                    handler: async ({ files }, { step }) => {
                        return await step?.run("readFiles", async () => {
                            try {
                                const sandbox = await Sandbox.connect(sandboxId);

                                const contents: { path: string; content: string }[] = [];
                                for (const file of files) {
                                    const cleanPath = file
                                        .replace(/^\/home\/user\//, "")
                                        .replace(/^\//, "")
                                        .replace(/^\.\//, "");
                                    const absolutePath = `/home/user/${cleanPath}`;

                                    const content =
                                        await sandbox.files.read(absolutePath);
                                    contents.push({ path: cleanPath, content });
                                }
                                return JSON.stringify(contents);
                            } catch (error) {
                                return "Error: " + error;
                            }
                        });
                    },
                }),
            ],

            lifecycle: {
                onResponse: async ({ result, network }) => {
                    console.log(result);
                    captureTaskSummary(result, network);
                    return result;
                },
            },
        });

        const network = createNetwork({
            name: "code-agent-network",
            agents: [codeAgent],
            maxIter: 15,
            router: async ({ network }) => {
                const summary = network.state.data.summary;

                if (summary) {
                    return;
                }

                return codeAgent;
            },
        });

        const input = buildAgentInput(event.data.value, context.earlierRequests, context.files);
        const result = await network.run(input, { state });
        console.log(result);
        const { summary, files } = result.state.data;

        // The run failed if it never finished or changed nothing.
        const isError =
            !summary || !Object.entries(files).some(([path, content]) => startingFiles[path] !== content);

        let fragmentTitle = "Untitled";
        let responseText = "Here you go";

        if (!isError) {
            const makeTextAgent = (name: string, system: string) =>
                createAgent({ name, system, model: openaiModel });

            const [{ output: titleOutput }, { output: replyOutput }] = await Promise.all([
                makeTextAgent("fragment-title-generator", FRAGMENT_TITLE_PROMPT).run(summary, { step }),
                makeTextAgent("response-generator", RESPONSE_PROMPT).run(summary, { step }),
            ]);

            fragmentTitle = agentOutputText(titleOutput, fragmentTitle);
            responseText = agentOutputText(replyOutput, responseText);
        }

        const sandboxUrl = await step.run("get-sandbox-url", async () => {
            const sandbox = await connectSandbox(sandboxId);
            return `https://${sandbox.getHost(3000)}`;
        });

        await step.run("save-result", async () => {
            if (isError) {
                return saveGenerationError(event.data.projectId);
            }

            return prisma.message.create({
                data: {
                    projectId: event.data.projectId,
                    content: responseText,
                    role: MessageRole.ASSISTANT,
                    type: MessageType.RESULT,
                    fragments: {
                        create: {
                            sandboxUrl,
                            title: fragmentTitle,
                            files,
                        },
                    },
                },
            });
        });

        return {
            url: sandboxUrl,
            title: fragmentTitle,
            files,
            summary,
        };
    },
);

import { MessageRole, MessageType } from "@/app/generated/prisma/enums";
import { prisma } from "@/lib/prisma";

/** Records a failed generation as a reply, so the chat never waits for one that will not come. */
export async function saveGenerationError(projectId: string) {
    const project = await prisma.project.findUnique({ where: { id: projectId }, select: { id: true } });
    if (!project) return; // deleted while it was being built

    await prisma.message.create({
        data: {
            projectId,
            content: "Something went wrong. Please try again",
            role: MessageRole.ASSISTANT,
            type: MessageType.ERROR,
        },
    });
}

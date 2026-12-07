"use server";
import { MessageRole, MessageType } from "@/app/generated/prisma/enums";
import { getCurrentUser } from "@/features/auth/action";
import { inngest } from "@/features/inngest/client";
import { saveGenerationError } from "@/features/inngest/errors";
import { prisma } from "@/lib/prisma";


export const createMessage = async (value: string, projectId: string) => {
    const user = await getCurrentUser();

    if (!user) {
        throw new Error("Unauthorized");
    }

    const project = await prisma.project.findUnique({
        where: {
            id: projectId,
            userId: user.id,
        },
    });

    if (!project) {
        throw new Error("Project not found");
    }

    const newMessage = await prisma.message.create({
        data: {
            projectId,
            content: value,
            role: MessageRole.USER,
            type: MessageType.RESULT,
        },
    });

    try {
        await inngest.send({
            name: "code-agent/run",
            data: {
                value,
                projectId,
            },
        });
    } catch (error) {
        console.error("Could not queue the generation", error);
        await saveGenerationError(projectId);
    }

    return newMessage;
};

export const getMessages = async (projectId: string) => {
    const user = await getCurrentUser();

    if (!user) {
        throw new Error("Unauthorized");
    }

    const project = await prisma.project.findUnique({
        where: {
            id: projectId,
            userId: user.id,
        },
    });

    if (!project) {
        throw new Error("Project not found or unauthorized");
    }

    return prisma.message.findMany({
        where: {
            projectId,
        },
        orderBy: {
            createdAt: "asc",
        },
        include: {
            fragments: true,
        },
    });
};

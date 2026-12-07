"use server";
import { MessageRole, MessageType } from "@/app/generated/prisma/enums";
import { getCurrentUser } from "@/features/auth/action";
import { inngest } from "@/features/inngest/client";
import { saveGenerationError } from "@/features/inngest/errors";
import { prisma } from "@/lib/prisma";
import { generateSlug } from "random-word-slugs";


export async function createProject(value: string){
    const user = await getCurrentUser()
    if(!user){
        return {
            error: "User not found"
        }
    }

    const project = await prisma.project.create({
        data: {
            name: generateSlug(2, { format: "kebab" }),
            userId: user.id,
            messages:{
                create: {
                    content: value,
                    role: MessageRole.USER,
                    type: MessageType.RESULT
                }
            }
        }
    })

    try {
        await inngest.send({
            name: "code-agent/run",
            data:{
                value,
                projectId: project.id
            }
        })
    } catch (error) {
        console.error("Could not queue the generation", error)
        await saveGenerationError(project.id)
    }

    return project
}


export async function getProjects(){
    const user = await getCurrentUser()
    if(!user){
        return {
            error: "User not found"
        }
    }

    const projects = await prisma.project.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" }
    })

    return projects
}


export async function getProjectById(id: string){
    const user = await getCurrentUser()
    if(!user){
        return {
            error: "User not found"
        }
    }

    const project = await prisma.project.findFirst({
        where: { id, userId: user.id },
        include: { messages: { orderBy: { createdAt: "asc" }, include: { fragments: true } } }
    })

    if(!project){
        return {
            error: "Project not found"
        }
    }

    return project
}

export async function deleteProject(id: string) {
    const user = await getCurrentUser();
    if (!user) {
        return {
            error: "User not found"
        };
    }

    const existing = await prisma.project.findFirst({
        where: { id, userId: user.id }
    });

    if (!existing) {
        return {
            error: "Project not found or unauthorized"
        };
    }

    await prisma.project.delete({
        where: { id }
    });

    return { success: true, id };
}


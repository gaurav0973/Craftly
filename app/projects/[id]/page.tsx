import { auth } from "@clerk/nextjs/server";
import type { ComponentProps } from "react";
import { redirect } from "next/navigation";
import { getProjectById } from "@/features/projects/action";
import ProjectDetailClient from "./project-detail-client";

interface ProjectPageProps {
    params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: ProjectPageProps) {
    const { id } = await params;
    const project = await getProjectById(id);
    return { title: project && "name" in project ? project.name : "Project" };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
    // Protect: redirect unauthenticated users
    const { userId } = await auth();
    if (!userId) {
        redirect("/sign-in");
    }

    const { id } = await params;
    const project = await getProjectById(id);

    if (!project || "error" in project) {
        redirect("/projects");
    }

    // Prisma types the stored files as any JSON; they are always a path to text map.
    return <ProjectDetailClient project={project as unknown as ComponentProps<typeof ProjectDetailClient>["project"]} />;
}

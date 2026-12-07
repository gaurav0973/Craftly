"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Highlight } from "@/components/ui/highlight";
import { IconButton } from "@/components/ui/icon-button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PRESET_IDEAS } from "@/features/projects/presets";
import { useCreateProject, useDeleteProject, useGetProjects } from "@/features/projects/hooks/project";

function formatDate(date: string | Date) {
    return new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(new Date(date));
}

export default function ProjectsPage() {
    const router = useRouter();
    const [prompt, setPrompt] = useState("");
    const [projectToDelete, setProjectToDelete] = useState<{ id: string; name: string } | null>(null);
    const {
        data: projects,
        isLoading: projectsLoading,
        isError: projectsFailed,
        refetch: refetchProjects,
    } = useGetProjects();
    const createProject = useCreateProject();
    const promptRef = useRef<HTMLTextAreaElement>(null);
    const websitesTitleRef = useRef<HTMLHeadingElement>(null);
    const deleteProject = useDeleteProject();

    const projectList = Array.isArray(projects) ? projects : [];

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!prompt.trim() || createProject.isPending) return;

        try {
            const result = await createProject.mutateAsync(prompt.trim());
            if (result && "id" in result) {
                setPrompt("");
                router.push(`/projects/${result.id}`);
            }
        } catch (error) {
            // The prompt stays in the box and the message below explains.
            console.error("Failed to create project:", error);
        }
    };

    const handleDelete = async () => {
        if (!projectToDelete || deleteProject.isPending) return;
        try {
            await deleteProject.mutateAsync(projectToDelete.id);
            setProjectToDelete(null);
            // The row that opened the dialog is gone, so give focus a new home.
            setTimeout(() => websitesTitleRef.current?.focus(), 0);
        } catch (error) {
            console.error("Failed to delete project:", error);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            handleSubmit(e as unknown as React.FormEvent);
        }
    };

    // Fill the prompt and move there, ready to edit or send.
    const choosePreset = (text: string) => {
        setPrompt(text);
        promptRef.current?.focus();
    };

    const closeDeleteDialog = () => {
        setProjectToDelete(null);
        deleteProject.reset();
    };

    return (
        <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col p-6 sm:p-12">
            <ConfirmDialog
                open={projectToDelete !== null}
                title={`Delete "${projectToDelete?.name}"?`}
                confirmLabel="Delete project"
                busyLabel="Deleting"
                cancelLabel="Keep it"
                busy={deleteProject.isPending}
                error={deleteProject.error?.message}
                onConfirm={handleDelete}
                onCancel={closeDeleteDialog}
            >
                This permanently deletes the project, its generated files and its conversation history.
            </ConfirmDialog>

            <div className="space-y-3 text-center">
                <h1 className="text-2xl font-medium sm:text-3xl">What do you want to build?</h1>
                <p className="mx-auto max-w-2xl text-base text-neutral-700 sm:text-lg dark:text-neutral-400">
                    Describe your idea and get <Highlight>a working website</Highlight> in plain HTML, CSS and JavaScript.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="mx-auto mt-8 w-full max-w-3xl">
                <div className="card-chai p-3 focus-within:border-card-edge-hover has-[textarea:focus-visible]:ring-[3px] has-[textarea:focus-visible]:ring-ring/50">
                    <textarea
                        id="project-prompt"
                        ref={promptRef}
                        aria-label="Describe your website"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="For example: a portfolio with a project gallery and a contact form"
                        rows={4}
                        className="max-h-72 w-full resize-none bg-transparent p-1 text-base leading-relaxed outline-none placeholder:text-muted-foreground"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                        <p className="text-xs text-muted-foreground">
                            Ctrl or ⌘ + Enter to send, {prompt.length} characters
                        </p>
                        <Button
                            id="create-project-btn"
                            type="submit"
                            variant="solid"
                            disabled={!prompt.trim() || createProject.isPending}
                        >
                            {createProject.isPending ? "Generating" : "Build website"}
                        </Button>
                    </div>
                </div>

                {createProject.error && (
                    <p role="alert" className="mt-3 text-sm text-destructive">{createProject.error.message}</p>
                )}

                <div role="group" aria-label="Example prompts" className="mt-4 flex flex-wrap justify-center gap-2">
                    {PRESET_IDEAS.map((preset) => (
                        <Button key={preset.label} type="button" variant="muted" size="sm" onClick={() => choosePreset(preset.prompt)}>
                            {preset.label}
                        </Button>
                    ))}
                </div>
            </form>

            <section aria-labelledby="websites-title" className="mt-16">
                <div className="mb-4 flex items-baseline justify-between gap-4">
                    <h2 ref={websitesTitleRef} id="websites-title" tabIndex={-1} className="rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 text-2xl font-medium sm:text-[30px]">My websites</h2>
                    {!projectsLoading && !projectsFailed && (
                        <p className="text-sm text-muted-foreground">
                            {projectList.length} project{projectList.length === 1 ? "" : "s"}
                        </p>
                    )}
                </div>

                {projectsLoading ? (
                    <div role="status" aria-label="Loading projects" className="space-y-3">
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                    </div>
                ) : projectsFailed && projectList.length === 0 ? (
                    <div role="alert" className="card-chai p-10 text-center">
                        <h3 className="font-montserrat font-semibold">Your websites could not be loaded</h3>
                        <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                            Check your connection and try again.
                        </p>
                        <Button type="button" className="mt-4" size="sm" onClick={() => refetchProjects()}>
                            Try again
                        </Button>
                    </div>
                ) : projectList.length === 0 ? (
                    <div className="card-chai p-10 text-center">
                        <h3 className="font-montserrat font-semibold">No websites yet</h3>
                        <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                            Describe an idea above to build your first one.
                        </p>
                        <Button type="button" className="mt-4" size="sm" onClick={() => choosePreset(PRESET_IDEAS[0].prompt)}>
                            Try the 2D arcade game
                        </Button>
                    </div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Project</TableHead>
                                <TableHead className="hidden sm:table-cell">Created</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {projectList.map((project) => (
                                <TableRow key={project.id}>
                                    <TableCell className="w-full max-w-0 truncate font-semibold">
                                        {project.name}
                                    </TableCell>
                                    <TableCell className="hidden whitespace-nowrap text-muted-foreground sm:table-cell">
                                        {formatDate(project.createdAt)}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center justify-end gap-2">
                                            <Link
                                                href={`/projects/${project.id}`}
                                                id={`open-project-${project.id}`}
                                                aria-label={`Open ${project.name}`}
                                                className={buttonVariants({ size: "sm" })}
                                            >
                                                Open
                                            </Link>
                                            <IconButton
                                                id={`delete-project-${project.id}`}
                                                variant="ghost"
                                                aria-label={`Delete ${project.name}`}
                                                onClick={() => setProjectToDelete({ id: project.id, name: project.name })}
                                                className="hover:text-destructive"
                                            >
                                                <Trash2 aria-hidden="true" />
                                            </IconButton>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </section>
        </div>
    );
}

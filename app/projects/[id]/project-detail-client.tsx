"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useGetMessages, useCreateMessage } from "@/features/message/hooks/message";
import { useDeleteProject } from "@/features/projects/hooks/project";
import { isAwaitingReply } from "@/features/message/status";
import { usePreview } from "@/features/preview/use-preview";
import { MarkdownMessage } from "@/components/chat/markdown-message";
import { CodeEditorView } from "@/components/editor/code-editor-view";
import { ArrowLeft, Check, ExternalLink, RotateCcw, Send, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { IconButton, iconButtonVariants } from "@/components/ui/icon-button";
import { Select } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Fragment {
    id: string;
    sandboxUrl: string;
    title: string;
    files: Record<string, string>;
}

interface Message {
    id: string;
    content: string;
    role: "USER" | "ASSISTANT";
    type: "RESULT" | "ERROR";
    fragments?: Fragment | null;
    createdAt: Date | string;
}

interface Project {
    id: string;
    name: string;
    createdAt: Date | string;
    messages: Message[];
}

interface ProjectDetailClientProps {
    project: Project;
}

export default function ProjectDetailClient({ project }: ProjectDetailClientProps) {
    const router = useRouter();
    const [newMessage, setNewMessage] = useState("");
    const [activeTab, setActiveTab] = useState<"preview" | "code">("preview");
    const [iframeKey, setIframeKey] = useState(0);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const messagesRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const {
        data: messages,
        isLoading: messagesLoading,
        isError: messagesFailed,
        dataUpdatedAt,
    } = useGetMessages(project.id);
    const createMessage = useCreateMessage(project.id);
    const deleteProject = useDeleteProject();

    // Auto-scroll the chat list only, never the page
    useEffect(() => {
        const list = messagesRef.current;
        list?.scrollTo({ top: list.scrollHeight });
    }, [messages]);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || createMessage.isPending) return;
        const content = newMessage.trim();
        setNewMessage("");
        // The Send button is about to be disabled, which would drop keyboard focus.
        textareaRef.current?.focus();
        try {
            await createMessage.mutateAsync(content);
        } catch (error) {
            console.error("Failed to send message:", error);
            // Give the text back, unless something new has been typed since.
            setNewMessage((current) => current || content);
        }
    };

    const handleDelete = async () => {
        if (deleteProject.isPending) return;
        try {
            await deleteProject.mutateAsync(project.id);
            router.push("/projects");
        } catch (error) {
            console.error("Failed to delete project:", error);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            handleSend(e as unknown as React.FormEvent);
        }
    };

    // Find the latest assistant message with a fragment (sandbox preview)
    const allMessages = (messages ?? project.messages) as Message[];
    const latestFragment = [...allMessages]
        .reverse()
        .find((m) => m.role === "ASSISTANT" && m.fragments?.sandboxUrl)?.fragments;

    // Every HTML page in the website, home first, for the page picker
    const htmlPages: { label: string; path: string }[] = [];
    const filePaths = Object.keys(latestFragment?.files ?? {}).sort();
    if (filePaths.includes("index.html")) {
        htmlPages.push({ label: "Home (/)", path: "/" });
    }
    for (const key of filePaths) {
        if (key === "index.html") continue;
        if (key.endsWith("/index.html")) {
            const route = "/" + key.replace(/\/index\.html$/, "");
            const pageName = route.split("/").pop() || route;
            const capitalized = pageName.charAt(0).toUpperCase() + pageName.slice(1);
            htmlPages.push({ label: `${capitalized} (${route})`, path: `${route}/` });
        } else if (key.endsWith(".html")) {
            htmlPages.push({ label: `${key} (/${key})`, path: `/${key}` });
        }
    }

    // The chosen page, or the first one if this version of the site lacks it
    const [chosenPagePath, setSelectedPagePath] = useState("/");
    const selectedPagePath =
        htmlPages.length === 0 || htmlPages.some((p) => p.path === chosenPagePath)
            ? chosenPagePath
            : htmlPages[0].path;

    const preview = usePreview(project.id, latestFragment?.id);
    const previewBase = preview.data ?? "";
    const currentPreviewUrl =
        previewBase && selectedPagePath !== "/"
            ? `${previewBase.replace(/\/$/, "")}${selectedPagePath}`
            : previewBase;

    const reloadPreview = async () => {
        await preview.refetch(); // revives the sandbox if it has expired
        setIframeKey((prev) => prev + 1);
    };

    const isProcessing = createMessage.isPending || isAwaitingReply(allMessages, dataUpdatedAt);

    const fileCount = latestFragment?.files ? Object.keys(latestFragment.files).length : 0;

    return (
        <div className="flex flex-1 flex-col gap-4 px-4 pb-4 md:h-[calc(100dvh-4.75rem)] md:flex-none md:flex-row">
            <ConfirmDialog
                open={showDeleteModal}
                title={`Delete "${project.name}"?`}
                confirmLabel="Delete project"
                busyLabel="Deleting"
                cancelLabel="Keep it"
                busy={deleteProject.isPending}
                error={deleteProject.error?.message}
                onConfirm={handleDelete}
                onCancel={() => {
                    setShowDeleteModal(false);
                    deleteProject.reset();
                }}
            >
                This permanently deletes the project, its generated files and its conversation history.
            </ConfirmDialog>

            {/* Chat */}
            <section aria-label="Conversation" className="card-chai flex h-[70dvh] min-h-0 flex-col overflow-hidden md:h-auto md:w-[380px] md:shrink-0 lg:w-[440px]">
                <div className="flex items-center gap-2 border-b border-border p-2">
                    <Link href="/projects" aria-label="Back to my websites" className={iconButtonVariants({ variant: "ghost" })}>
                        <ArrowLeft aria-hidden="true" />
                    </Link>
                    <div className="min-w-0 flex-1">
                        <h1 className="truncate font-montserrat text-sm font-semibold">{project.name}</h1>
                        <p role="status" className="text-xs text-muted-foreground">
                            <span className={isProcessing ? "text-yellow-700 dark:text-yellow-400" : "text-green-700 dark:text-green-400"}>
                                {isProcessing ? "Generating" : "Ready"}
                            </span>
                            {", "}
                            {allMessages.length} message{allMessages.length !== 1 ? "s" : ""}
                        </p>
                    </div>
                    <IconButton
                        variant="ghost"
                        aria-label="Delete this project"
                        onClick={() => setShowDeleteModal(true)}
                        className="hover:text-destructive"
                    >
                        <Trash2 aria-hidden="true" />
                    </IconButton>
                </div>

                <div
                    ref={messagesRef}
                    role="log"
                    aria-label="Messages"
                    tabIndex={0}
                    className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3 outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset"
                >
                    {messagesLoading && allMessages.length === 0 && (
                        <div className="flex justify-center p-4">
                            <Spinner label="Loading conversation" />
                        </div>
                    )}

                    {allMessages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`flex flex-col gap-1.5 ${msg.role === "USER" ? "items-end" : "items-start"}`}
                        >
                            <span className="px-1 text-xs text-muted-foreground">
                                {msg.role === "USER" ? "You" : "Craftly"}
                            </span>

                            <div
                                className={`max-w-[95%] min-w-0 rounded-xl border px-3 py-2 ${
                                    msg.role === "USER"
                                        ? "border-border bg-muted"
                                        : msg.type === "ERROR"
                                        ? "w-full border-red-600/30 text-red-700 dark:border-red-400/30 dark:text-red-300"
                                        : "w-full border-card-edge"
                                }`}
                            >
                                <MarkdownMessage content={msg.content} isUser={msg.role === "USER"} />
                            </div>

                            {msg.fragments?.title && (
                                <Chip tone="success">
                                    <Check className="size-3" aria-hidden="true" />
                                    {msg.fragments.title}
                                </Chip>
                            )}
                        </div>
                    ))}

                    {isProcessing && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Spinner label="Generating" />
                            <span aria-hidden="true">Writing HTML, CSS and JavaScript</span>
                        </div>
                    )}
                </div>

                <form onSubmit={handleSend} className="border-t border-border p-3">
                    {(createMessage.isError || messagesFailed) && (
                        <p role="alert" className="mb-2 text-sm text-destructive">
                            {createMessage.isError
                                ? "Your message could not be sent. Try again."
                                : "The conversation could not be refreshed. Check your connection."}
                        </p>
                    )}
                    <textarea
                        id="chat-message-input"
                        ref={textareaRef}
                        aria-label="Follow-up instructions"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Ask for a change, for example: add a dark mode toggle"
                        rows={2}
                        className="w-full resize-none rounded-md border border-input bg-transparent p-2 text-sm leading-relaxed outline-none placeholder:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring/30"
                    />
                    <div className="mt-2 flex items-center justify-between gap-3">
                        <span className="text-xs text-muted-foreground">Ctrl or ⌘ + Enter to send</span>
                        <Button
                            id="send-message-btn"
                            type="submit"
                            size="sm"
                            disabled={!newMessage.trim() || createMessage.isPending}
                        >
                            <Send aria-hidden="true" />
                            Send
                        </Button>
                    </div>
                </form>
            </section>

            {/* Preview and source */}
            <section aria-label="Website preview" className="card-chai flex h-[80dvh] min-h-0 min-w-0 flex-col overflow-hidden md:h-auto md:flex-1">
                <Tabs
                    value={activeTab}
                    onValueChange={(value) => setActiveTab(value as "preview" | "code")}
                    className="min-h-0 flex-1 gap-0"
                >
                    <div className="flex flex-wrap items-center gap-2 border-b border-border p-2">
                        <TabsList variant="segmented" aria-label="View">
                            <TabsTrigger id="tab-preview" value="preview">Preview</TabsTrigger>
                            <TabsTrigger id="tab-code" value="code">
                                Code
                                {fileCount > 0 && <span className="font-mono text-xs opacity-70">{fileCount}</span>}
                            </TabsTrigger>
                        </TabsList>

                        {htmlPages.length > 1 && (
                            <Select
                                id="page-route-selector"
                                aria-label="Page"
                                value={selectedPagePath}
                                onChange={(e) => setSelectedPagePath(e.target.value)}
                            >
                                {htmlPages.map((page) => (
                                    <option key={page.path} value={page.path}>
                                        {page.label}
                                    </option>
                                ))}
                            </Select>
                        )}

                        {latestFragment && (
                            <div className="flex min-w-[200px] flex-1 items-center gap-2">
                                <span className="h-9 min-w-0 flex-1 truncate rounded-md border border-input px-3 font-mono text-xs leading-9 text-muted-foreground">
                                    {currentPreviewUrl || "Preview not running"}
                                </span>
                                <IconButton aria-label="Reload preview" title="Reload preview" onClick={reloadPreview}>
                                    <RotateCcw aria-hidden="true" />
                                </IconButton>
                                {currentPreviewUrl && (
                                    <a
                                        id="open-sandbox-external"
                                        href={currentPreviewUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label="Open website in a new tab"
                                        title="Open website in a new tab"
                                        className={iconButtonVariants()}
                                    >
                                        <ExternalLink aria-hidden="true" />
                                    </a>
                                )}
                            </div>
                        )}
                    </div>

                    {latestFragment ? (
                        <>
                            <TabsContent value="preview" className="min-h-0 flex-1">
                                {currentPreviewUrl && !(preview.isError && preview.isFetching) ? (
                                    <iframe
                                        key={`${iframeKey}-${currentPreviewUrl}`}
                                        id="sandbox-preview"
                                        src={currentPreviewUrl}
                                        className="h-full w-full border-none bg-white"
                                        title={latestFragment.title}
                                        sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
                                    />
                                ) : (
                                    <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
                                        {preview.isFetching ? (
                                            <>
                                                <Spinner label="Starting preview" />
                                                <p aria-hidden="true" className="text-sm text-muted-foreground">
                                                    Starting the preview. This can take up to a minute.
                                                </p>
                                            </>
                                        ) : (
                                            <>
                                                <p role="alert" className="text-sm text-muted-foreground">
                                                    The preview could not be started. Your files are safe in the Code tab.
                                                </p>
                                                <Button type="button" size="sm" onClick={reloadPreview}>
                                                    Try again
                                                </Button>
                                            </>
                                        )}
                                    </div>
                                )}
                            </TabsContent>
                            <TabsContent value="code" className="min-h-0 flex-1">
                                <CodeEditorView files={latestFragment.files || {}} />
                            </TabsContent>
                        </>
                    ) : (
                        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
                            {isProcessing && <Spinner label="Generating" />}
                            <h2 className="font-montserrat font-semibold">
                                {isProcessing ? "Building your website" : "No preview yet"}
                            </h2>
                            <p className="max-w-sm text-sm text-muted-foreground">
                                The live preview and source files appear here once the website is built.
                            </p>
                        </div>
                    )}
                </Tabs>
            </section>
        </div>
    );
}

"use client";

import React, { useState, useMemo, useRef } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Check, ChevronRight, Copy, Download, X } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { SearchInput } from "@/components/ui/search-input";

interface CodeEditorViewProps {
    files: Record<string, string>;
}

// Map file extensions to highlighter language and display label
function getFileMeta(fileName: string) {
    const ext = fileName.split(".").pop()?.toLowerCase() || "";
    switch (ext) {
        case "html":
        case "htm":
            return { language: "html", label: "HTML" };
        case "css":
            return { language: "css", label: "CSS" };
        case "js":
        case "mjs":
            return { language: "javascript", label: "JavaScript" };
        case "json":
            return { language: "json", label: "JSON" };
        case "md":
            return { language: "markdown", label: "Markdown" };
        default:
            return { language: "text", label: ext.toUpperCase() || "File" };
    }
}

export function CodeEditorView({ files }: CodeEditorViewProps) {
    const filePaths = useMemo(() => Object.keys(files || {}).sort(), [files]);
    // Start on the home page rather than whatever sorts first.
    const defaultPath = filePaths.includes("index.html") ? "index.html" : (filePaths[0] ?? "");
    const [chosenPath, setSelectedPath] = useState<string>(defaultPath);
    const [chosenTabs, setOpenTabs] = useState<string[]>(() =>
        [defaultPath, ...filePaths.filter((p) => p !== defaultPath)].slice(0, 4).sort(),
    );
    // A new version of the site may not have every file that was open.
    const selectedPath = chosenPath in files ? chosenPath : defaultPath;
    const openTabs = chosenTabs.filter((p) => p in files);
    const [searchQuery, setSearchQuery] = useState("");
    const [copied, setCopied] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);

    const filteredFiles = useMemo(() => {
        if (!searchQuery.trim()) return filePaths;
        return filePaths.filter((path) =>
            path.toLowerCase().includes(searchQuery.toLowerCase()),
        );
    }, [filePaths, searchQuery]);

    const activeContent = files[selectedPath] || "";
    const activeMeta = getFileMeta(selectedPath);

    const handleSelectFile = (path: string) => {
        setSelectedPath(path);
        if (!openTabs.includes(path)) {
            setOpenTabs([...openTabs, path]);
        }
    };

    const handleCloseTab = (e: React.MouseEvent, path: string) => {
        e.stopPropagation();
        const nextTabs = openTabs.filter((t) => t !== path);
        setOpenTabs(nextTabs);
        if (selectedPath === path) {
            if (nextTabs.length > 0) {
                setSelectedPath(nextTabs[nextTabs.length - 1]);
            } else {
                setSelectedPath(defaultPath);
            }
        }
        // The focused close button is gone: move to the file now showing.
        requestAnimationFrame(() => {
            rootRef.current?.querySelector<HTMLElement>('[aria-current="true"]')?.focus();
        });
    };

    const handleCopy = async () => {
        if (!activeContent) return;
        try {
            await navigator.clipboard.writeText(activeContent);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error("Failed to copy", err);
        }
    };

    const handleDownload = () => {
        if (!activeContent) return;
        const blob = new Blob([activeContent], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = selectedPath.split("/").pop() || "file.txt";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const lineCount = activeContent ? activeContent.split("\n").length : 0;
    const charCount = activeContent.length;

    if (filePaths.length === 0) {
        return (
            <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
                <h3 className="font-montserrat font-semibold">No source files yet</h3>
                <p className="max-w-sm text-sm text-muted-foreground">
                    Ask for a website to generate its HTML, CSS and JavaScript files.
                </p>
            </div>
        );
    }

    return (
        <div ref={rootRef} className="flex h-full flex-col overflow-hidden md:flex-row">
            {/* File list */}
            <div className="flex max-h-48 shrink-0 flex-col border-b border-border md:max-h-none md:w-52 md:border-r md:border-b-0">
                <div className="p-2">
                    <SearchInput
                        aria-label="Filter files"
                        placeholder="Filter files"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        wrapperClassName="sm:w-full"
                    />
                </div>

                <ul className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
                    {filteredFiles.map((path) => {
                        const isSelected = path === selectedPath;
                        return (
                            <li key={path}>
                                <button
                                    type="button"
                                    onClick={() => handleSelectFile(path)}
                                    aria-current={isSelected || undefined}
                                    title={path}
                                    className={`w-full cursor-pointer truncate rounded-md px-2 py-1.5 text-left font-mono text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring/50 ${
                                        isSelected ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                                    }`}
                                >
                                    {path}
                                </button>
                            </li>
                        );
                    })}
                    {filteredFiles.length === 0 && (
                        <li className="p-3 text-center text-xs text-muted-foreground">
                            No files match &quot;{searchQuery}&quot;
                        </li>
                    )}
                </ul>
            </div>

            {/* Editor */}
            <div className="flex min-h-0 min-w-0 flex-1 flex-col">
                <div className="flex items-center gap-2 border-b border-border px-2">
                    <div className="flex min-w-0 flex-1 overflow-x-auto">
                        {openTabs.map((path) => {
                            const isSelected = path === selectedPath;
                            return (
                                <div
                                    key={path}
                                    className={`flex shrink-0 items-center border-b font-mono text-xs ${
                                        isSelected ? "border-foreground text-foreground" : "border-transparent text-muted-foreground"
                                    }`}
                                >
                                    <button
                                        type="button"
                                        onClick={() => setSelectedPath(path)}
                                        aria-current={isSelected || undefined}
                                        title={path}
                                        className="cursor-pointer py-3 pl-3 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
                                    >
                                        {path}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={(e) => handleCloseTab(e, path)}
                                        aria-label={`Close ${path}`}
                                        className="mx-1 cursor-pointer rounded p-1 outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
                                    >
                                        <X className="size-3" aria-hidden="true" />
                                    </button>
                                </div>
                            );
                        })}
                    </div>

                    <IconButton variant="ghost" aria-label={copied ? "Copied" : "Copy file"} title="Copy file" onClick={handleCopy}>
                        {copied ? <Check className="text-green-600 dark:text-green-400" aria-hidden="true" /> : <Copy aria-hidden="true" />}
                    </IconButton>
                    <IconButton variant="ghost" aria-label="Download file" title="Download file" onClick={handleDownload}>
                        <Download aria-hidden="true" />
                    </IconButton>
                </div>

                <div className="flex flex-wrap items-center gap-1 px-3 py-1.5 font-mono text-xs text-muted-foreground">
                    {selectedPath.split("/").map((segment, i, arr) => (
                        <React.Fragment key={i}>
                            {i > 0 && <ChevronRight className="size-3" aria-hidden="true" />}
                            <span className={i === arr.length - 1 ? "text-foreground" : undefined}>{segment}</span>
                        </React.Fragment>
                    ))}
                </div>

                <div
                    role="region"
                    aria-label={`Source of ${selectedPath}`}
                    tabIndex={0}
                    className="min-h-0 flex-1 overflow-auto bg-neutral-950 outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset"
                >
                    <SyntaxHighlighter
                        language={activeMeta.language}
                        style={vscDarkPlus}
                        customStyle={{
                            margin: 0,
                            padding: "0.75rem",
                            background: "transparent",
                            fontSize: "0.8rem",
                            lineHeight: 1.6,
                            minHeight: "100%",
                        }}
                        codeTagProps={{ style: { fontFamily: "var(--font-mono)" } }}
                        showLineNumbers={true}
                        lineNumberStyle={{
                            minWidth: "2.5em",
                            paddingRight: "0.8em",
                            color: "#737373",
                            userSelect: "none",
                        }}
                    >
                        {activeContent}
                    </SyntaxHighlighter>
                </div>

                <div className="flex justify-between gap-3 border-t border-border px-3 py-1.5 text-xs text-muted-foreground">
                    <span>{lineCount} lines, {charCount} characters</span>
                    <span>{activeMeta.label}</span>
                </div>
            </div>
        </div>
    );
}

"use client";

import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Check, Copy } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";

interface MarkdownMessageProps {
    content: string;
    isUser?: boolean;
}

function CodeBlock({
    language,
    value,
}: {
    language: string;
    value: string;
}) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error("Failed to copy text", err);
        }
    };

    const displayLanguage = language || "code";

    return (
        <div className="my-2 overflow-hidden rounded-lg border border-border text-foreground">
            <div className="flex items-center justify-between py-1 pr-1 pl-3">
                <span className="font-mono text-xs text-muted-foreground">{displayLanguage}</span>
                <IconButton variant="ghost" aria-label={copied ? "Copied" : "Copy code"} title="Copy code" onClick={handleCopy}>
                    {copied ? <Check className="text-green-600 dark:text-green-400" aria-hidden="true" /> : <Copy aria-hidden="true" />}
                </IconButton>
            </div>
            <div className="overflow-x-auto bg-neutral-950">
                <SyntaxHighlighter
                    language={displayLanguage}
                    style={vscDarkPlus}
                    customStyle={{
                        margin: 0,
                        padding: "0.75rem",
                        background: "transparent",
                        fontSize: "0.8rem",
                        lineHeight: 1.6,
                    }}
                    codeTagProps={{ style: { fontFamily: "var(--font-mono)" } }}
                    showLineNumbers={value.trim().split("\n").length > 3}
                    lineNumberStyle={{
                        minWidth: "2.2em",
                        paddingRight: "0.8em",
                        color: "#737373",
                        userSelect: "none",
                    }}
                >
                    {value}
                </SyntaxHighlighter>
            </div>
        </div>
    );
}

export function MarkdownMessage({ content, isUser }: MarkdownMessageProps) {
    if (isUser) {
        return (
            <div className="text-sm leading-relaxed break-words whitespace-pre-wrap">
                {content}
            </div>
        );
    }

    return (
        <div className="text-sm leading-relaxed break-words">
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                    h1: ({ children }) => (
                        <h1 className="mt-3 mb-1 text-lg font-semibold">
                            {children}
                        </h1>
                    ),
                    h2: ({ children }) => (
                        <h2 className="mt-3 mb-1 text-base font-semibold">
                            {children}
                        </h2>
                    ),
                    h3: ({ children }) => (
                        <h3 className="mt-2 mb-0.5 text-sm font-semibold">
                            {children}
                        </h3>
                    ),
                    p: ({ children }) => (
                        <p className="my-1">{children}</p>
                    ),
                    ul: ({ children }) => (
                        <ul className="my-1 list-disc pl-5">
                            {children}
                        </ul>
                    ),
                    ol: ({ children }) => (
                        <ol className="my-1 list-decimal pl-5">
                            {children}
                        </ol>
                    ),
                    li: ({ children }) => (
                        <li className="my-0.5">{children}</li>
                    ),
                    blockquote: ({ children }) => (
                        <blockquote className="my-2 border-l-2 border-card-edge-hover pl-3 text-muted-foreground">
                            {children}
                        </blockquote>
                    ),
                    table: ({ children }) => (
                        <div className="my-2 overflow-x-auto rounded-lg border border-border">
                            <table className="w-full border-collapse text-left">{children}</table>
                        </div>
                    ),
                    thead: ({ children }) => <thead>{children}</thead>,
                    th: ({ children }) => <th className="border-b border-border px-3 py-1.5 font-semibold">{children}</th>,
                    td: ({ children }) => <td className="border-b border-border px-3 py-1.5">{children}</td>,
                    a: ({ href, children }) => (
                        <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline underline-offset-4 hover:text-brand"
                        >
                            {children}
                        </a>
                    ),
                    strong: ({ children }) => (
                        <strong className="font-semibold">{children}</strong>
                    ),
                    code: ({ className, children, ...props }) => {
                        const match = /language-(\w+)/.exec(className || "");
                        const isInline = !match && !String(children).includes("\n");

                        if (isInline) {
                            return (
                                <code
                                    className="rounded border border-border bg-muted px-1 py-0.5 font-mono text-xs"
                                    {...props}
                                >
                                    {children}
                                </code>
                            );
                        }

                        const codeString = String(children).replace(/\n$/, "");
                        const language = match ? match[1] : "";

                        return <CodeBlock language={language} value={codeString} />;
                    },
                }}
            >
                {content}
            </ReactMarkdown>
        </div>
    );
}

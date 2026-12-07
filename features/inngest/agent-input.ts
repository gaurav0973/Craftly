/**
 * Builds the one message the code agent receives: what was asked before, the
 * files the site has now, and the new request last.
 */
export function buildAgentInput(
    request: string,
    earlierRequests: string[],
    existingFiles: Record<string, string>,
) {
    const files = Object.entries(existingFiles);
    if (files.length === 0 && earlierRequests.length === 0) return request;

    const parts: string[] = [];

    if (earlierRequests.length > 0) {
        parts.push(`Earlier requests, oldest first (for context):\n${earlierRequests.map((r) => `- ${r}`).join("\n")}`);
    }

    if (files.length > 0) {
        parts.push(
            [
                "The website already exists. These are its current files, already in the sandbox:",
                ...files.map(([path, content]) => `<file path="${path}">\n${content}\n</file>`),
                "Change the existing website. Keep every page, feature and style the new request does not ask you to change.",
                "Write only the files you change, and give each one's complete new content.",
            ].join("\n\n"),
        );
    }

    parts.push(`New request:\n${request}`);
    return parts.join("\n\n");
}

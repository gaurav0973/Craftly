import { useQuery } from "@tanstack/react-query";

/** The live address of a project's latest website, revived when its sandbox has expired. */
export function usePreview(projectId: string, fragmentId: string | undefined) {
    return useQuery({
        queryKey: ["preview", projectId, fragmentId],
        queryFn: async () => {
            const response = await fetch(`/api/projects/${projectId}/preview`, { method: "POST" });
            if (!response.ok) throw new Error("The preview could not be started");
            const body = (await response.json()) as { url: string };
            return body.url;
        },
        enabled: Boolean(fragmentId),
        // Sandboxes last five minutes, so check again after four.
        staleTime: 4 * 60 * 1000,
        retry: false,
    });
}

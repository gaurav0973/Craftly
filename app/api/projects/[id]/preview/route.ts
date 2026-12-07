import { auth } from "@clerk/nextjs/server";
import { createSiteSandbox } from "@/features/inngest/sandbox";
import { prisma } from "@/lib/prisma";

// Starting a sandbox installs a file server, which can take a while.
export const maxDuration = 60;

async function isServing(url: string) {
    try {
        const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(5000) });
        return response.ok;
    } catch {
        return false;
    }
}

/**
 * Returns a working preview address for the project's latest website,
 * starting a new sandbox from the saved files if the old one has expired.
 * A route rather than a server action, so it does not hold up chat requests.
 */
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { userId } = await auth();
    if (!userId) {
        return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const fragment = await prisma.fragment.findFirst({
        where: { message: { projectId: id, project: { user: { clerkId: userId } } } },
        orderBy: { createdAt: "desc" },
    });
    if (!fragment) {
        return Response.json({ error: "No website to preview" }, { status: 404 });
    }

    if (await isServing(fragment.sandboxUrl)) {
        return Response.json({ url: fragment.sandboxUrl });
    }

    const { url } = await createSiteSandbox(fragment.files as Record<string, string>);
    await prisma.fragment.update({ where: { id: fragment.id }, data: { sandboxUrl: url } });
    return Response.json({ url });
}

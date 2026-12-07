import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// Sends signed-out visitors to sign-in and remembers the page they asked for.
// The pages and server actions still run their own auth checks.
export default clerkMiddleware(
    async (auth, req) => {
        // Page visits only. Form submissions are checked by the code they call.
        if (req.method !== "GET" && req.method !== "HEAD") return;

        const { pathname, search } = req.nextUrl;
        if (pathname !== "/projects" && !pathname.startsWith("/projects/")) return;

        const { userId } = await auth();
        if (userId) return;

        const signInUrl = new URL("/sign-in", req.url);
        signInUrl.searchParams.set("redirect_url", `${pathname}${search}`);
        return NextResponse.redirect(signInUrl);
    },
    { signInUrl: "/sign-in" },
);

export const config = {
    matcher: [
        // Skip Next.js internals and all static files, unless found in search params
        "/((?!_next|[^?]*\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
        // Always run for API routes
        "/(api|trpc)(.*)",
        // Always run for Clerk-specific frontend API routes
        "/__clerk/(.*)",
    ],
};

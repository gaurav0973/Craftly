"use client";

import { useEffect } from "react";
import { Backdrop } from "@/components/backdrop";
import { Button, buttonVariants } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <main id="main" tabIndex={-1} className="flex min-h-dvh flex-col items-center justify-center gap-3 p-6 text-center outline-none">
            <Backdrop />
            <h1 className="text-2xl font-medium sm:text-3xl">Something went wrong</h1>
            <p className="max-w-sm text-sm text-muted-foreground">
                This page could not be loaded. Your websites are not affected.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
                <Button type="button" variant="solid" onClick={reset}>
                    Try again
                </Button>
                {/* A full load, so a broken app state is not carried along. */}
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                <a href="/" className={buttonVariants({ variant: "outline" })}>
                    Go to the home page
                </a>
            </div>
        </main>
    );
}

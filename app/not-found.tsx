import Link from "next/link";
import { Backdrop } from "@/components/backdrop";
import { buttonVariants } from "@/components/ui/button";

export const metadata = { title: "Page not found" };

export default function NotFound() {
    return (
        <main id="main" tabIndex={-1} className="flex min-h-dvh flex-col items-center justify-center gap-3 p-6 text-center outline-none">
            <Backdrop />
            <h1 className="text-2xl font-medium sm:text-3xl">Page not found</h1>
            <p className="max-w-sm text-sm text-muted-foreground">The address may be wrong, or the page has moved.</p>
            <Link href="/" className={buttonVariants({ variant: "solid" })}>
                Go to the home page
            </Link>
        </main>
    );
}

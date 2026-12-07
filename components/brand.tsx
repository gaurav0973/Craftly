import Link from "next/link";
import { cn } from "@/lib/utils";

/** Craftly's wordmark. The orange cursor is the one place the brand colour fills. */
export function Brand({ className }: { className?: string }) {
    return (
        <Link
            href="/"
            aria-label="Craftly home"
            className={cn(
                "inline-flex items-center gap-1 rounded-md font-onest text-xl font-medium tracking-tight outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                className,
            )}
        >
            <span aria-hidden="true" className="text-brand">&gt;_</span>
            Craftly
        </Link>
    );
}

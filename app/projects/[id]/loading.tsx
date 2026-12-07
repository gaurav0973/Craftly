import { Spinner } from "@/components/ui/spinner";

export default function Loading() {
    return (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6">
            <Spinner label="Loading workspace" />
            <p aria-hidden="true" className="text-sm text-muted-foreground">Loading workspace</p>
        </div>
    );
}

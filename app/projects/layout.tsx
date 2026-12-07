import { UserButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { onBoardUserToDatabase } from "@/features/auth/action";
import { Backdrop } from "@/components/backdrop";
import { Brand } from "@/components/brand";
import { Navbar } from "@/components/navbar";

export const metadata = {
    title: { default: "My websites", template: "%s | Craftly" },
};

export default async function ProjectsLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    // Protect: redirect unauthenticated users to sign-in
    const { userId } = await auth();
    if (!userId) {
        redirect("/sign-in");
    }

    // Sync Clerk user to our database on first visit
    await onBoardUserToDatabase();

    return (
        <div className="flex min-h-dvh flex-col">
            <Backdrop />
            <Navbar
                layout="inline"
                logo={<Brand />}
                groups={[
                    { label: "My websites", href: "/projects" },
                    { label: "Home", href: "/" },
                ]}
                actions={<UserButton />}
            />
            <main id="main" tabIndex={-1} className="outline-none flex flex-1 flex-col">{children}</main>
        </div>
    );
}

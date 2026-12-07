import { Backdrop } from "@/components/backdrop";
import { Brand } from "@/components/brand";
import { ThemeSwitcher } from "@/components/theme-switcher";

export const metadata = { title: "Sign in" };

export default function AuthLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex min-h-dvh flex-col">
            <Backdrop />
            <header className="flex items-center justify-between px-6 py-5 sm:px-12">
                <Brand />
                <ThemeSwitcher />
            </header>
            <main id="main" tabIndex={-1} className="outline-none flex flex-1 flex-col items-center justify-center gap-4 px-4 pb-16">
                <h1 className="sr-only">Sign in to Craftly</h1>
                {children}
            </main>
        </div>
    );
}

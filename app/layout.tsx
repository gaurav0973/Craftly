import { AppProviders } from "@/components/providers/app-providers";
import { QueryProvider } from "@/components/providers/query-provider";
import { SkipLink } from "@/components/skip-link";
import { ThemeScript } from "@/components/theme-provider";
import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Analytics } from '@vercel/analytics/next';
import "./globals.css";

export const metadata: Metadata = {
    metadataBase: new URL("https://craftly.mauryai.in"),
    title: {
        default: "Craftly: AI website builder for pure HTML, CSS and JavaScript",
        template: "%s | Craftly",
    },
    description:
        "Craftly is an AI website builder that generates pure HTML, CSS and JavaScript, with a live preview.",
    keywords: [
        "Craftly",
        "website generator",
        "HTML CSS JS generator",
        "AI website builder",
        "pure HTML",
        "vanilla JavaScript",
    ],
    openGraph: {
        title: "Craftly: AI website builder",
        description:
            "Craftly is an AI website builder that generates pure HTML, CSS and JavaScript, with a live preview.",
        type: "website",
    },
};

// Clerk's widgets read the same tokens as the rest of the app, so they follow the theme.
const clerkAppearance = {
    variables: {
        colorPrimary: "var(--primary)",
        colorPrimaryForeground: "var(--primary-foreground)",
        colorBackground: "var(--card)",
        colorForeground: "var(--card-foreground)",
        colorMutedForeground: "var(--muted-foreground)",
        colorNeutral: "var(--foreground)",
        colorInput: "var(--background)",
        colorInputForeground: "var(--foreground)",
        fontFamily: "var(--font-manrope)",
        borderRadius: "var(--radius)",
    },
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" className="dark h-full" suppressHydrationWarning>
            <head>
                <ThemeScript />
            </head>
            <body className="flex min-h-full flex-col">
                <SkipLink />
                <Analytics />
                <ClerkProvider appearance={clerkAppearance}>
                    <AppProviders>
                        <QueryProvider>{children}</QueryProvider>
                    </AppProviders>
                </ClerkProvider>
            </body>
        </html>
    );
}

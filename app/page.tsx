import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { Backdrop } from "@/components/backdrop";
import { Brand } from "@/components/brand";
import { Footer } from "@/components/footer";
import { Hero } from "@/components/hero";
import { Navbar } from "@/components/navbar";
import { SectionHead } from "@/components/section-head";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardBody, CardFooter, CardText, CardTitle } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { Highlight } from "@/components/ui/highlight";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const SECTIONS = [
    { label: "Features", href: "#features" },
    { label: "Why plain HTML", href: "#comparison" },
    { label: "Ideas", href: "#ideas" },
];

const COMPARISON = [
    ["Dependencies", "No packages to install", "A node_modules folder to maintain"],
    ["Build step", "None, open the .html file", "A bundler compiles the app"],
    ["Loading", "The browser renders the files directly", "JavaScript often has to hydrate first"],
    ["Hosting", "Any static host", "Often a Node.js or serverless host"],
    ["Upkeep", "Web standards stay compatible", "Upgrades can bring breaking changes"],
    ["Source code", "Readable markup, styles and scripts", "Bundled and transpiled output"],
];

const FEATURES = [
    {
        title: "Plain English to HTML",
        text: "Describe your layout, widgets and logic. The AI writes semantic HTML5.",
        file: "index.html",
    },
    {
        title: "Hand-written CSS",
        text: "Flexbox, grid, keyframe animations and responsive media queries in a stylesheet you can read.",
        file: "styles.css",
    },
    {
        title: "Vanilla JavaScript",
        text: "DOM events, localStorage, canvas and web APIs, with no framework in between.",
        file: "script.js",
    },
];

const IDEAS = [
    { title: "2D canvas game", text: "Space Invaders, Snake or Pong with a canvas and a plain JavaScript game loop.", chip: "Canvas" },
    { title: "Todo app", text: "A task manager with local storage, drag to reorder and sound effects.", chip: "Storage" },
    { title: "Online store", text: "A product grid with filters, search, a cart and checkout.", chip: "Flexbox" },
    { title: "Portfolio site", text: "A personal site with a project gallery, an about page and a contact form.", chip: "Multi-page" },
];

const SAMPLE_CODE = `<!DOCTYPE html>
<html lang="en">
  <head>
    <title>Arcade</title>
    <link rel="stylesheet" href="styles.css">
  </head>
  <body>
    <canvas id="game"></canvas>
    <script src="script.js"></script>
  </body>
</html>`;

export default async function HomePage() {
    const { userId } = await auth();
    
    return (
        <div className="flex min-h-dvh flex-col">
            <Backdrop />
            <Navbar
                layout="inline"
                logo={<Brand />}
                groups={SECTIONS}
                actions={
                    userId ? (
                        <>
                            <Link href="/projects" className={buttonVariants({ size: "sm" })}>My websites</Link>
                            <UserButton />
                        </>
                    ) : (
                        <Link href="/sign-in" className={buttonVariants({ size: "sm" })}>Sign in</Link>
                    )
                }
            />

            <main id="main" tabIndex={-1} className="outline-none mx-auto w-full max-w-6xl flex-1 p-6 sm:p-12">
                <Hero
                    badge="AI website builder"
                    title="A website from one prompt"
                    primary={{ label: "Start building", href: "/projects" }}
                    secondary={{ label: "Why plain HTML", href: "#comparison" }}
                    media={
                        // The padding keeps the code clear of the hero's faded edges.
                        <div className="px-6 py-10 sm:px-10">
                            <pre
                                tabIndex={0}
                                aria-label="Example of a generated index.html"
                                className="overflow-x-auto rounded-md font-mono text-xs leading-relaxed text-muted-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                            >
                                <code>{SAMPLE_CODE}</code>
                            </pre>
                        </div>
                    }
                >
                    Describe what you want. Craftly writes <Highlight>plain HTML</Highlight>, CSS and JavaScript with
                    a dark, polished design, and shows it in a live preview.
                </Hero>

                <section id="features" aria-labelledby="features-title" className="pt-16 sm:pt-20">
                    <SectionHead id="features-title" title="What you get">
                        Every project is <Highlight>three kinds of file</Highlight> you can read and keep.
                    </SectionHead>
                    <div className="grid gap-6 md:grid-cols-3">
                        {FEATURES.map((feature) => (
                            <Card key={feature.file}>
                                <CardBody>
                                    <CardTitle>{feature.title}</CardTitle>
                                    <CardText className="line-clamp-none">{feature.text}</CardText>
                                    <CardFooter>
                                        <Chip className="font-mono">{feature.file}</Chip>
                                    </CardFooter>
                                </CardBody>
                            </Card>
                        ))}
                    </div>
                </section>

                <section id="comparison" aria-labelledby="comparison-title" className="pt-16 sm:pt-20">
                    <SectionHead id="comparison-title" title="Why plain HTML">
                        For small sites, the basics mean <Highlight>less to maintain</Highlight>.
                    </SectionHead>
                    <Table className="min-w-[36rem]">
                        <TableHeader>
                            <TableRow>
                                <TableHead>Topic</TableHead>
                                <TableHead>Craftly output</TableHead>
                                <TableHead>JavaScript frameworks</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {COMPARISON.map(([topic, craftly, framework]) => (
                                <TableRow key={topic}>
                                    <TableCell className="font-semibold">{topic}</TableCell>
                                    <TableCell>{craftly}</TableCell>
                                    <TableCell className="text-muted-foreground">{framework}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </section>

                <section id="ideas" aria-labelledby="ideas-title" className="pt-16 sm:pt-20">
                    <SectionHead id="ideas-title" title="Ideas to start with">
                        Pick one of these, or describe <Highlight>your own idea</Highlight>.
                    </SectionHead>
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {IDEAS.map((idea) => (
                            <Card key={idea.title}>
                                <CardBody>
                                    <CardTitle>{idea.title}</CardTitle>
                                    <CardText className="line-clamp-none">{idea.text}</CardText>
                                    <CardFooter>
                                        <Chip>{idea.chip}</Chip>
                                        <Link
                                            href="/projects"
                                            aria-label={`Open studio to build a ${idea.title.toLowerCase()}`}
                                            className={buttonVariants({ size: "sm" })}
                                        >
                                            Open studio
                                        </Link>
                                    </CardFooter>
                                </CardBody>
                            </Card>
                        ))}
                    </div>
                </section>
            </main>

            <Footer
                logo={<Brand />}
                tagline="Plain HTML, built from a prompt"
                owner="Craftly"
                sections={[
                    { title: "Explore", links: SECTIONS },
                    {
                        title: "Product",
                        links: [
                            { label: "Studio", href: "/projects" },
                            { label: "Home", href: "/" },
                        ],
                    },
                ]}
            />
        </div>
    );
}

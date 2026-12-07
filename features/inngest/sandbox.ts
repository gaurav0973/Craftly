import { Sandbox } from "@e2b/code-interpreter";

// How long a sandbox, and so its preview address, stays up.
const SANDBOX_LIFETIME_MS = 5 * 60 * 1000;

const SCAFFOLD: Record<string, string> = {
    "index.html": `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>App</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <p>Loading...</p>
  <script src="script.js"></script>
</body>
</html>`,
    "style.css": `*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: system-ui, -apple-system, sans-serif; background: #0a0a0a; color: #fafafa; }`,
    "script.js": `console.log('App ready');`,
};

/** Starts a sandbox serving the given files on port 3000, over a small placeholder site. */
export async function createSiteSandbox(files: Record<string, string>) {
    const sandbox = await Sandbox.create({
        template: "base",
        timeoutMs: SANDBOX_LIFETIME_MS,
    });

    // Install the static file server
    await sandbox.commands.run("npm install -g serve 2>&1 | tail -5", { timeoutMs: 60_000 });

    await sandbox.commands.run("mkdir -p /home/user/pages");
    for (const [path, content] of Object.entries({ ...SCAFFOLD, ...files })) {
        await sandbox.files.write(`/home/user/${path}`, content);
    }

    // Start the static file server in the background on port 3000
    await sandbox.commands.run(
        "nohup serve /home/user -l 3000 --no-clipboard > /tmp/serve.log 2>&1 &",
        { timeoutMs: 5_000 },
    );

    // Wait until the server is ready
    for (let i = 0; i < 20; i++) {
        try {
            const check = await sandbox.commands.run(
                "curl -s -o /dev/null -w '%{http_code}' http://localhost:3000",
                { timeoutMs: 3_000 },
            );
            if (check.stdout.trim() === "200") break;
        } catch {}
        await new Promise((r) => setTimeout(r, 500));
    }

    return { sandboxId: sandbox.sandboxId, url: `https://${sandbox.getHost(3000)}` };
}

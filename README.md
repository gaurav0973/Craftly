# Craftly: AI website builder

> **Craftly is an AI website builder that generates pure, lightweight HTML, CSS, and Vanilla JavaScript with a dark, polished design based on ChaiUI.**

🌐 **Live Demo:** <a href="https://craftly.mauryai.in/" target="_blank" rel="noopener noreferrer">https://craftly.mauryai.in/</a>

<div align="center">

[![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript_5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Inngest](https://img.shields.io/badge/Inngest-Agent_Kit-4F46E5?style=for-the-badge&logo=inngest&logoColor=white)](https://www.inngest.com/)
[![E2B Sandbox](https://img.shields.io/badge/E2B-Code_Interpreter-FF5722?style=for-the-badge&logo=white)](https://e2b.dev/)
[![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4o--mini-412991?style=for-the-badge&logo=openai&logoColor=white)](https://openai.com/)
[![Prisma](https://img.shields.io/badge/Prisma_7-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon_DB-336791?style=for-the-badge&logo=postgresql&logoColor=white)](https://neon.tech/)
[![Clerk](https://img.shields.io/badge/Clerk-Auth-6C47FF?style=for-the-badge&logo=clerk&logoColor=white)](https://clerk.com/)
[![TanStack Query](https://img.shields.io/badge/TanStack_Query_v5-FF4154?style=for-the-badge&logo=react-query&logoColor=white)](https://tanstack.com/query)
[![Bun](https://img.shields.io/badge/Bun_1.3-FBF0DF?style=for-the-badge&logo=bun&logoColor=black)](https://bun.sh/)

<br />

<a href="https://craftly.mauryai.in/" target="_blank" rel="noopener noreferrer">
  <img src="public/hero.png" alt="The Craftly home page" width="100%" />
</a>

</div>

---

## Key Features

- **Pure HTML/CSS/JS**: Zero build steps, zero `node_modules` overhead, instant loading.
- **ChaiUI design**: Both Craftly and the websites it generates use a near-black background, white headlines, a cream highlight and warm hairline cards. Ask for another style in your prompt and it follows you.
- **Keyboard friendly**: Skip links, visible focus states and full keyboard operation.
- **AI-Powered Code Generation**: Natural language prompt-to-code compiler that produces semantic HTML5, modern CSS3, and vanilla JavaScript.
- **Live Sandbox Preview**: Instant real-time iframe sandbox testing and full code inspection view.
- **Downloadable Source Files**: Directly inspect, copy, or export individual `.html`, `.css`, and `.js` source files.

---

## Architecture & Workflows

### 1. Application Flow
End-to-end lifecycle from user prompt to live iframe preview.

![Application Flow](public/app-flow.png)

1. **User Prompt**: User submits a website prompt in the chat UI.
2. **Next.js & Clerk**: Authenticates user and saves message to PostgreSQL via Prisma.
3. **Inngest Trigger**: Dispatches asynchronous `code-agent/run` background job.
4. **E2B Sandbox & Agent**: Spins up micro-VM, runs CodeAgent loop, and writes files.
5. **Live Delivery**: Saves generated files and live preview URL (`https://<sandbox-id>.e2b.dev:3000`) to DB and updates UI.

---

### 2. Inngest Workflow
Durable background job orchestration with step execution and automatic retries.

![Inngest Workflow](public/inngest-workflow.png)

1. **User Prompt & Server Action (`createMessage`)**:
   - Saves the user's prompt into PostgreSQL via Prisma.
   - Emits an Inngest event (`code-agent/run`) with `projectId` and prompt payload to trigger the background pipeline.
2. **Inngest Event Queue**:
   - Inngest receives the event and enqueues the job.
   - Dispatches a background worker to execute `codeAgentFunction` with step-level durability and automatic retry handling.
3. **`codeAgentFunction()` Execution**:
   - **OpenAI**: Generates semantic HTML, CSS, and JavaScript based on user instructions and the ChaiUI design rules.
   - **E2B Sandbox**:
     - Provisions an isolated cloud micro-VM.
     - Scaffolds virtual project files (`index.html`, `style.css`, `script.js`, sub-pages).
     - Runs background static file server (`serve`) on port 3000.
     - Generates and exposes the live sandbox URL.
4. **Live Website Delivery**:
   - Returns the live preview URL and file bundle to the client for immediate rendering in the interactive sandbox viewer.

---

### 3. CodeAgent Workflow
Detailed step-by-step execution lifecycle inside `codeAgentFunction()`.

![CodeAgent Workflow](public/workflow.png)

1. **Event Trigger**: Triggered by the `code-agent/run` event from the server action.
2. **Create Sandbox (`get-sandbox-id`)**: Provisions a fresh E2B micro-VM, installs static server (`serve`), writes the project's latest files and the ChaiUI `chai.css`, and captures `sandboxId`.
3. **Load Previous Messages (`get-previous-messages`)**: Loads the latest saved files and up to 3 earlier user messages, so a follow-up changes the existing website. Sandboxes last 5 minutes; opening a project starts a new one from the saved files when needed.
4. **Create Agent State**: Initializes shared agent state containing `sandboxId`, `summary`, `files` map, and message history.
5. **Initialize & Run AI Agent Network**:
   - Configures OpenAI `gpt-4o-mini` with the system prompt design rules and tools:
     - `createOrUpdateFiles` / `createOrUpdateFile`: Write code directly into the sandbox.
     - `readFiles`: Inspect existing sandbox files for iterative edits.
     - `terminal`: Execute bash commands inside the container.
   - Runs the agent loop (up to 15 iterations) until a `<task_summary>` is produced.
6. **Generate Title & Response (Parallel Sub-Agents)**: Runs two helper agents in parallel:
   - `fragment-title-generator`: Produces a concise, human-readable project title.
   - `response-generator`: Generates a conversational assistant summary message.
7. **Create Sandbox URL (`get-sandbox-url`)**: Calls `sandbox.getHost(3000)` to resolve the public HTTPS live preview endpoint.
8. **Save Assistant Result (`save-result`)**: Persists the assistant message, generated file dictionary, and live sandbox URL fragment into the database via Prisma.

---

## 🛠️ Tech Stack
- still wondering of the tech stack, if I can think of the approach, then code too AI bhi likh deta hai



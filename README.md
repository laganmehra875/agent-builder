<div align="center">

# 🤖 Agent Builder

**Visual Drag-and-Drop AI Agent Workflow Studio powered by Next.js 16, React Flow, LangGraph, Groq, and Neon PostgreSQL.**

[![Next.js](https://img.shields.io/badge/Next.js-16.4.5-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![LangGraph](https://img.shields.io/badge/LangGraph-1.7-1C3C3C?style=for-the-badge)](https://langchain-ai.github.io/langgraphjs/)
[![Groq](https://img.shields.io/badge/Groq-Open%20Models-F55036?style=for-the-badge)](https://groq.com/)
[![Prisma](https://img.shields.io/badge/Prisma-7.10-2D3748?style=for-the-badge&logo=prisma)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/Neon-PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://neon.tech/)

[Architecture](#system-architecture) • [Project Structure](#project-structure-diagram) • [Database Schema](#database-schema) • [Templates & Tools](#built-in-templates--tools) • [Quick Start](#getting-started) • [Free Deploy](#deploy-for-free)

</div>

---

## ✨ Key Highlights

- **Visual Node Flow Canvas (`@xyflow/react`)**: Drag-and-drop `Start`, `Agent`, `Tool`, and `End` nodes with animated edges, dark glassmorphism UI, minimap, and zoom controls.
- **Modular Tool Nodes**: Every tool (`GitHub Read File`, `Web Search`, `Weather`, `Calculator`, custom HTTP tools, etc.) renders as its own node wired directly into the Agent node.
- **Free Open-Source LLM Inference via Groq**: Runs `qwen/qwen3.8-27b`, `openai/gpt-oss-120b`, and `openai/gpt-oss-20b` via `@langchain/groq` with tool-calling support.
- **Live Streaming Test Chat**: Real-time SSE streaming from LangGraph with live tool-execution status badges and formatted Markdown rendering via `streamdown`.
- **GitHub OAuth & Repo Integration**: Sign in with GitHub (`better-auth`) to store agents/conversations in Neon PostgreSQL and inspect files, search code, or review pull requests.

---

## 🗺️ System Architecture

```mermaid
flowchart LR
    U["User Browser (React 19 + XYFlow Canvas)"] -->|Click Run / Send Prompt| API["POST /api/agents/[agentId]/runs"]
    U -->|Save / Load Graph| ACT["Next.js Server Actions (modules/auth/agents/actions)"]
    U -->|GitHub Sign-In| AUTH["Better Auth (/api/auth/[...all])"]

    ACT <--> DB[("Neon PostgreSQL (Prisma 7)")]
    AUTH <--> DB

    API -->|1. Validate & Compile| LG["LangGraph StateGraph (compileWorkflow)"]
    LG -->|2. Execute Agent Node| NODE["runAgentNode (ChatGroq / ChatOpenAI)"]
    NODE <-->|3. Bind & Invoke| TOOLS["Tool Registry (GitHub, Tavily, Weather, HTTP, Math)"]
    NODE -->|4. Stream SSE Deltas & Tool Events| CHAT["Live Test Chat (Streamdown Markdown)"]
```

### Runtime Execution Sequence

<details>
<summary><b>Click to expand: What happens when you send a message in Live Test Chat</b></summary>

```mermaid
sequenceDiagram
    actor User
    participant Chat as ChatPanel (Client)
    participant API as /api/agents/[agentId]/runs
    participant Graph as LangGraph Workflow
    participant LLM as ChatGroq (qwen/qwen3.8-27b)
    participant Tool as Tool Registry
    participant DB as Neon PostgreSQL

    User->>Chat: Send message
    Chat->>API: POST message + canvas definition
    API->>DB: Save user message & load history (if memory enabled)
    API->>Graph: compileWorkflow(definition)
    Graph->>LLM: Stream prompt + bound tools
    loop Tool calls (up to maxToolCalls)
        LLM-->>API: tool_calls
        API-->>Chat: SSE event: tool_started
        LLM->>Tool: Execute GitHub / Web / Custom HTTP tool
        Tool-->>LLM: ToolMessage result
        API-->>Chat: SSE event: tool_completed
    end
    LLM-->>API: Final streamed tokens
    API-->>Chat: SSE event: text_delta
    API->>DB: Persist assistant response & toolEvents
    API-->>Chat: SSE event: run_completed
```

</details>

---

## 📁 Project Structure Diagram

### Visual Module Map

```mermaid
flowchart TB
    ROOT["AGENT BUILDER/next-app"] --> APP["app/ (Routes & APIs)"]
    ROOT --> COMP["components/ (UI & Providers)"]
    ROOT --> LIB["lib/ (Auth, DB, Utils)"]
    ROOT --> MOD["modules/ (Feature Modules)"]
    ROOT --> PRISMA["prisma/ (Schema & Migrations)"]

    APP --> A1["(auth)/login"]
    APP --> A2["(dashboard)/agents/[agentId]/builder"]
    APP --> A3["api/agents/[agentId]/runs"]
    APP --> A4["api/auth/[...all]"]

    MOD --> M1["builder/ (XYFlow Canvas, Nodes, Zustand Store)"]
    MOD --> M2["runtime/ (LangGraph Compiler & Groq Runner)"]
    MOD --> M3["tools/ (GitHub, Tavily, Weather, HTTP, Calc)"]
    MOD --> M4["playground/ (Streaming ChatPanel & SSE Client)"]
    MOD --> M5["workflows/ (Zod Schema & V1 Migration)"]
    MOD --> M6["auth/ (Sessions & Agent CRUD/Templates)"]
```

### Complete Directory Tree

<details>
<summary><b>Click to expand: Full file tree inside <code>next-app/</code></b></summary>

```text
AGENT BUILDER/
├── README.md
└── next-app/
    ├── app/
    │   ├── (auth)/login/                 # GitHub OAuth login page
    │   ├── (dashboard)/
    │   │   ├── layout.tsx                # Authenticated dashboard shell & sidebar
    │   │   └── agents/
    │   │       ├── page.tsx              # My Agents dashboard
    │   │       ├── new/page.tsx          # Template picker & blank agent creator
    │   │       └── [agentId]/
    │   │           ├── page.tsx          # Agent details redirect/view
    │   │           └── builder/page.tsx  # Visual React Flow builder page
    │   ├── api/
    │   │   ├── auth/[...all]/route.ts    # Better Auth handler
    │   │   └── agents/[agentId]/runs/    # SSE streaming LangGraph execution endpoint
    │   ├── globals.css
    │   ├── layout.tsx
    │   └── page.tsx
    ├── components/
    │   ├── logo.tsx                      # Agent Builder brand header
    │   ├── app-icon.tsx                  # Icon wrapper
    │   ├── providers/                    # Theme & TanStack Query providers
    │   └── ui/                           # shadcn/ui & Base UI primitives
    ├── lib/
    │   ├── auth.ts                       # Better Auth server config (GitHub provider)
    │   ├── auth-client.ts                # Better Auth React client
    │   ├── db.ts                         # Prisma 7 + pg adapter client
    │   └── generated/prisma/             # Generated Prisma Client (gitignored)
    ├── modules/
    │   ├── auth/
    │   │   ├── actions/                  # Session server actions
    │   │   ├── components/               # Sign-in form & user menu
    │   │   └── agents/
    │   │       ├── actions/              # Agent CRUD, templates, query keys & hooks
    │   │       └── components/           # Agent cards, builder wrapper, template cards
    │   ├── builder/
    │   │   ├── components/
    │   │   │   ├── agent-builder.tsx     # Top bar, drawers & workspace layout
    │   │   │   ├── agent-canvas.tsx      # @xyflow/react canvas, MiniMap & Controls
    │   │   │   ├── node-setting-panel.tsx# Right-hand inspector for Start/Agent/Tool/End
    │   │   │   ├── tool-picker.tsx       # Left-hand Tools Catalog drawer
    │   │   │   ├── github-settings.tsx   # Owner / Repo / Default PR inputs
    │   │   │   ├── custom-tool-settings.tsx
    │   │   │   └── nodes/                # start-node, agent-node, tool-node, end-node
    │   │   ├── lib/                      # models.ts, serialize.ts, tools-catalog.ts
    │   │   └── store/canvas-store.ts     # Zustand state for nodes, edges & drawers
    │   ├── playground/
    │   │   ├── components/chat-panel.tsx # Live Test Chat UI with Streamdown Markdown
    │   │   └── lib/stream-client.ts      # SSE stream parser
    │   ├── runtime/lib/
    │   │   ├── validate-graph.ts         # Ensures Start -> Agent -> End graph validity
    │   │   ├── compile-workflow.ts       # Builds & compiles LangGraph StateGraph
    │   │   ├── run-agent.ts              # Invokes compiled graph with timeout
    │   │   └── run-agent-node.ts         # Streams ChatGroq/ChatOpenAI + tool loop
    │   ├── tools/lib/
    │   │   ├── registry.ts               # Maps toolIds to LangChain StructuredTools
    │   │   ├── github/                   # read_file, search_code, get_pr, get_diff
    │   │   ├── web-search.ts             # Tavily search tool
    │   │   ├── read-webpage.ts           # Cheerio HTML text extractor
    │   │   ├── weather.ts                # Weather lookup tool
    │   │   ├── calculator.ts             # Safe math evaluator
    │   │   └── custom-http.ts            # User-defined REST API tool builder
    │   └── workflows/lib/
    │       ├── schema.ts                 # Zod BuilderDefinition v2 schema
    │       └── migrate-v1.ts             # Backward-compatible v1 -> v2 migrator
    ├── prisma/
    │   ├── schema.prisma                 # User, Session, Account, Agent, Conversation, Message
    │   └── migrations/
    ├── prisma7.config.ts                 # Prisma 7 datasource config
    ├── next.config.ts
    └── package.json
```

</details>

---

## 🗄️ Database Schema

```mermaid
erDiagram
    User ||--o{ Session : has
    User ||--o{ Account : links
    User ||--o{ Agent : owns
    Agent ||--o{ Conversation : runs
    Conversation ||--o{ Message : stores

    User {
        string id PK
        string name
        string email
        boolean emailVerified
        string image
    }
    Agent {
        string id PK
        string userId FK
        string templateId
        string name
        string description
        string icon
        json draftDefinition
        json canvas
    }
    Conversation {
        string id PK
        string userId
        string agentId FK
        string title
    }
    Message {
        string id PK
        string conversationId FK
        string role
        string content
        json toolEvents
    }
```

---

## 🧩 Built-in Templates & Tools

<details>
<summary><b>6 Starter Templates (plus Blank Agent)</b></summary>

| Template | Purpose | Pre-attached Tools |
| :--- | :--- | :--- |
| **🌤️ Weather Assistant** | City weather forecasts & conditions | `Weather` |
| **🔍 Web Research Assistant** | Web search + webpage summarization | `Web Search`, `Read Webpage` |
| **✈️ Travel Assistant** | Trip planning, weather & quick math | `Weather`, `Web Search`, `Calculator` |
| **✍️ Writing Assistant** | Drafts, edits, and research-backed writing | `Web Search` |
| **💻 Coding Helper** | Explore repos, read files & search code | `GitHub Read File`, `GitHub Search Code`, `Read Webpage` |
| **🔎 PR Review Assistant** | Inspect pull requests & code diffs | `GitHub Get PR`, `GitHub Get Diff`, `Read Webpage` |

</details>

<details>
<summary><b>Modular Canvas Tool Nodes</b></summary>

| Category | Tool ID | Description |
| :--- | :--- | :--- |
| **General** | `calculator` | Evaluates math expressions |
| **General** | `weather` | Fetches current weather forecasts |
| **General** | `web_search` | Searches the web via Tavily |
| **General** | `read_webpage` | Extracts readable text from URLs with Cheerio |
| **GitHub** | `github_read_file` | Reads a file or lists directory contents in a repo |
| **GitHub** | `github_search_code` | Searches code keywords inside a repository |
| **GitHub** | `github_get_pr` | Retrieves Pull Request metadata & description |
| **GitHub** | `github_get_diff` | Fetches unified git diff for a Pull Request |
| **Custom** | `custom` | User-configured HTTP endpoint with custom headers/params/body |

</details>

---

## 🚀 Getting Started

### 1. Environment Variables

Create `next-app/.env` with these keys:

<details>
<summary><b>Required environment variable keys</b></summary>

```env
DATABASE_URL="postgresql://..."
BETTER_AUTH_SECRET="your-random-secret"
BETTER_AUTH_URL="http://localhost:3000"
GITHUB_CLIENT_ID="your-github-oauth-client-id"
GITHUB_CLIENT_SECRET="your-github-oauth-client-secret"
GROQ_API_KEY="gsk_..."
TAVILY_API_KEY="tvly-..."
```

</details>

### 2. Install, Generate Prisma Client & Run Locally

```bash
cd next-app
pnpm install
pnpm prisma generate --config prisma7.config.ts
pnpm prisma migrate deploy --config prisma7.config.ts
pnpm dev
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## ☁️ Deploy for Free

You can host this project completely free using **GitHub + Vercel + Neon**:

1. **Import on [Vercel](https://vercel.com)**: Select `laganmehra875/agent-builder` and set **Root Directory** to `next-app`.
2. **Add Environment Variables**: Copy all 7 keys from `.env` into Vercel Project Settings, updating `BETTER_AUTH_URL` to your `https://your-app.vercel.app` domain.
3. **Create a Production GitHub OAuth App**: Point **Homepage URL** to `https://your-app.vercel.app` and **Authorization callback URL** to `https://your-app.vercel.app/api/auth/callback/github`.
4. **Update Auth Client & Build**: Ensure `next-app/lib/auth-client.ts` points to your live origin and `prisma generate` runs before `next build`.

# TaskScaffold AI — Academic Companion & Google Classroom Scaffold Engine

TaskScaffold AI eliminates homework anxiety, executive dysfunction, and starting friction by converting overwhelming assignments into bite-sized 5–15 minute micro-tasks, generating immediate boilerplate starter bases, providing 60-second classwork digests, and guiding students step-by-step with a non-judgmental Socratic tutor.

### User Review & Critical Decisions

> [!IMPORTANT]
> The following product and architectural decisions reflect the choices confirmed during Phase 1 clarification:

- **Confirmed Decision 1: Dual-Mode Google Classroom Integration**:
  Students can connect their live Google Classroom account via Google OAuth to pull active courses, coursework, and announcements. If unauthenticated or exploring, the app provides pre-loaded courses (e.g., *CS 106A: Data Structures & Algorithms*, *AP English Literature*, *Bio 201: Cellular Biology Lab*) with full mock assignments and custom assignment paste/upload support.
- **Confirmed Decision 2: Side-by-Side Starter Base Studio**:
  Instead of facing a blank canvas, students get instant starter bases (code skeletons, Markdown essay thesis outlines, or scientific lab reports) displayed side-by-side with assignment requirements, equipped with one-click clipboard copy and direct file downloads (`.py`, `.md`, `.java`, `.txt`).
- **Confirmed Decision 3: Socratic Tutor with Anti-Plagiarism Guardrails**:
  The tutor strictly prioritizes step-by-step guided breakdown and conceptual scaffolding. Per academic integrity rules, it will *never* write complete essays or solutions; instead, it provides guiding questions, hints, pseudocode logic, and error explanations.
- **Recommended Default: Server-Side Gemini 3.8 Flash**:
  Utilizes `gemini-3.8-flash` via an Express server proxy for structured micro-task JSON generation, rapid 60-second announcement digests, and conversational Socratic chat.

---

### 1. Overview & Core Concept

- **What It Does**:
  TaskScaffold AI is an academic bridge between assignment overwhelm and momentum. It ingests complex homework requirements (from Google Classroom or student prompt), decomposes them into sequenced micro-steps (starting with a `< 3 min` "Quick Win"), produces scaffold starter code and templates, condenses dense announcements into 60-second summaries, and provides an on-demand Socratic coach.
- **Target Audience & Persona**:
  High school and university students dealing with procrastination, ADHD, assignment paralysis, or complex multi-part rubrics.
- **Key Value**:
  **Zero Blank Screen Paralysis**. By providing a working foundation (file skeleton + first actionable 3-minute sub-task), the student moves immediately into flow state without fear of failure.

---

### 2. User Experience & Visual Design

#### Key User Flows

```
┌─────────────────┐       ┌────────────────────────┐       ┌───────────────────────┐
│ Google Classroom│ ----> │ Assignment Overview    │ ----> │ Micro-Task Breakdown  │
│ Sync or Preloaded│       │ & 60-Second Digest     │       │ ("Quick Win" First)   │
└─────────────────┘       └────────────────────────┘       └───────────┬───────────┘
                                                                       │
                                  ┌────────────────────────────────────┴──────────────┐
                                  ▼                                                   ▼
                     ┌────────────────────────┐                          ┌────────────────────────┐
                     │ Starter Base Studio    │                          │ Socratic Chat Tutor    │
                     │ (Code / Essay / Lab)   │                          │ (Step-by-Step Hints)   │
                     └────────────────────────┘                          └────────────────────────┘
```

1. **Dashboard & Course Stream**:
   - Clean view of enrolled courses with pending coursework, due dates, and recent announcements.
   - Dual-mode header: "Sign in with Google Classroom" button or "Switch to Demo Courses" toggle.
2. **Deconstruction View ("Scaffold My Assignment")**:
   - Ingests assignment prompt and rubric.
   - AI outputs structured micro-tasks categorized by estimated time (`2 min`, `5 min`, `10 min`).
   - The first step is explicitly tagged as a **Quick Win** (e.g., "Create project folder & import starter file").
   - Integrated Pomodoro/Micro-task timer with gentle completion audio and streak progression.
3. **Starter Base Studio (Side-by-Side)**:
   - Split view: Assignment rubric on the left, interactive boilerplate with syntax highlighting on the right.
   - Code skeletons with TODO comments and function stubs (Python, JavaScript, Java, C++).
   - Essay outlines with structured thesis scaffolding and citation brackets.
   - Lab skeletons with hypothesis, variable definitions, and observation tables.
   - One-click copy, download raw file, or export as `.md` / `.py`.
4. **60-Second Digest**:
   - Long instructor announcements or PDF assignment briefs condensed into 3 key takeaways, deadlines, and common pitfalls.
5. **Supportive Socratic Companion**:
   - Collapsible slide-over drawer or persistent right-hand tutor.
   - Preset quick-prompts: *"Explain this concept with an analogy"*, *"What does this error message mean?"*, *"Check my thesis statement"*, *"Break step 3 down even further"*.

#### Visual Identity & Theme

- **Aesthetic Direction**: Calming, focused, reassuring academic studio. Clean editorial clarity, high-contrast legibility, and zero stressful countdown clocks or mechanical clutter.
- **Color Palette (60-30-10 Rule)**:
  - Canvas (60%): Clean off-white `#FBFBFC` (light) / Deep Slate `#0B1120` (dark).
  - Structural Panels & Borders (30%): Soft card surfaces `#FFFFFF` / `#131D31`, hairline borders `#E2E8F0` / `#1E293B`.
  - Accent Budget (10%): Warm Sage Emerald `#059669` (success/quick-win), Thoughtful Indigo `#4F46E5` (active steps & primary actions), Amber Ochre `#D97706` (urgent due dates).
- **Typography**:
  - Display & Headings: `Plus Jakarta Sans` (weights 600, 700) for approachable, warm structure.
  - Body Prose: `DM Sans` (weights 400, 500) for comfortable reading.
  - Code & Timers: `JetBrains Mono` with `tabular-nums` for precise alignment.
- **Zero-Pill & Anti-Slop Discipline**:
  - Metadata rendered as unboxed text with `·` separators (`CS 106A · Due Friday · Est. 45 min`).
  - No fake AI scoreboards or pseudo-technical `// 01` comment headings.
  - Real functional buttons with clear human labels (`Break Down Assignment`, `Copy Starter Code`, `Ask Tutor`).

---

### 3. Key Product Decisions & Trade-Offs

- **Decision 1: Anti-Plagiarism & Socratic Enforcement**
  - *Chosen Approach*: Server-side system instruction strictly forbids emitting direct assignment solutions or full essays. If asked *"Write my essay"*, the model politely reframes: *"I can't write the essay for you, but let's brainstorm 3 strong arguments together. Which of these themes connects most with your reading?"*
  - *Why*: Encourages true academic mastery, builds student confidence, and complies with institutional policies.
- **Decision 2: Dual Mode (OAuth + Preloaded Samples)**
  - *Chosen Approach*: Implement full Google Classroom API authentication flow with `https://www.googleapis.com/auth/classroom.courses.readonly` and `classroom.coursework.me.readonly` scopes, while offering instant 1-click fallback to realistic mock courses (Computer Science, AP English, Biology).
  - *Why*: Enables immediate zero-friction evaluation and offline testing while supporting real student Google Classroom accounts.
- **Decision 3: Server-Side Gemini 3.8 Flash Proxy**
  - *Chosen Approach*: Full-stack Express backend (`server.ts`) handling Gemini SDK requests via `@google/genai` with structured JSON schemas for task breakdown and SSE streaming for the Socratic chat.
  - *Why*: Protects credentials, prevents CORS issues, and provides reliable structured JSON schemas for frontend rendering.

---

### 4. Technical Architecture & Data Strategy

#### System & Component Architecture

```
┌────────────────────────────────────────────────────────────────────────┐
│                          Frontend (React 19)                           │
│                                                                        │
│  ┌───────────────────────┐   ┌──────────────────────────────────────┐  │
│  │ Top Bar Contract      │   │ Auth Banner (Classroom OAuth / Demo) │  │
│  └───────────────────────┘   └──────────────────────────────────────┘  │
│                                                                        │
│  ┌──────────────────┐  ┌─────────────────────┐  ┌──────────────────┐  │
│  │ Course & Work    │  │ Micro-Task Tracker  │  │ Starter Studio   │  │
│  │ Selector         │  │ & 5-Min Timer       │  │ (Code/Essay/Lab) │  │
│  └──────────────────┘  └─────────────────────┘  └──────────────────┘  │
│                                                                        │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │ Socratic Tutor Drawer (Streaming Chat with Anti-Plagiarism Rules)│  │
│  └──────────────────────────────────────────────────────────────────┘  │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ HTTP / REST / SSE
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                       Backend Server (Express TS)                      │
│                                                                        │
│  POST /api/scaffold/breakdown       --> Gemini structured micro-tasks   │
│  POST /api/scaffold/starter-base    --> Gemini boilerplate code/outline│
│  POST /api/scaffold/digest          --> Gemini 60-second summary       │
│  POST /api/tutor/chat               --> Gemini Socratic streaming chat │
│  GET  /api/classroom/proxy          --> Google Classroom API bridge    │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
                     ┌─────────────────────────────┐
                     │ @google/genai SDK           │
                     │ Model: gemini-3.8-flash     │
                     └─────────────────────────────┘
```

#### Core Data Entities

- **`Course`**: `{ id, name, section, room, instructor, icon, color }`
- **`Assignment`**: `{ id, courseId, title, description, dueDate, points, materials, category: 'code'|'essay'|'lab'|'reading'|'math' }`
- **`MicroTask`**: `{ id, title, durationMinutes, isQuickWin: boolean, completed: boolean, actionableTip: string, category: 'setup'|'draft'|'check' }`
- **`StarterBase`**: `{ language: string, filename: string, content: string, explanation: string, tips: string[] }`
- **`ChatMessage`**: `{ id, role: 'user'|'assistant', content: string, timestamp: number, suggestedFollowups?: string[] }`

#### Interactive Component & State Mapping

- **`AssignmentBreakdownView`**: Fetches AI micro-tasks, manages check-off state, active sub-task timer, and progress bar with local storage persistence.
- **`StarterBaseStudio`**: Syntax-highlighted viewer with language toggle, copy-to-clipboard toast notification, and download file handler.
- **`SocraticChat`**: Multi-turn dialogue with prompt suggestions, streaming message rendering, and anti-plagiarism guardrails.
- **`DigestModal`**: 60-second modal summary of course announcements and reading assignments with key takeaways.

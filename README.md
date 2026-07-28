# Study Helper

An AI-powered study assistant. Paste in your notes (or just a topic), and it generates a short summary, a set of flashcards, and a multiple-choice quiz — ready to study from in a clean, animated web UI.

- **Frontend:** React 18 + Vite + Tailwind CSS + Framer Motion
- **Backend:** Node.js + Express + Zod validation
- **AI providers:** Gemini, Groq, or a local Ollama model — switchable via one environment variable, with a built-in mock mode for offline development

---

## Table of Contents

- [Features](#features)
- [Project Structure](#project-structure)
- [Setup](#setup)
- [Usage](#usage)
- [Configuration](#configuration)
- [API Reference](#api-reference)
- [Keyboard Shortcuts](#keyboard-shortcuts)
- [AI Usage Note](#ai-usage-note)
- [Limitations](#limitations)
- [Time Spent](#time-spent)
- [Troubleshooting](#troubleshooting)

---

## Features

- **Generate from notes or a topic** — paste raw notes or just type a subject; the AI fills in gaps using general knowledge when notes are thin.
- **Flashcard deck** — flip-to-reveal cards, each tagged with a representative emoji, shuffle support, and per-card mastery status (New / Reviewing / Mastered) shown on a stacked progress bar.
- **Quiz mode** — multiple-choice questions generated alongside the flashcards.
- **Summary view** — a short, 2–3 sentence recap of the material.
- **Text-to-speech** — flashcard questions and answers can be read aloud using the browser's native Web Speech API.
- **Deck overview modal** — jump to any card instantly from a full-deck list with live status badges.
- **Light/dark theme** and a responsive layout from mobile to desktop.
- **Keyboard-driven study flow** (see [Keyboard Shortcuts](#keyboard-shortcuts)).
- **Mock mode** — run the full app end-to-end with zero API keys and no external calls, useful for UI development or demos.

## Project Structure

```
Study-Helper/
├── client/                     # React + Vite frontend
│   └── src/
│       ├── components/         # Flashcards, quiz, modals, nav, loading/error states
│       ├── context/             # Theme (light/dark) context
│       ├── hooks/               # useGenerate (API call + status machine), useCountUp
│       ├── pages/                # Landing, Generate, Study, NotFound
│       └── services/api.js      # Axios client for the backend API
├── server/                     # Express backend
│   ├── controllers/            # Request handling + provider dispatch
│   ├── routes/                  # /api/generate
│   ├── services/                # geminiService, groqService, ollamaService, mockService,
│   │                            #   prompts.js (shared system prompt), jsonExtract, aiErrors
│   ├── validators/schema.js     # Zod schemas for requests and AI responses
│   └── index.js                 # App entry point
└── package.json                 # Convenience scripts to run client/server from the root
```

## Setup

### Prerequisites

- **Node.js 18+** (the backend uses native `fetch`, so an older runtime will not work)
- npm
- An API key for **Gemini** or **Groq** — or a locally running **Ollama** daemon — if you want live AI generation. None of these are required to try the app in mock mode.

### 1. Clone and install dependencies

```bash
git clone https://github.com/Rg0rajesh/Study-Helper.git
cd Study-Helper

cd server && npm install
cd ../client && npm install
```

### 2. Configure the server

```bash
cd server
cp .env.example .env
```

Open `.env` and either leave it in mock mode (default, no key needed) or set it up for a real provider — see [Configuration](#configuration).

### 3. Run it

From the project root, in two terminals:

```bash
# Terminal 1 — backend, http://localhost:5000
cd server && npm start

# Terminal 2 — frontend, http://localhost:5173
cd client && npm run dev
```

Or, using the root-level convenience scripts:

```bash
npm run dev:server   # backend with auto-restart on file changes
npm run dev:client   # frontend dev server
```

Visit **http://localhost:5173**. The Vite dev server proxies any request to `/api` through to the backend on port 5000, so you don't need to configure CORS origins for local development.

### 4. Build for production (frontend)

```bash
cd client && npm run build
```

This outputs a static bundle to `client/dist/`. The Express server does not currently serve this bundle itself — you'll need to serve it separately (e.g. via a static file host or by adding `express.static` to `server/index.js`) and point it at your deployed API.

## Usage

1. Open the app and go to **Generate**.
2. Paste your notes (up to 6,000 characters) or type a topic — a minimum of 3 characters is required.
3. Submit. The AI returns a title, a short summary, 8 flashcards, and a 5-question multiple-choice quiz.
4. You'll land on the **Study** page:
   - Flip through flashcards, mark progress, shuffle the deck, or have a card read aloud.
   - Switch to the quiz tab to test yourself.
   - Switch to the summary tab for the condensed recap.
5. Use `?` at any time to see keyboard shortcuts.

If a generation request fails (timeout, rate limit, network issue, malformed AI response), the UI shows a specific error state with a retry option rather than a generic failure message.

## Configuration

All configuration lives in `server/.env` (copy from `server/.env.example`):

| Variable | Description | Default |
|---|---|---|
| `AI_PROVIDER` | Which provider to use: `gemini`, `groq`, or `ollama` | `gemini` |
| `USE_MOCK` | Force mock mode regardless of provider/keys | `false` |
| `GEMINI_API_KEY` | API key for Gemini | — |
| `GEMINI_MODEL` | Gemini model name | `gemini-2.5-flash` |
| `GROQ_API_KEY` | API key for Groq | — |
| `GROQ_MODEL` | Groq model name | `openai/gpt-oss-20b` |
| `OLLAMA_HOST` | URL of a running local Ollama daemon | `http://localhost:11434` |
| `OLLAMA_MODEL` | Ollama model name | `llama3.1` |
| `PORT` | Backend port | `5000` |

**Mock mode** is automatic: if `USE_MOCK=true`, or if the selected provider is missing its API key (Gemini/Groq), the server falls back to generating a sample study set locally with no network call. This is enabled by default out of the box so the app runs immediately after `npm install`.

## API Reference

### `POST /api/generate`

**Request body**
```json
{ "text": "your notes or topic here" }
```
`text` must be a trimmed string between 3 and 6,000 characters.

**Success response — `200`**
```json
{
  "title": "string",
  "summary": "string",
  "flashcards": [
    { "question": "string", "answer": "string", "emoji": "string" }
  ],
  "quiz": [
    {
      "question": "string",
      "options": ["string", "string", "string", "string"],
      "correctAnswer": "string"
    }
  ]
}
```

**Error response**
```json
{ "error": { "code": "STRING_CODE", "message": "Human-readable message" } }
```

| Code | HTTP status | Meaning |
|---|---|---|
| `VALIDATION_ERROR` | 400 | Request body failed validation |
| `CONFIG_ERROR` | 500 | Selected provider is missing required configuration |
| `RATE_LIMITED` | 429 | Provider rate limit hit |
| `TIMEOUT` | 504 | Provider took too long to respond |
| `NETWORK_ERROR` | 502 | Could not reach the provider |
| `UPSTREAM_ERROR` | 502 | Provider returned an error |
| `MALFORMED_RESPONSE` | 502 | Provider response didn't match the expected shape, even after a repair attempt |
| `ABORTED` | 499 | Client disconnected mid-request |

## Keyboard Shortcuts

| Keys | Action |
|---|---|
| `←` `→` | Move between flashcards |
| `Space` | Flip the current flashcard |
| `?` | Open the shortcuts list |
| `Esc` | Close a dialog |

## AI Usage Note

This project was built with AI-assisted development — the repository includes a VS Code recommendation for the Claude Code extension, and generation logic was scaffolded and iterated on with AI assistance throughout.

Specifically:
- **The app's core feature is AI-generated content.** Every flashcard, quiz question, and summary a user sees comes from a call to an LLM (Gemini, Groq, or Ollama) using the shared prompt in `server/services/prompts.js`. The AI is instructed to base output on the user's notes and fall back to general knowledge when notes are thin — so **AI-generated content should be treated as study aid material, not a verified source of truth.**
- **AI coding assistance was used during development** to scaffold components, write boilerplate (validation schemas, error handling, provider integrations), and iterate on the UI. Core architecture decisions, prompt design, and testing/verification were done by the developer.
- This README itself was drafted with AI assistance and reviewed against the actual codebase for accuracy.

> If you're submitting this project for a course or assignment, replace this section with your own specific disclosure of what was AI-generated vs. hand-written, per your instructor's requirements.

## Limitations

- **No persistence.** Study sets live only in React state for the current session — refreshing the page or closing the tab loses your generated deck. There is no database, save, or export feature.
- **No authentication or multi-user support.** This is a single-user, local-first tool as shipped.
- **AI output isn't verified.** Flashcards and quiz answers are only as accurate as the underlying model; there's no fact-checking layer, and thin input notes are filled in with the model's general knowledge, which can be wrong or generic.
- **Fixed output shape.** Every generation always returns exactly 8 flashcards and 5 quiz questions — this isn't configurable.
- **No automated tests.** There is currently no test suite (unit, integration, or end-to-end) in the repository.
- **Production serving isn't wired up.** The Express server doesn't serve the built frontend (`client/dist`), so deployment requires extra setup (see [Setup](#setup)).
- **Ollama requires local setup.** The Ollama provider needs a separately installed and running Ollama daemon; it isn't bundled with the app.
- **Text-to-speech quality varies by browser**, since it relies on the browser's native Web Speech API rather than a bundled voice engine.

## Time Spent

Based on commit history, active development took place over roughly two sessions on **July 26–27, 2026**, with the bulk of the scaffolding (client setup, server/API, initial UI) landing in one sitting, followed by a UI/UX pass (colorful flashcards, TTS, status tracking) and a later refinement pass (provider switch, interface updates).

> Replace this with your actual logged hours if this README is for a course submission — commit timestamps are a rough proxy for effort, not an exact record of time spent (they don't capture planning, debugging, or offline thinking time).

## Troubleshooting

- **"Could not reach the server" in the UI** — make sure the backend is running on port 5000 (`cd server && npm start`) before starting the frontend.
- **Generation always returns the same mock content** — you're in mock mode. Set a valid API key for your chosen `AI_PROVIDER` and ensure `USE_MOCK` is not `true`.
- **Ollama requests time out** — confirm `ollama serve` is running and that `OLLAMA_MODEL` has been pulled locally (`ollama pull llama3.1`).
- **CORS errors when not using the Vite dev server** — the backend has `cors()` enabled globally, but if you're serving the frontend from a different origin in production, double-check your deployment's proxy/CORS setup.
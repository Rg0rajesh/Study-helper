# Study Helper Application

AI-powered study assistant application generating interactive flashcards, quizzes, and summaries from your notes or topics.

## Quick Start

### 1. Start Server (Port 5001)
```bash
cd server
npm start
```

### 2. Start Frontend Client
```bash
cd client
npm run dev
```

Visit [http://localhost:5173](http://localhost:5173) in your browser.

## Configuration
- Modify `server/.env` to switch between `USE_MOCK=true` (mock data mode) and live Gemini API mode (`GEMINI_API_KEY=your_key`, `USE_MOCK=false`).
- Configured Gemini model: `gemini-2.0-flash`.

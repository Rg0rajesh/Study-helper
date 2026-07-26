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

## Colorful Flashcards & UI Design System

The application features a rich, responsive design system with a dedicated colorful-flashcards pass:

### 1. Color Palette & Scoping
- **Card Color Palette (`card.1-4`)**: Rotating 4-color gradient themes (`#4F46E5` Indigo, `#0D9488` Teal, `#D97706` Amber, `#E11D48` Rose) for rich visual distinction between cards.
- **Status Tokens (`status.new/reviewing/mastered`)**: Distinct status tracking colors (`#6B7280` New, `#F59E0B` Reviewing, `#10B981` Mastered) used in progress bars and status badges.

### 2. Interactive Features
- **SpeechSynthesis Audio Playback**: Built-in Text-to-Speech playback (`Volume2` icon) reading flashcard questions and answers aloud on demand using browser native Web Speech API.
- **Status Tracking & Stacked Progress Bar**: Tracks individual mastery state for each card (New / Reviewing / Mastered) with a dynamic multi-segment stacked progress bar.
- **Circular Action Controls**: Quick access buttons for Shuffle, Audio playback, Card flip, and Deck overview.
- **Deck Overview Modal**: Interactive modal listing all flashcards in the deck with live status badges, enabling instant one-click navigation to any card.

### 3. Responsive Breakpoints
- **Mobile to Desktop Fluid Padding**:
  - `GeneratePage`: `px-5 sm:px-8 py-12 sm:py-16`
  - `StudyPage`: `px-5 sm:px-8 lg:px-10 py-8 sm:py-10`

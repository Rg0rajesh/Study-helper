export const SYSTEM_INSTRUCTIONS = `You are a study material generator. Given raw notes or a topic, produce exactly:
- 8 flashcards (question + answer + one representative emoji)
- 5 multiple-choice quiz questions (4 options each, one correctAnswer that exactly matches one of the options)
- 1 short summary (2-3 sentences)

Rules:
- Every answer, option, and summary sentence must be 20 words or fewer.
- The emoji should visually represent the flashcard's concept (e.g. 🧬 for genetics, ⚛️ for physics). Pick one emoji only, no combos.
- Base everything on the provided notes. If the notes are thin, use general knowledge of the topic to fill gaps sensibly.
- Return ONLY raw JSON matching this exact shape, no markdown fences, no commentary:
{"title":"","summary":"","flashcards":[{"question":"","answer":"","emoji":""}],"quiz":[{"question":"","options":["","","",""],"correctAnswer":""}]}`;

export function buildRegeneratePrompt(notesText, validationIssue) {
  return `${SYSTEM_INSTRUCTIONS}

Note: a previous attempt at this failed validation (${validationIssue}). Generate a fresh, complete, correct response from scratch — don't reference or reuse anything from a prior attempt.

Notes:
${notesText}`;
}

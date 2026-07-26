import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

const MIN_LENGTH = 3;
const MAX_LENGTH = 6000;

export default function GenerateForm({ text, onTextChange, onSubmit, disabled }) {
  const trimmedLength = text.trim().length;
  const tooShort = trimmedLength > 0 && trimmedLength < MIN_LENGTH;
  const tooLong = text.length > MAX_LENGTH;
  const canSubmit = trimmedLength >= MIN_LENGTH && !tooLong && !disabled;

  function handleSubmit(e) {
    e.preventDefault();
    if (canSubmit) onSubmit(text.trim());
  }

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <label htmlFor="notes" className="block font-display text-2xl text-ink dark:text-paper-bg mb-1">
        Paste your notes, or name a topic
      </label>
      <p className="text-sm text-ink/60 dark:text-paper-bg/60 mb-4">
        A paragraph of class notes, a chapter summary, or just a topic like &ldquo;the Krebs cycle&rdquo; all work.
      </p>

      <textarea
        id="notes"
        value={text}
        onChange={(e) => onTextChange(e.target.value)}
        rows={9}
        placeholder="e.g. Photosynthesis converts light energy into chemical energy stored in glucose. It happens in the chloroplasts..."
        className="w-full resize-none rounded-lg border border-paper-border dark:border-board-border bg-paper-surface dark:bg-board-surface px-4 py-3 text-ink dark:text-paper-bg placeholder:text-ink/30 dark:placeholder:text-paper-bg/30 focus:outline-none focus:ring-2 focus:ring-ink/40 dark:focus:ring-paper-bg/40"
      />

      <div className="mt-2 flex items-center justify-between text-xs">
        <span className={tooShort ? 'font-medium underline decoration-dashed text-ink dark:text-paper-bg' : 'text-ink/40 dark:text-paper-bg/40'}>
          {tooShort ? `${MIN_LENGTH - trimmedLength} more characters needed` : ' '}
        </span>
        <span className={`font-mono ${tooLong ? 'font-semibold underline decoration-dashed text-ink dark:text-paper-bg' : 'text-ink/40 dark:text-paper-bg/40'}`}>
          {text.length} / {MAX_LENGTH}
        </span>
      </div>

      <motion.button
        type="submit"
        disabled={!canSubmit}
        whileHover={canSubmit ? { scale: 1.01 } : {}}
        whileTap={canSubmit ? { scale: 0.98 } : {}}
        className="mt-5 flex items-center gap-2 rounded-md btn-solid px-5 py-2.5 text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-85 transition-opacity"
      >
        <Sparkles className="w-4 h-4" />
        Generate study set
      </motion.button>
    </form>
  );
}

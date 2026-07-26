import { motion } from 'framer-motion';
import { Check, RotateCcw } from 'lucide-react';

export default function Flashcard({ question, answer, flipped, onFlip, rating, onRate }) {
  function rate(value, e) {
    e.stopPropagation();
    onRate(value);
  }

  return (
    <div className="[perspective:1200px] w-full h-64">
      <motion.div
        className="relative w-full h-full cursor-pointer [transform-style:preserve-3d]"
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.45, ease: 'easeInOut' }}
        onClick={onFlip}
        role="button"
        tabIndex={0}
        aria-label="Flip card"
        onKeyDown={(e) => e.key === 'Enter' && onFlip()}
      >
        <div className="absolute inset-0 [backface-visibility:hidden] rounded-lg border border-paper-border dark:border-board-border bg-paper-surface dark:bg-board-surface flex items-center justify-center px-8 text-center transition-shadow hover:shadow-sm">
          {rating === 'known' && (
            <div className="absolute top-3 right-3 w-5 h-5 rounded-full border border-ink/30 dark:border-paper-bg/30 flex items-center justify-center">
              <Check className="w-3 h-3 text-ink/60 dark:text-paper-bg/60" />
            </div>
          )}
          <p className="font-display text-xl font-medium text-ink dark:text-paper-bg">{question}</p>
        </div>

        <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)] rounded-lg bg-ink dark:bg-paper-bg flex flex-col items-center justify-center px-8 text-center">
          <p className="text-lg text-paper-bg dark:text-ink">{answer}</p>
          <div className="absolute bottom-4 left-4 right-4 flex gap-2">
            <button
              onClick={(e) => rate('learning', e)}
              className={`flex-1 flex items-center justify-center gap-1.5 rounded-md border py-1.5 text-xs transition-colors ${
                rating === 'learning'
                  ? 'border-paper-bg dark:border-ink text-paper-bg dark:text-ink'
                  : 'border-paper-bg/25 dark:border-ink/25 text-paper-bg/50 dark:text-ink/50 hover:border-paper-bg/60 dark:hover:border-ink/60'
              }`}
            >
              <RotateCcw className="w-3 h-3" /> Still learning
            </button>
            <button
              onClick={(e) => rate('known', e)}
              className={`flex-1 flex items-center justify-center gap-1.5 rounded-md border py-1.5 text-xs transition-colors ${
                rating === 'known'
                  ? 'bg-paper-bg dark:bg-ink text-ink dark:text-paper-bg border-paper-bg dark:border-ink'
                  : 'border-paper-bg/25 dark:border-ink/25 text-paper-bg/50 dark:text-ink/50 hover:border-paper-bg/60 dark:hover:border-ink/60'
              }`}
            >
              <Check className="w-3 h-3" /> Know it
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

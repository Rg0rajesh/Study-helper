import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
};
const item = {
  hidden: { opacity: 0, y: 6 },
  show: { opacity: 1, y: 0 },
};

export default function QuizQuestion({ question, options, correctAnswer, selected, onSelect }) {
  return (
    <div>
      <p className="font-display text-xl font-medium text-ink dark:text-paper-bg mb-5">{question}</p>
      <motion.div variants={container} initial="hidden" animate="show" className="space-y-2.5">
        {options.map((option) => {
          const isSelected = selected === option;
          const isCorrect = option === correctAnswer;
          const showFeedback = selected != null;

          let classes = 'border-paper-border dark:border-board-border hover:border-accent text-ink dark:text-paper-bg';
          if (showFeedback && isCorrect) {
            classes = 'border-status-mastered bg-status-mastered text-white';
          } else if (showFeedback && isSelected && !isCorrect) {
            classes = 'border-dashed border-accent2 text-accent2 line-through';
          } else if (showFeedback) {
            classes = 'border-paper-border dark:border-board-border text-ink/30 dark:text-paper-bg/30';
          }

          return (
            <motion.button
              key={option}
              variants={item}
              whileTap={{ scale: 0.98 }}
              onClick={() => selected == null && onSelect(option)}
              disabled={selected != null}
              className={`w-full flex items-center justify-between rounded-lg border px-4 py-3 text-left text-sm transition-colors ${classes}`}
            >
              {option}
              {showFeedback && isCorrect && <Check className="w-4 h-4 shrink-0" />}
              {showFeedback && isSelected && !isCorrect && <X className="w-4 h-4 shrink-0" />}
            </motion.button>
          );
        })}
      </motion.div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw, ArrowRight, Clock } from 'lucide-react';
import QuizQuestion from './QuizQuestion';
import { useCountUp } from '../hooks/useCountUp';

function useElapsedSeconds(resetKey) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    setSeconds(0);
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [resetKey]);
  return seconds;
}

export default function QuizView({ quiz }) {
  const [queue, setQueue] = useState(quiz.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [answers, setAnswers] = useState({});
  const [finished, setFinished] = useState(false);

  const currentIndex = queue[pos];
  const current = quiz[currentIndex];
  const selected = answers[currentIndex] ?? null;
  const elapsed = useElapsedSeconds(currentIndex);

  const correctCount = queue.filter((i) => answers[i] === quiz[i].correctAnswer).length;
  const wrongCount = queue.length - correctCount;
  const animatedScore = useCountUp(finished ? correctCount : 0, 500);

  function selectAnswer(option) {
    setAnswers((a) => ({ ...a, [currentIndex]: option }));
  }

  function next() {
    if (pos + 1 < queue.length) setPos((p) => p + 1);
    else setFinished(true);
  }

  function retryIncorrect() {
    const wrong = queue.filter((i) => answers[i] !== quiz[i].correctAnswer);
    setQueue(wrong);
    setAnswers((a) => {
      const next = { ...a };
      wrong.forEach((i) => delete next[i]);
      return next;
    });
    setPos(0);
    setFinished(false);
  }

  function restartAll() {
    setQueue(quiz.map((_, i) => i));
    setAnswers({});
    setPos(0);
    setFinished(false);
  }

  if (finished) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="max-w-md mx-auto text-center py-8"
      >
        <p className="font-mono text-4xl text-ink dark:text-paper-bg">
          {animatedScore} / {queue.length}
        </p>
        <p className="mt-1 text-sm text-ink/60 dark:text-paper-bg/60">
          {wrongCount === 0 ? 'Clean sweep.' : `${wrongCount} to review.`}
        </p>
        <div className="mt-6 flex justify-center gap-3">
          {wrongCount > 0 && (
            <button
              onClick={retryIncorrect}
              className="btn-solid flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-medium hover:opacity-85 transition-opacity"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Retry incorrect ({wrongCount})
            </button>
          )}
          <button
            onClick={restartAll}
            className="rounded-md border border-paper-border dark:border-board-border px-4 py-2 text-sm text-ink dark:text-paper-bg hover:border-ink dark:hover:border-paper-bg transition-colors"
          >
            Restart quiz
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="mb-4 flex items-center justify-between font-mono text-sm text-ink/60 dark:text-paper-bg/60">
        <span>{pos + 1} / {queue.length}</span>
        <span className="flex items-center gap-1 text-ink/30 dark:text-paper-bg/30">
          <Clock className="w-3 h-3" /> {String(Math.floor(elapsed / 60)).padStart(1, '0')}:{String(elapsed % 60).padStart(2, '0')}
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.18 }}
        >
          <QuizQuestion
            question={current.question}
            options={current.options}
            correctAnswer={current.correctAnswer}
            selected={selected}
            onSelect={selectAnswer}
          />

          {selected != null && (
            <motion.button
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={next}
              className="btn-solid mt-5 flex items-center gap-1.5 rounded-md px-5 py-2.5 text-sm font-medium hover:opacity-85 transition-opacity"
            >
              {pos + 1 < queue.length ? 'Next question' : 'See results'}
              <ArrowRight className="w-3.5 h-3.5" />
            </motion.button>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

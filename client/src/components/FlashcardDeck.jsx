import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Shuffle } from 'lucide-react';
import Flashcard from './Flashcard';

function shuffledOrder(count) {
  const arr = Array.from({ length: count }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function FlashcardDeck({ cards }) {
  const [order, setOrder] = useState(() => cards.map((_, i) => i));
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [direction, setDirection] = useState(1);
  const [ratings, setRatings] = useState({});

  const originalIndex = order[index];
  const current = useMemo(() => cards[originalIndex], [cards, originalIndex]);
  const knownCount = Object.values(ratings).filter((r) => r === 'known').length;

  function go(delta) {
    setDirection(delta);
    setFlipped(false);
    setIndex((i) => Math.max(0, Math.min(cards.length - 1, i + delta)));
  }

  function shuffle() {
    setOrder(shuffledOrder(cards.length));
    setIndex(0);
    setFlipped(false);
  }

  function rate(value) {
    setRatings((r) => ({ ...r, [originalIndex]: value }));
  }

  useEffect(() => {
    function onKeyDown(e) {
      const tag = e.target.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT') return;
      if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === ' ') {
        e.preventDefault();
        setFlipped((f) => !f);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, cards.length]);

  return (
    <div className="max-w-md mx-auto">
      <div className="relative h-64 overflow-hidden">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={index}
            custom={direction}
            initial={{ x: direction * 24, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: direction * -24, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-0"
          >
            <Flashcard
              question={current.question}
              answer={current.answer}
              flipped={flipped}
              onFlip={() => setFlipped((f) => !f)}
              rating={ratings[originalIndex] ?? null}
              onRate={rate}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-5 flex items-center justify-between">
        <button
          onClick={() => go(-1)}
          disabled={index === 0}
          className="p-2 rounded-md border border-paper-border dark:border-board-border disabled:opacity-30 text-ink dark:text-paper-bg hover:border-ink dark:hover:border-paper-bg transition-colors"
          aria-label="Previous card"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="font-mono text-sm text-ink/60 dark:text-paper-bg/60">
          {index + 1} / {cards.length}
        </div>

        <button
          onClick={() => go(1)}
          disabled={index === cards.length - 1}
          className="p-2 rounded-md border border-paper-border dark:border-board-border disabled:opacity-30 text-ink dark:text-paper-bg hover:border-ink dark:hover:border-paper-bg transition-colors"
          aria-label="Next card"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-ink/40 dark:text-paper-bg/40">
        <button onClick={shuffle} className="flex items-center gap-1.5 hover:text-ink dark:hover:text-paper-bg transition-colors">
          <Shuffle className="w-3.5 h-3.5" /> Shuffle
        </button>
        <span className="font-mono">{knownCount} / {cards.length} known</span>
      </div>

      <p className="mt-3 text-center text-[11px] text-ink/30 dark:text-paper-bg/30">
        &larr; &rarr; navigate &middot; space flip &middot; ? shortcuts
      </p>

      <div className="mt-4 h-1 rounded-full bg-paper-border dark:bg-board-border overflow-hidden">
        <motion.div
          className="h-full bg-ink dark:bg-paper-bg"
          animate={{ width: `${((index + 1) / cards.length) * 100}%` }}
          transition={{ duration: 0.25 }}
        />
      </div>
    </div>
  );
}

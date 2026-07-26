import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Shuffle, List, Eye, ThumbsUp } from 'lucide-react';
import Flashcard from './Flashcard';
import Modal from './Modal';

function shuffledOrder(count) {
  const arr = Array.from({ length: count }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const STATUS_META = {
  new: { label: 'New', dot: 'bg-status-new' },
  reviewing: { label: 'Reviewing', dot: 'bg-status-reviewing' },
  mastered: { label: 'Mastered', dot: 'bg-status-mastered' },
};

export default function FlashcardDeck({ cards }) {
  const [order, setOrder] = useState(() => cards.map((_, i) => i));
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [direction, setDirection] = useState(1);
  const [ratings, setRatings] = useState({});
  const [listOpen, setListOpen] = useState(false);

  const originalIndex = order[index];
  const current = useMemo(() => cards[originalIndex], [cards, originalIndex]);

  const counts = useMemo(() => {
    const c = { new: 0, reviewing: 0, mastered: 0 };
    cards.forEach((_, i) => {
      c[ratings[i] ?? 'new'] += 1;
    });
    return c;
  }, [cards, ratings]);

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

  function toggleFlip() {
    setFlipped((f) => {
      const next = !f;
      if (next && !ratings[originalIndex]) {
        setRatings((r) => ({ ...r, [originalIndex]: 'reviewing' }));
      }
      return next;
    });
  }

  function toggleMastered() {
    setRatings((r) => ({
      ...r,
      [originalIndex]: r[originalIndex] === 'mastered' ? 'reviewing' : 'mastered',
    }));
  }

  useEffect(() => {
    function onKeyDown(e) {
      const tag = e.target.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT') return;
      if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === ' ') {
        e.preventDefault();
        toggleFlip();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, cards.length, ratings]);

  return (
    <div className="max-w-sm sm:max-w-md lg:max-w-lg mx-auto">
      <div className="flex items-center justify-between mb-4 text-xs">
        {Object.entries(counts).map(([key, value]) => (
          <div key={key} className="flex items-center gap-1.5 text-ink/60 dark:text-paper-bg/60">
            <span className={`w-2 h-2 rounded-full ${STATUS_META[key].dot}`} />
            {STATUS_META[key].label}
            <span className="font-mono text-ink dark:text-paper-bg">{value}</span>
          </div>
        ))}
      </div>

      <div className="flex h-1.5 rounded-full overflow-hidden mb-5 bg-paper-border dark:bg-board-border">
        {Object.entries(counts).map(([key, value]) =>
          value > 0 ? (
            <motion.div
              key={key}
              className={STATUS_META[key].dot}
              animate={{ width: `${(value / cards.length) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          ) : null
        )}
      </div>

      <div className="relative h-72 sm:h-80 overflow-hidden">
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
            <Flashcard question={current.question} answer={current.answer} emoji={current.emoji} flipped={flipped} onFlip={toggleFlip} colorIndex={originalIndex} />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-5 flex items-center justify-between">
        <button
          onClick={() => go(-1)}
          disabled={index === 0}
          className="p-2 rounded-md border border-paper-border dark:border-board-border disabled:opacity-30 text-ink dark:text-paper-bg hover:border-accent transition-colors"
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
          className="p-2 rounded-md border border-paper-border dark:border-board-border disabled:opacity-30 text-ink dark:text-paper-bg hover:border-accent transition-colors"
          aria-label="Next card"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-6 flex items-center justify-center gap-4">
        <button
          onClick={() => setListOpen(true)}
          aria-label="View all cards"
          className="w-11 h-11 rounded-full border border-paper-border dark:border-board-border flex items-center justify-center text-ink dark:text-paper-bg hover:border-accent transition-colors"
        >
          <List className="w-4 h-4" />
        </button>
        <button
          onClick={shuffle}
          aria-label="Shuffle deck"
          className="w-11 h-11 rounded-full border border-paper-border dark:border-board-border flex items-center justify-center text-ink dark:text-paper-bg hover:border-accent transition-colors"
        >
          <Shuffle className="w-4 h-4" />
        </button>
        <button
          onClick={toggleFlip}
          aria-label="Flip card"
          className="w-14 h-14 rounded-full border border-paper-border dark:border-board-border flex items-center justify-center text-ink dark:text-paper-bg hover:border-accent transition-colors"
        >
          <Eye className="w-5 h-5" />
        </button>
        <button
          onClick={toggleMastered}
          aria-label="Mark as mastered"
          className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors ${
            ratings[originalIndex] === 'mastered'
              ? 'bg-status-mastered text-white'
              : 'border border-paper-border dark:border-board-border text-ink dark:text-paper-bg hover:border-accent'
          }`}
        >
          <ThumbsUp className="w-4 h-4" />
        </button>
      </div>

      <p className="mt-4 text-center text-[11px] text-ink/30 dark:text-paper-bg/30">
        &larr; &rarr; navigate &middot; space flip &middot; ? shortcuts
      </p>

      <Modal open={listOpen} onClose={() => setListOpen(false)} title={`${cards.length} cards`}>
        <ul className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {cards.map((card, i) => (
            <li key={i} className="flex items-center justify-between gap-3 text-sm py-1.5">
              <span className="text-ink/80 dark:text-paper-bg/80 truncate">{card.question}</span>
              <span className={`shrink-0 w-2 h-2 rounded-full ${STATUS_META[ratings[i] ?? 'new'].dot}`} />
            </li>
          ))}
        </ul>
      </Modal>
    </div>
  );
}

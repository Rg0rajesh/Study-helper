import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Shuffle, List, Volume2, X, Check, RotateCcw } from 'lucide-react';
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
  const [statuses, setStatuses] = useState({}); // { [cardIndex]: 'new' | 'reviewing' | 'mastered' }
  const [showListModal, setShowListModal] = useState(false);

  const originalIndex = order[index];
  const current = useMemo(() => cards[originalIndex], [cards, originalIndex]);

  // Compute stat counts
  const stats = useMemo(() => {
    let newCount = 0;
    let reviewingCount = 0;
    let masteredCount = 0;

    cards.forEach((_, i) => {
      const st = statuses[i] || 'new';
      if (st === 'mastered') masteredCount++;
      else if (st === 'reviewing') reviewingCount++;
      else newCount++;
    });

    return { newCount, reviewingCount, masteredCount };
  }, [cards, statuses]);

  function go(delta) {
    setDirection(delta);
    setFlipped(false);
    setIndex((i) => Math.max(0, Math.min(cards.length - 1, i + delta)));
  }

  function jumpToCard(orderIdx) {
    setDirection(orderIdx > index ? 1 : -1);
    setFlipped(false);
    setIndex(orderIdx);
    setShowListModal(false);
  }

  function shuffle() {
    setOrder(shuffledOrder(cards.length));
    setIndex(0);
    setFlipped(false);
  }

  function rate(value) {
    setStatuses((prev) => ({ ...prev, [originalIndex]: value }));
  }

  function readCurrentAloud() {
    if (!('speechSynthesis' in window) || !current) return;
    window.speechSynthesis.cancel();
    const text = flipped ? current.answer : current.question;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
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
  }, [index, cards.length]);

  return (
    <div className="max-w-xl mx-auto">
      {/* STAT ROW & STACKED PROGRESS BAR */}
      <div className="mb-6 rounded-xl p-4 border border-paper-border dark:border-board-border bg-paper-surface dark:bg-board-surface shadow-xs">
        <div className="flex items-center justify-between text-xs font-medium mb-2.5">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-status-new dark:text-gray-400">
              <span className="w-2 h-2 rounded-full bg-status-new" />
              New ({stats.newCount})
            </span>
            <span className="flex items-center gap-1.5 text-status-reviewing">
              <span className="w-2 h-2 rounded-full bg-status-reviewing" />
              Reviewing ({stats.reviewingCount})
            </span>
            <span className="flex items-center gap-1.5 text-status-mastered">
              <span className="w-2 h-2 rounded-full bg-status-mastered" />
              Mastered ({stats.masteredCount})
            </span>
          </div>
          <span className="font-mono text-ink/60 dark:text-paper-bg/60">
            {index + 1} / {cards.length}
          </span>
        </div>

        {/* Stacked Progress Bar */}
        <div className="h-2 rounded-full bg-gray-200 dark:bg-zinc-800 overflow-hidden flex">
          <motion.div
            className="h-full bg-status-mastered"
            animate={{ width: `${(stats.masteredCount / cards.length) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
          <motion.div
            className="h-full bg-status-reviewing"
            animate={{ width: `${(stats.reviewingCount / cards.length) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
          <motion.div
            className="h-full bg-status-new"
            animate={{ width: `${(stats.newCount / cards.length) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* FLASHCARD DISPLAY */}
      <div className="relative h-72 sm:h-80 overflow-visible">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={index}
            custom={direction}
            initial={{ x: direction * 40, opacity: 0, scale: 0.98 }}
            animate={{ x: 0, opacity: 1, scale: 1 }}
            exit={{ x: direction * -40, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="absolute inset-0"
          >
            <Flashcard
              question={current.question}
              answer={current.answer}
              flipped={flipped}
              onFlip={() => setFlipped((f) => !f)}
              status={statuses[originalIndex] || 'new'}
              onRate={rate}
              cardIndex={originalIndex}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* CIRCULAR ACTION BUTTONS & CONTROLS */}
      <div className="mt-8 flex items-center justify-between px-2">
        <button
          onClick={() => go(-1)}
          disabled={index === 0}
          className="w-11 h-11 rounded-full border border-paper-border dark:border-board-border bg-paper-surface dark:bg-board-surface flex items-center justify-center text-ink dark:text-paper-bg disabled:opacity-30 hover:scale-105 active:scale-95 transition-all shadow-xs"
          aria-label="Previous card"
          title="Previous card"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={shuffle}
            className="w-11 h-11 rounded-full border border-paper-border dark:border-board-border bg-paper-surface dark:bg-board-surface flex items-center justify-center text-ink dark:text-paper-bg hover:scale-105 active:scale-95 transition-all shadow-xs"
            title="Shuffle deck"
            aria-label="Shuffle deck"
          >
            <Shuffle className="w-4 h-4" />
          </button>

          <button
            onClick={readCurrentAloud}
            className="w-11 h-11 rounded-full border border-paper-border dark:border-board-border bg-paper-surface dark:bg-board-surface flex items-center justify-center text-ink dark:text-paper-bg hover:scale-105 active:scale-95 transition-all shadow-xs"
            title="Audio playback"
            aria-label="Audio playback"
          >
            <Volume2 className="w-4 h-4" />
          </button>

          <button
            onClick={() => setShowListModal(true)}
            className="w-11 h-11 rounded-full border border-paper-border dark:border-board-border bg-paper-surface dark:bg-board-surface flex items-center justify-center text-ink dark:text-paper-bg hover:scale-105 active:scale-95 transition-all shadow-xs"
            title="View all cards list"
            aria-label="View all cards list"
          >
            <List className="w-4 h-4" />
          </button>
        </div>

        <button
          onClick={() => go(1)}
          disabled={index === cards.length - 1}
          className="w-11 h-11 rounded-full border border-paper-border dark:border-board-border bg-paper-surface dark:bg-board-surface flex items-center justify-center text-ink dark:text-paper-bg disabled:opacity-30 hover:scale-105 active:scale-95 transition-all shadow-xs"
          aria-label="Next card"
          title="Next card"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <p className="mt-4 text-center text-xs text-ink/40 dark:text-paper-bg/40 font-mono">
        &larr; &rarr; navigate &middot; Space to flip &middot; Audio enabled
      </p>

      {/* CARD LIST MODAL */}
      <AnimatePresence>
        {showListModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-lg max-h-[80vh] flex flex-col rounded-2xl border border-paper-border dark:border-board-border bg-paper-surface dark:bg-board-surface shadow-2xl overflow-hidden"
            >
              {/* Modal Header */}
              <div className="p-4 sm:p-5 border-b border-paper-border dark:border-board-border flex items-center justify-between">
                <div>
                  <h3 className="font-display font-semibold text-lg text-ink dark:text-paper-bg">
                    Deck Overview ({cards.length} Cards)
                  </h3>
                  <p className="text-xs text-ink/60 dark:text-paper-bg/60">
                    Click any card to jump directly to it.
                  </p>
                </div>
                <button
                  onClick={() => setShowListModal(false)}
                  className="p-1.5 rounded-full hover:bg-paper-border dark:hover:bg-board-border transition-colors text-ink dark:text-paper-bg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Cards List */}
              <div className="p-4 sm:p-5 overflow-y-auto space-y-3 divide-y divide-paper-border dark:divide-board-border/40">
                {order.map((cardIdx, orderIdx) => {
                  const card = cards[cardIdx];
                  const st = statuses[cardIdx] || 'new';
                  const isCurrent = orderIdx === index;

                  return (
                    <button
                      key={cardIdx}
                      onClick={() => jumpToCard(orderIdx)}
                      className={`w-full pt-3 first:pt-0 flex items-start justify-between text-left group p-3 rounded-xl transition-all ${
                        isCurrent
                          ? 'bg-paper-border/60 dark:bg-board-border/60 border border-ink/20 dark:border-paper-bg/20'
                          : 'hover:bg-paper-border/30 dark:hover:bg-board-border/30'
                      }`}
                    >
                      <div className="flex-1 pr-3">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-xs font-bold text-ink dark:text-paper-bg">
                            #{orderIdx + 1}
                          </span>
                          <p className="font-medium text-sm text-ink dark:text-paper-bg line-clamp-1">
                            {card.question}
                          </p>
                        </div>
                        <p className="text-xs text-ink/60 dark:text-paper-bg/60 line-clamp-2 pl-6">
                          {card.answer}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 text-[10px] font-medium px-2 py-0.5 rounded-full capitalize ${
                          st === 'mastered'
                            ? 'bg-status-mastered text-white'
                            : st === 'reviewing'
                            ? 'bg-status-reviewing text-white'
                            : 'bg-status-new/20 text-status-new dark:text-gray-300'
                        }`}
                      >
                        {st}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

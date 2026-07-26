import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Check, RotateCcw, Volume2, VolumeX, Sparkles } from 'lucide-react';

const CARD_THEMES = [
  {
    frontBg: 'bg-gradient-to-br from-indigo-600 to-indigo-800 dark:from-indigo-900 dark:to-slate-900 text-white',
    backBg: 'bg-gradient-to-br from-indigo-900 to-slate-950 text-white',
    accent: 'bg-indigo-400/20 text-indigo-200 border-indigo-400/30',
    badge: 'bg-card-1 text-white',
  },
  {
    frontBg: 'bg-gradient-to-br from-teal-600 to-emerald-800 dark:from-teal-900 dark:to-slate-900 text-white',
    backBg: 'bg-gradient-to-br from-teal-900 to-slate-950 text-white',
    accent: 'bg-teal-400/20 text-teal-200 border-teal-400/30',
    badge: 'bg-card-2 text-white',
  },
  {
    frontBg: 'bg-gradient-to-br from-amber-600 to-orange-800 dark:from-amber-900 dark:to-slate-900 text-white',
    backBg: 'bg-gradient-to-br from-amber-900 to-slate-950 text-white',
    accent: 'bg-amber-400/20 text-amber-200 border-amber-400/30',
    badge: 'bg-card-3 text-white',
  },
  {
    frontBg: 'bg-gradient-to-br from-rose-600 to-pink-800 dark:from-rose-900 dark:to-slate-900 text-white',
    backBg: 'bg-gradient-to-br from-rose-900 to-slate-950 text-white',
    accent: 'bg-rose-400/20 text-rose-200 border-rose-400/30',
    badge: 'bg-card-4 text-white',
  },
];

export default function Flashcard({
  question,
  answer,
  flipped,
  onFlip,
  status = 'new', // new | reviewing | mastered
  onRate,
  cardIndex = 0,
}) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const theme = CARD_THEMES[cardIndex % CARD_THEMES.length];

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function speak(e) {
    e.stopPropagation();
    if (!('speechSynthesis' in window)) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const textToSpeak = flipped ? answer : question;
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.rate = 0.95;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }

  function rate(value, e) {
    e.stopPropagation();
    onRate(value);
  }

  return (
    <div className="[perspective:1200px] w-full h-72 sm:h-80">
      <motion.div
        className="relative w-full h-full cursor-pointer [transform-style:preserve-3d] shadow-lg rounded-2xl"
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
        onClick={onFlip}
        role="button"
        tabIndex={0}
        aria-label="Flip flashcard"
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onFlip()}
      >
        {/* FRONT FACE */}
        <div
          className={`absolute inset-0 [backface-visibility:hidden] rounded-2xl p-6 sm:p-8 flex flex-col justify-between border border-white/10 ${theme.frontBg}`}
        >
          {/* Header Bar */}
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-white/15 backdrop-blur-md border border-white/20">
              <Sparkles className="w-3.5 h-3.5" />
              Card {cardIndex + 1}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={speak}
                title="Read card aloud"
                aria-label="Read card aloud"
                className={`p-2 rounded-full backdrop-blur-md transition-all ${
                  isSpeaking
                    ? 'bg-white text-slate-900 shadow-md scale-110'
                    : 'bg-white/15 hover:bg-white/25 text-white border border-white/20'
                }`}
              >
                {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              {status !== 'new' && (
                <span
                  className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full capitalize shadow-sm border border-white/20 ${
                    status === 'mastered' ? 'bg-status-mastered text-white' : 'bg-status-reviewing text-white'
                  }`}
                >
                  {status}
                </span>
              )}
            </div>
          </div>

          {/* Question Text */}
          <div className="my-auto py-4 text-center">
            <p className="font-display text-xl sm:text-2xl font-semibold leading-relaxed tracking-tight">
              {question}
            </p>
          </div>

          {/* Footer Hint */}
          <div className="text-center">
            <span className="text-xs opacity-75 font-mono">Click or press Space to flip</span>
          </div>
        </div>

        {/* BACK FACE */}
        <div
          className={`absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)] rounded-2xl p-6 sm:p-8 flex flex-col justify-between border border-white/10 ${theme.backBg}`}
        >
          {/* Header Bar */}
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-mono font-medium bg-white/15 backdrop-blur-md border border-white/20">
              Answer
            </span>

            <button
              type="button"
              onClick={speak}
              title="Read answer aloud"
              aria-label="Read answer aloud"
              className={`p-2 rounded-full backdrop-blur-md transition-all ${
                isSpeaking
                  ? 'bg-white text-slate-900 shadow-md scale-110'
                  : 'bg-white/15 hover:bg-white/25 text-white border border-white/20'
              }`}
            >
              {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>

          {/* Answer Text */}
          <div className="my-auto py-4 text-center overflow-y-auto max-h-44 scrollbar-thin">
            <p className="text-lg sm:text-xl font-medium leading-relaxed opacity-95">{answer}</p>
          </div>

          {/* Action Ratings */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={(e) => rate('reviewing', e)}
              className={`flex-1 flex items-center justify-center gap-1.5 rounded-xl py-2.5 px-3 text-xs font-medium backdrop-blur-md border transition-all ${
                status === 'reviewing'
                  ? 'bg-status-reviewing text-white border-white/40 ring-2 ring-amber-400/50 shadow-md'
                  : 'bg-white/10 hover:bg-white/20 border-white/20 text-white'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" /> Still learning
            </button>

            <button
              type="button"
              onClick={(e) => rate('mastered', e)}
              className={`flex-1 flex items-center justify-center gap-1.5 rounded-xl py-2.5 px-3 text-xs font-medium backdrop-blur-md border transition-all ${
                status === 'mastered'
                  ? 'bg-status-mastered text-white border-white/40 ring-2 ring-emerald-400/50 shadow-md'
                  : 'bg-white/10 hover:bg-white/20 border-white/20 text-white'
              }`}
            >
              <Check className="w-3.5 h-3.5" /> Know it
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

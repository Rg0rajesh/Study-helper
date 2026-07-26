import { motion } from 'framer-motion';
import { Volume2 } from 'lucide-react';

const PALETTE = ['bg-card-1', 'bg-card-2', 'bg-card-3', 'bg-card-4'];

function speak(text) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.95;
  window.speechSynthesis.speak(utterance);
}

export default function Flashcard({ question, answer, emoji, flipped, onFlip, colorIndex = 0 }) {
  const bgClass = PALETTE[colorIndex % PALETTE.length];

  return (
    <div className="[perspective:1200px] w-full h-72 sm:h-80">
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
        <div className={`absolute inset-0 [backface-visibility:hidden] rounded-3xl ${bgClass} flex flex-col items-center justify-center px-8 text-center shadow-lg shadow-ink/10`}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              speak(question);
            }}
            aria-label="Read question aloud"
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/15 flex items-center justify-center text-white hover:bg-white/25 transition-colors"
          >
            <Volume2 className="w-4 h-4" />
          </button>
          <div className="w-14 h-14 rounded-full bg-white/15 flex items-center justify-center text-2xl mb-3">
            {emoji || '📖'}
          </div>
          <p className="font-display text-2xl font-semibold text-white leading-snug">{question}</p>
          <p className="mt-2 text-xs uppercase tracking-wide text-white/60">Tap to reveal answer</p>
        </div>

        <div className={`absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)] rounded-3xl ${bgClass} brightness-[0.82] flex flex-col items-center justify-center px-8 text-center shadow-lg shadow-ink/10`}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              speak(answer);
            }}
            aria-label="Read answer aloud"
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/15 flex items-center justify-center text-white hover:bg-white/25 transition-colors"
          >
            <Volume2 className="w-4 h-4" />
          </button>
          <p className="text-lg text-white leading-relaxed">{answer}</p>
        </div>
      </motion.div>
    </div>
  );
}

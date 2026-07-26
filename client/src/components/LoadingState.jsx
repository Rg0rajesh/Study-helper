import { motion } from 'framer-motion';

function SkeletonLine({ width = '100%' }) {
  return <div className="skeleton animate-shimmer h-3 rounded" style={{ width }} />;
}

export default function LoadingState({ isSlow }) {
  return (
    <div role="status" aria-live="polite">
      <div className="rounded-lg border border-paper-border dark:border-board-border p-6 space-y-3">
        <SkeletonLine width="55%" />
        <SkeletonLine width="90%" />
        <SkeletonLine width="80%" />
        <SkeletonLine width="65%" />
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mt-4 text-center text-sm text-ink/50 dark:text-paper-bg/50"
      >
        {isSlow
          ? 'Still going — longer notes take a bit more time to work through.'
          : 'Reading your notes and drafting flashcards, quiz, and a summary.'}
      </motion.p>
    </div>
  );
}

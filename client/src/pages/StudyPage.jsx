import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileQuestion, RotateCcw, FileJson } from 'lucide-react';
import toast from 'react-hot-toast';
import Tabs from '../components/Tabs';
import FlashcardDeck from '../components/FlashcardDeck';
import QuizView from '../components/QuizView';
import SummaryView from '../components/SummaryView';

const TABS = [
  { id: 'flashcards', label: 'Flashcards' },
  { id: 'quiz', label: 'Quiz' },
  { id: 'summary', label: 'Summary' },
];

export default function StudyPage({ studySet }) {
  const [tab, setTab] = useState('flashcards');

  function exportJson() {
    const blob = new Blob([JSON.stringify(studySet, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${studySet.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported study-set.json');
  }

  if (!studySet) {
    return (
      <div className="max-w-md mx-auto px-5 py-20 text-center">
        <FileQuestion className="w-8 h-8 text-ink/30 dark:text-paper-bg/30 mx-auto" />
        <p className="mt-4 font-display text-lg font-medium text-ink dark:text-paper-bg">Nothing to study yet</p>
        <p className="mt-1 text-sm text-ink/60 dark:text-paper-bg/60">
          Refreshing this page clears the in-memory set. Generate a new one to continue.
        </p>
        <Link
          to="/"
          className="mt-5 inline-block rounded-md btn-solid px-4 py-2 text-sm font-medium hover:opacity-85 transition-opacity"
        >
          Generate a study set
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-5 sm:px-8 lg:px-10 py-8 sm:py-10">
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="flex items-center justify-center gap-2 mb-1"
      >
        <h1 className="text-center font-display text-2xl font-medium text-ink dark:text-paper-bg">
          {studySet.title}
        </h1>
      </motion.div>

      <div className="flex items-center justify-center gap-4 mb-1">
        <Link
          to="/"
          className="flex items-center gap-1 text-xs text-ink/40 dark:text-paper-bg/40 hover:text-ink dark:hover:text-paper-bg transition-colors"
        >
          <RotateCcw className="w-3 h-3" /> New study set
        </Link>
        <button
          onClick={exportJson}
          className="flex items-center gap-1 text-xs text-ink/40 dark:text-paper-bg/40 hover:text-ink dark:hover:text-paper-bg transition-colors"
        >
          <FileJson className="w-3 h-3" /> Export JSON
        </button>
      </div>

      <Tabs tabs={TABS} active={tab} onChange={setTab} />
      {tab === 'flashcards' && <FlashcardDeck cards={studySet.flashcards} />}
      {tab === 'quiz' && <QuizView quiz={studySet.quiz} />}
      {tab === 'summary' && <SummaryView title={studySet.title} summary={studySet.summary} />}
    </div>
  );
}

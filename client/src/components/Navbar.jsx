import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon, NotebookPen, Keyboard } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import ShortcutsModal from './ShortcutsModal';

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(e) {
      const tag = e.target.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT') return;
      if (e.key === '?') setShortcutsOpen(true);
      if (e.key === 'Escape') setShortcutsOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <header className="border-b border-paper-border dark:border-board-border">
      <div className="max-w-3xl mx-auto px-5 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 text-ink dark:text-paper-bg">
          <span className="w-8 h-8 rounded-full bg-accent flex items-center justify-center">
            <NotebookPen className="w-4 h-4 text-white" strokeWidth={1.75} />
          </span>
          <span className="font-display text-lg tracking-tight">ChaduvuMate</span>
        </Link>
        <button
          onClick={toggleTheme}
          className="flex items-center gap-1.5 text-sm text-ink/70 dark:text-paper-bg/70 hover:text-accent transition-colors"
          aria-label="Toggle theme"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={theme}
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="inline-flex"
            >
              {theme === 'board' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </motion.span>
          </AnimatePresence>
          {theme === 'board' ? 'Light' : 'Dark'}
        </button>
        <button
          onClick={() => setShortcutsOpen(true)}
          className="ml-3 text-ink/40 dark:text-paper-bg/40 hover:text-accent transition-colors"
          aria-label="Keyboard shortcuts"
        >
          <Keyboard className="w-4 h-4" />
        </button>
      </div>
      <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
    </header>
  );
}

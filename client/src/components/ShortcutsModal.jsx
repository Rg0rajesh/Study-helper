import Modal from './Modal';

const SHORTCUTS = [
  { keys: '←  →', action: 'Move between flashcards' },
  { keys: 'Space', action: 'Flip the current flashcard' },
  { keys: '?', action: 'Open this list' },
  { keys: 'Esc', action: 'Close a dialog' },
];

export default function ShortcutsModal({ open, onClose }) {
  return (
    <Modal open={open} onClose={onClose} title="Keyboard shortcuts">
      <ul className="space-y-2.5">
        {SHORTCUTS.map((s) => (
          <li key={s.keys} className="flex items-center justify-between text-sm">
            <span className="text-ink/70 dark:text-paper-bg/70">{s.action}</span>
            <kbd className="font-mono text-xs px-2 py-1 rounded border border-paper-border dark:border-board-border text-ink dark:text-paper-bg">
              {s.keys}
            </kbd>
          </li>
        ))}
      </ul>
    </Modal>
  );
}

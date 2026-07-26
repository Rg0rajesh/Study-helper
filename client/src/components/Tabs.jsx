import { motion } from 'framer-motion';

export default function Tabs({ tabs, active, onChange }) {
  return (
    <div className="flex justify-center mb-8">
      <div className="relative inline-flex rounded-full border border-paper-border dark:border-board-border p-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={`relative z-10 px-4 py-1.5 text-sm rounded-full transition-colors ${
              active === tab.id
                ? 'text-paper-bg dark:text-ink'
                : 'text-ink/50 dark:text-paper-bg/50 hover:text-ink dark:hover:text-paper-bg'
            }`}
          >
            {tab.label}
            {active === tab.id && (
              <motion.div
                layoutId="tab-pill"
                className="absolute inset-0 -z-10 rounded-full bg-ink dark:bg-paper-bg"
                transition={{ type: 'spring', stiffness: 500, damping: 35 }}
              />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

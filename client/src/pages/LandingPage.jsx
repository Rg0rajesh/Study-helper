import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Layers, ListChecks, FileText, ArrowRight } from 'lucide-react';

const FEATURES = [
  {
    icon: Layers,
    color: 'bg-card-1',
    title: 'Flashcards',
    body: 'Flip through 8 cards, mark what you know, hear each one read aloud.',
  },
  {
    icon: ListChecks,
    color: 'bg-card-2',
    title: 'Quiz',
    body: 'Five multiple-choice questions, instant feedback, retry only what you missed.',
  },
  {
    icon: FileText,
    color: 'bg-card-3',
    title: 'Summary',
    body: 'A short recap you can copy, download, or export alongside the full set.',
  },
];

function MiniCardStack() {
  const tilts = [-8, 0, 8];
  const colors = ['bg-card-2', 'bg-card-1', 'bg-card-3'];
  return (
    <div className="relative h-56 w-full flex items-center justify-center">
      {tilts.map((tilt, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 20, rotate: tilt }}
          animate={{ opacity: 1, y: 0, rotate: tilt }}
          transition={{ delay: i * 0.1, duration: 0.4, ease: 'easeOut' }}
          className={`absolute w-40 h-52 rounded-2xl ${colors[i]} shadow-xl shadow-ink/10 flex items-end p-4`}
          style={{ zIndex: i === 1 ? 10 : 1 }}
        >
          <div className="w-full h-2 rounded-full bg-white/30" />
        </motion.div>
      ))}
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="px-5 sm:px-8">
      <section className="max-w-2xl mx-auto pt-16 sm:pt-24 pb-12 text-center">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <MiniCardStack />
          <h1 className="mt-8 font-display text-3xl sm:text-4xl font-semibold text-ink dark:text-paper-bg leading-tight">
            Turn your notes into a study set you can actually use
          </h1>
          <p className="mt-4 text-ink/60 dark:text-paper-bg/60 max-w-md mx-auto">
            Paste a paragraph, a chapter, or just a topic. Get flashcards, a quiz, and a summary back in seconds.
          </p>
          <Link
            to="/generate"
            className="btn-gradient mt-7 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium shadow-lg shadow-accent/25 hover:opacity-90 transition-opacity"
          >
            Start studying <ArrowRight className="w-4 h-4" />
          </Link>
          <p className="mt-3 text-xs text-ink/40 dark:text-paper-bg/40">No signup &middot; Free while in mock mode</p>
        </motion.div>
      </section>

      <section className="max-w-3xl mx-auto pb-20">
        <div className="grid sm:grid-cols-3 gap-4">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.08, duration: 0.35 }}
              className="rounded-xl border border-paper-border dark:border-board-border bg-paper-surface dark:bg-board-surface p-5"
            >
              <div className={`w-9 h-9 rounded-full ${f.color} flex items-center justify-center mb-3`}>
                <f.icon className="w-4 h-4 text-white" />
              </div>
              <p className="font-display font-medium text-ink dark:text-paper-bg">{f.title}</p>
              <p className="mt-1 text-sm text-ink/60 dark:text-paper-bg/60">{f.body}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="max-w-2xl mx-auto pb-24 text-center">
        <div className="rounded-2xl bg-accent/5 dark:bg-accent/10 border border-accent/20 px-8 py-10">
          <p className="font-display text-xl font-medium text-ink dark:text-paper-bg">Ready to study smarter?</p>
          <p className="mt-1 text-sm text-ink/60 dark:text-paper-bg/60">It takes about as long to generate as it does to read this sentence.</p>
          <Link
            to="/generate"
            className="btn-gradient mt-5 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium hover:opacity-90 transition-opacity"
          >
            Get started <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}

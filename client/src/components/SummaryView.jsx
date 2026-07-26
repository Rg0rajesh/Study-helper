import { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Download, Check } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SummaryView({ title, summary }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(summary);
    setCopied(true);
    toast.success('Summary copied');
    setTimeout(() => setCopied(false), 1500);
  }

  function handleDownload() {
    const blob = new Blob([`${title}\n\n${summary}`], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-summary.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Downloaded');
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-md mx-auto"
    >
      <div className="rounded-lg border border-paper-border dark:border-board-border bg-paper-surface dark:bg-board-surface p-6">
        <p className="font-display text-lg font-medium text-ink dark:text-paper-bg mb-2">{title}</p>
        <p className="text-sm leading-relaxed text-ink/80 dark:text-paper-bg/80">{summary}</p>
      </div>

      <div className="mt-4 flex gap-3">
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 rounded-md border border-paper-border dark:border-board-border px-4 py-2 text-sm text-ink dark:text-paper-bg hover:border-ink dark:hover:border-paper-bg transition"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-ink dark:text-paper-bg" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
        <button
          onClick={handleDownload}
          className="flex items-center gap-1.5 rounded-md border border-paper-border dark:border-board-border px-4 py-2 text-sm text-ink dark:text-paper-bg hover:border-ink dark:hover:border-paper-bg transition"
        >
          <Download className="w-3.5 h-3.5" /> Download
        </button>
      </div>
    </motion.div>
  );
}

import { TriangleAlert, RefreshCw, Pencil } from 'lucide-react';

const COPY_BY_CODE = {
  VALIDATION_ERROR: {
    title: "That input needs a bit more",
    body: 'Add a few more sentences of notes or a clearer topic, then try again.',
    showRetry: false,
  },
  RATE_LIMITED: {
    title: 'Gemini is rate-limited right now',
    body: "The free tier caps requests per minute. Wait about a minute and retry.",
    showRetry: true,
  },
  TIMEOUT: {
    title: 'That took too long',
    body: "The model didn't respond in time. This usually clears up on retry.",
    showRetry: true,
  },
  NETWORK_ERROR: {
    title: "Can't reach the server",
    body: 'Check your connection, or confirm the API server is running.',
    showRetry: true,
  },
  MALFORMED_RESPONSE: {
    title: "The model's output didn't hold up",
    body: "Gemini returned something we couldn't parse, even after asking it to fix itself. Try rephrasing your notes.",
    showRetry: true,
  },
  UPSTREAM_ERROR: {
    title: 'Gemini had an issue',
    body: 'The request reached Gemini but it returned an error. Retrying usually works.',
    showRetry: true,
  },
  CONFIG_ERROR: {
    title: 'Server is missing an API key',
    body: "GEMINI_API_KEY isn't set. Add it to server/.env and restart the server.",
    showRetry: false,
  },
  SERVER_ERROR: {
    title: 'Something broke on our end',
    body: 'An unexpected error occurred. Retrying is worth a shot.',
    showRetry: true,
  },
};

export default function ErrorState({ code, onRetry, onEdit }) {
  const copy = COPY_BY_CODE[code] ?? COPY_BY_CODE.SERVER_ERROR;

  return (
    <div className="flex flex-col items-center text-center py-16 px-6">
      <div className="w-10 h-10 rounded-full border border-ink/20 dark:border-paper-bg/20 flex items-center justify-center">
        <TriangleAlert className="w-5 h-5 text-ink dark:text-paper-bg" />
      </div>
      <p className="mt-4 font-display text-lg font-medium text-ink dark:text-paper-bg">{copy.title}</p>
      <p className="mt-1 max-w-sm text-sm text-ink/60 dark:text-paper-bg/60">{copy.body}</p>
      <div className="mt-6 flex gap-3">
        {copy.showRetry && (
          <button
            onClick={onRetry}
            className="btn-solid flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-medium hover:opacity-85 transition-opacity"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        )}
        <button
          onClick={onEdit}
          className="flex items-center gap-1.5 rounded-md border border-paper-border dark:border-board-border px-4 py-2 text-sm text-ink dark:text-paper-bg hover:border-ink dark:hover:border-paper-bg transition-colors"
        >
          <Pencil className="w-3.5 h-3.5" /> Edit notes
        </button>
      </div>
    </div>
  );
}

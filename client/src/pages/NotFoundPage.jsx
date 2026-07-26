import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="max-w-md mx-auto px-5 py-24 text-center">
      <p className="font-display text-4xl text-ink dark:text-paper-bg">404</p>
      <p className="mt-2 text-sm text-ink/60 dark:text-paper-bg/60">This page doesn't exist.</p>
      <Link to="/" className="mt-5 inline-block text-sm text-chalk hover:underline">
        Back to Study Assistant
      </Link>
    </div>
  );
}

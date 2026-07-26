export default function BackgroundBlobs() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-card-3/25 dark:bg-card-3/10 blur-3xl" />
      <div className="absolute top-1/3 -right-32 w-96 h-96 rounded-full bg-card-2/20 dark:bg-card-2/10 blur-3xl" />
      <div className="absolute -bottom-32 left-1/4 w-80 h-80 rounded-full bg-accent/15 dark:bg-accent/10 blur-3xl" />
    </div>
  );
}

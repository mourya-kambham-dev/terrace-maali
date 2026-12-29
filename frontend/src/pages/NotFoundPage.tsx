import { Link } from 'react-router-dom';
import { MaterialIcon } from '../components/MaterialIcon';

export function NotFoundPage() {
  return (
    <main className="min-h-[75dvh] flex items-center justify-center px-5 py-14 bg-bg text-main">
      <div className="max-w-md w-full rounded-2xl bg-surface border border-border p-7 text-center flex flex-col items-center gap-4 shadow-soft">
        <div className="w-12 h-12 rounded-2xl bg-raised border border-border flex items-center justify-center">
          <MaterialIcon name="explore_off" size={24} className="text-primary" />
        </div>
        <span className="font-mono text-[11px] uppercase tracking-wider text-text-muted">
          404 · Page Not Found
        </span>
        <h1 className="font-display text-[26px] font-extrabold leading-tight">
          This corner of the terrace is empty
        </h1>
        <p className="font-body text-[14px] text-text-muted">
          The page you&apos;re looking for doesn&apos;t exist or has moved.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <Link
            to="/"
            className="min-h-[42px] px-4 py-2 rounded-xl bg-btn-primary-bg text-btn-primary-text font-label text-[13.5px] font-semibold inline-flex items-center gap-1.5 hover:bg-btn-primary-hover transition-colors"
          >
            Back to Home
          </Link>
          <Link
            to="/planner"
            className="min-h-[42px] px-4 py-2 rounded-xl border border-border bg-raised text-main font-label text-[13.5px] font-semibold inline-flex items-center gap-1.5 hover:border-selected-border transition-colors"
          >
            Open Planner
          </Link>
        </div>
      </div>
    </main>
  );
}

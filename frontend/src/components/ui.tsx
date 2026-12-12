import { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, useEffect, useId } from 'react';

export const button = {
  primary:
    'rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper transition hover:bg-accent disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-500',
  secondary:
    'rounded-full border border-stone-300 px-4 py-2 text-sm font-semibold transition hover:border-ink',
  danger:
    'rounded-full bg-red-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-800 disabled:opacity-60',
};

const control =
  'mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/30';
const caption = 'block text-xs font-semibold uppercase tracking-wider text-stone-500';

export function Field({ label, ...props }: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={caption}>{label}</label>
      <input id={id} className={control} {...props} />
    </div>
  );
}

export function Select({ label, children, ...props }: { label: string } & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={caption}>{label}</label>
      <select id={id} className={`${control} capitalize`} {...props}>{children}</select>
    </div>
  );
}

export const ErrorNote = ({ message }: { message: string }) =>
  message ? (
    <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-800">{message}</p>
  ) : null;

export const Toast = ({ message }: { message: string }) =>
  message ? (
    <div role="status" className="fixed inset-x-4 bottom-4 z-30 mx-auto max-w-md rounded-full bg-emerald-700 px-5 py-3 text-center text-sm font-semibold text-white shadow-xl">
      {message}
    </div>
  ) : null;

export const Loading = () => <p className="py-16 text-center text-stone-500">Loading…</p>;

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const id = useId();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-20 flex items-end justify-center overflow-y-auto bg-ink/60 p-4 sm:items-center">
      <div role="dialog" aria-modal="true" aria-labelledby={id} className="max-h-full w-full max-w-lg overflow-y-auto rounded-3xl bg-paper p-6 shadow-2xl">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 id={id} className="font-display text-2xl font-bold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-2xl leading-none text-stone-400 hover:text-ink">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

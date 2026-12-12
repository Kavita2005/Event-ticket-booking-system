import { ReactNode, useId } from 'react';
import type { Category, Event } from '../api/client';
import { money, plural } from '../lib/format';

const THEMES: Record<Category, string> = {
  concert: 'from-fuchsia-600 to-rose-500',
  conference: 'from-sky-700 to-cyan-500',
  sports: 'from-emerald-700 to-lime-500',
  theatre: 'from-violet-800 to-indigo-500',
  other: 'from-amber-600 to-orange-500',
};

/** A ticket stub: a coloured date block, a perforation, then the details. */
export function EventCard({ event, children }: { event: Event; children: ReactNode }) {
  const titleId = useId();
  const date = new Date(event.startsAt);
  const seats = event.seatsAvailable;

  return (
    <article aria-labelledby={titleId} className="flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-stone-200 transition hover:-translate-y-1 hover:shadow-xl">
      <div className={`flex items-end justify-between bg-gradient-to-br ${THEMES[event.category]} p-5 text-white`}>
        <p className="font-display leading-none">
          <span className="block text-5xl font-extrabold">{date.getDate()}</span>
          <span className="text-sm font-semibold uppercase tracking-widest">
            {date.toLocaleString('en-IN', { month: 'short', year: 'numeric' })}
          </span>
        </p>
        <p className="text-right text-xs font-semibold uppercase tracking-widest">
          {event.category}
          <span className="mt-1 block text-sm normal-case tracking-normal">
            {date.toLocaleString('en-IN', { weekday: 'short', hour: 'numeric', minute: '2-digit' })}
          </span>
        </p>
      </div>
      <div className="perforation" />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <h3 id={titleId} className="font-display text-xl font-bold leading-tight">{event.name}</h3>
          <p className="text-sm text-stone-500">{event.venue}</p>
          <p className="mt-1 font-mono text-xs text-stone-400">{event.code}</p>
        </div>
        <div className="mt-auto flex items-baseline justify-between">
          <p className="font-display text-2xl font-bold">{money(event.ticketPrice)}</p>
          <p className={`text-sm font-semibold ${seats <= 10 ? 'text-accent' : 'text-stone-500'}`}>
            {seats === 0 ? 'No seats left' : `${plural(seats, 'seat')} left`}
          </p>
        </div>
        {children}
      </div>
    </article>
  );
}

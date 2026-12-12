import { useState } from 'react';
import type { Event } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { BookDialog } from '../components/BookDialog';
import { EventCard } from '../components/EventCard';
import { SearchFilters } from '../components/SearchFilters';
import { button, ErrorNote, Loading, Toast } from '../components/ui';
import { hasStarted, plural } from '../lib/format';
import { useLoad, useNow, useToast } from '../lib/hooks';

export function EventsPage() {
  const { api } = useAuth();
  const [query, setQuery] = useState<Record<string, string> | null>(null);
  const { data: events, error, reload } = useLoad(
    () => (query ? api.searchEvents(query) : api.listEvents()),
    [query],
  );
  const [selected, setSelected] = useState<Event | null>(null);
  const [toast, setToast] = useToast();
  const now = useNow();

  function booked(tickets: number) {
    setSelected(null);
    setToast(`Booked ${plural(tickets, 'ticket')}. See you there!`);
    reload();
  }

  return (
    <>
      <h1 className="mb-1 font-display text-4xl font-extrabold sm:text-5xl">Upcoming events</h1>
      <p className="mb-6 text-stone-500">Find something worth leaving the house for.</p>
      <SearchFilters onSearch={setQuery} />
      <ErrorNote message={error} />
      {!events && !error && <Loading />}
      {events?.length === 0 && (
        <p className="py-16 text-center text-stone-500">
          {query ? 'No events match your filters.' : 'No upcoming events yet.'}
        </p>
      )}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {events?.map((event) => {
          const started = hasStarted(event.startsAt, now);
          const soldOut = event.seatsAvailable === 0;
          return (
            <EventCard key={event.id} event={event}>
              <button className={button.primary} disabled={started || soldOut} onClick={() => setSelected(event)}>
                {started ? 'Started' : soldOut ? 'Sold out' : 'Book'}
              </button>
            </EventCard>
          );
        })}
      </div>
      {selected && <BookDialog event={selected} onClose={() => setSelected(null)} onBooked={booked} />}
      <Toast message={toast} />
    </>
  );
}

import { useState } from 'react';
import type { Event } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { dateTime, money } from '../lib/format';
import { button, ErrorNote, Field, Modal } from './ui';
import { useSubmit } from './useSubmit';

interface Props {
  event: Event;
  onClose: () => void;
  onBooked: (tickets: number) => void;
}

export function BookDialog({ event, onClose, onBooked }: Props) {
  const { api } = useAuth();
  const [tickets, setTickets] = useState('1');
  const count = Number(tickets);
  const { submit, pending, error } = useSubmit(async () => {
    await api.book(event.id, count);
    onBooked(count);
  });

  return (
    <Modal title={event.name} onClose={onClose}>
      <p className="mb-4 text-sm text-stone-500">{event.venue} · {dateTime(event.startsAt)}</p>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Tickets" type="number" min={1} max={event.seatsAvailable} step={1} required autoFocus
          value={tickets} onChange={(e) => setTickets(e.target.value)} />
        <p className="flex items-baseline justify-between border-t border-dashed border-stone-300 pt-3">
          <span className="text-stone-500">Total</span>
          <span className="font-display text-3xl font-bold">{money(Math.max(count, 0) * event.ticketPrice)}</span>
        </p>
        <ErrorNote message={error} />
        <button className={`${button.primary} w-full`} disabled={pending}>Confirm booking</button>
      </form>
    </Modal>
  );
}

import { useState } from 'react';
import { CATEGORIES, Category, Event, EventInput } from '../api/client';
import { toLocalInput } from '../lib/format';
import { button, ErrorNote, Field, Select } from './ui';
import { useSubmit } from './useSubmit';

interface Props {
  /** When given, the form edits this event; seats are then managed via "Add seats". */
  event?: Event;
  onSave: (input: Partial<EventInput>) => Promise<void>;
}

export function EventForm({ event, onSave }: Props) {
  const [values, setValues] = useState({
    code: event?.code ?? '',
    name: event?.name ?? '',
    venue: event?.venue ?? '',
    category: event?.category ?? ('concert' as Category),
    startsAt: event ? toLocalInput(event.startsAt) : '',
    ticketPrice: event ? String(event.ticketPrice) : '',
    seats: '',
  });
  const bind = (key: keyof typeof values) => ({
    required: true,
    value: values[key],
    onChange: (e: { target: { value: string } }) => setValues({ ...values, [key]: e.target.value }),
  });

  const { submit, pending, error } = useSubmit(async () => {
    const { seats, ...rest } = values;
    await onSave({
      ...rest,
      startsAt: new Date(rest.startsAt).toISOString(),
      ticketPrice: Number(rest.ticketPrice),
      ...(event ? {} : { seatsAvailable: Number(seats) }),
    });
  });

  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
      <Field label="Event code" {...bind('code')} />
      <Select label="Category" {...bind('category')}>
        {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
      </Select>
      <div className="sm:col-span-2"><Field label="Name" {...bind('name')} /></div>
      <div className="sm:col-span-2"><Field label="Venue" {...bind('venue')} /></div>
      <Field label="Date and time" type="datetime-local" {...bind('startsAt')} />
      <Field label="Ticket price (₹)" type="number" min={0} step="0.01" {...bind('ticketPrice')} />
      {!event && <Field label="Seats" type="number" min={0} step={1} {...bind('seats')} />}
      <div className="space-y-3 sm:col-span-2">
        <ErrorNote message={error} />
        <button className={`${button.primary} w-full`} disabled={pending}>Save event</button>
      </div>
    </form>
  );
}

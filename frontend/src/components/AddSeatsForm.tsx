import { useState } from 'react';
import { button, ErrorNote, Field } from './ui';
import { useSubmit } from './useSubmit';

export function AddSeatsForm({ onAdd }: { onAdd: (seats: number) => Promise<void> }) {
  const [seats, setSeats] = useState('');
  const { submit, pending, error } = useSubmit(() => onAdd(Number(seats)));

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Seats to add" type="number" min={1} step={1} required autoFocus value={seats} onChange={(e) => setSeats(e.target.value)} />
      <ErrorNote message={error} />
      <button className={`${button.primary} w-full`} disabled={pending}>Add seats</button>
    </form>
  );
}

import { useState } from 'react';
import type { Event, EventInput } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { AddSeatsForm } from '../components/AddSeatsForm';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EventForm } from '../components/EventForm';
import { button, ErrorNote, Loading, Modal, Toast } from '../components/ui';
import { dateTime, money, plural } from '../lib/format';
import { useLoad, useToast } from '../lib/hooks';

type Dialog =
  | { kind: 'create' }
  | { kind: 'edit' | 'seats' | 'delete'; event: Event }
  | null;

export function AdminPage() {
  const { api } = useAuth();
  const { data: events, error, reload } = useLoad(api.listEvents, []);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [toast, setToast] = useToast();
  const close = () => setDialog(null);

  /** Every change ends the same way: close, confirm and refresh. */
  async function apply(change: Promise<unknown>, message: string) {
    await change;
    close();
    setToast(message);
    reload();
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-4xl font-extrabold">Manage events</h1>
        <button className={button.primary} onClick={() => setDialog({ kind: 'create' })}>Add event</button>
      </div>
      <ErrorNote message={error} />
      {!events && !error && <Loading />}
      <ul className="divide-y divide-stone-200 rounded-3xl bg-white shadow-sm ring-1 ring-stone-200">
        {events?.map((event) => (
          <li key={event.id} className="flex flex-col gap-3 p-5 md:flex-row md:items-center">
            <div className="flex-1">
              <p className="font-display text-lg font-bold">{event.name}</p>
              <p className="text-sm text-stone-500">{event.code} · {event.venue} · {dateTime(event.startsAt)}</p>
              <p className="text-sm text-stone-500">{money(event.ticketPrice)} · {plural(event.seatsAvailable, 'seat')} available</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button className={button.secondary} aria-label={`Edit ${event.name}`} onClick={() => setDialog({ kind: 'edit', event })}>Edit</button>
              <button className={button.secondary} aria-label={`Add seats to ${event.name}`} onClick={() => setDialog({ kind: 'seats', event })}>Add seats</button>
              <button className={`${button.secondary} text-red-700`} aria-label={`Delete ${event.name}`} onClick={() => setDialog({ kind: 'delete', event })}>Delete</button>
            </div>
          </li>
        ))}
      </ul>

      {dialog?.kind === 'create' && (
        <Modal title="New event" onClose={close}>
          <EventForm onSave={(input) => apply(api.createEvent(input as EventInput), 'Event added')} />
        </Modal>
      )}
      {dialog?.kind === 'edit' && (
        <Modal title="Edit event" onClose={close}>
          <EventForm event={dialog.event} onSave={(changes) => apply(api.updateEvent(dialog.event.id, changes), 'Event updated')} />
        </Modal>
      )}
      {dialog?.kind === 'seats' && (
        <Modal title={`More seats: ${dialog.event.name}`} onClose={close}>
          <AddSeatsForm onAdd={(seats) => apply(api.addSeats(dialog.event.id, seats), `Added ${plural(seats, 'seat')}`)} />
        </Modal>
      )}
      {dialog?.kind === 'delete' && (
        <ConfirmDialog
          title="Delete this event?"
          message={`${dialog.event.name} will be removed and its bookings cancelled.`}
          confirmLabel="Delete event"
          onConfirm={() => apply(api.deleteEvent(dialog.event.id), 'Event deleted')}
          onClose={close}
        />
      )}
      <Toast message={toast} />
    </>
  );
}

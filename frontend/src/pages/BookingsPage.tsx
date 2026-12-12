import { useState } from 'react';
import { Link } from 'react-router';
import type { Booking } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { button, ErrorNote, Loading, Toast } from '../components/ui';
import { dateTime, hasStarted, money, plural } from '../lib/format';
import { useLoad, useNow, useToast } from '../lib/hooks';

export function BookingsPage() {
  const { api } = useAuth();
  const { data: bookings, error, reload } = useLoad(api.myBookings, []);
  const [cancelling, setCancelling] = useState<Booking | null>(null);
  const [toast, setToast] = useToast();
  const now = useNow();

  async function cancel(booking: Booking) {
    await api.cancelBooking(booking.id);
    setCancelling(null);
    setToast('Booking cancelled');
    reload();
  }

  return (
    <>
      <h1 className="mb-6 font-display text-4xl font-extrabold">My bookings</h1>
      <ErrorNote message={error} />
      {!bookings && !error && <Loading />}
      {bookings?.length === 0 && (
        <p className="py-16 text-center text-stone-500">
          You have no bookings yet. <Link to="/" className="font-semibold text-accent underline">Browse events</Link>
        </p>
      )}
      <div className="space-y-4">
        {bookings?.map((booking) => {
          const confirmed = booking.status === 'confirmed';
          return (
            <article key={booking.id} aria-label={booking.event.name} className="flex flex-col gap-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-stone-200 sm:flex-row sm:items-center">
              <div className="flex-1">
                <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${confirmed ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-600'}`}>
                  {confirmed ? 'Confirmed' : 'Cancelled'}
                </span>
                <h2 className="mt-2 font-display text-xl font-bold">{booking.event.name}</h2>
                <p className="text-sm text-stone-500">{booking.event.venue} · {dateTime(booking.event.startsAt)}</p>
                <p className="mt-1 text-xs text-stone-400">Booked {dateTime(booking.bookedAt)}</p>
              </div>
              <div className="sm:text-right">
                <p className="font-display text-2xl font-bold">{money(booking.totalPrice)}</p>
                <p className="text-sm text-stone-500">{plural(booking.tickets, 'ticket')}</p>
              </div>
              {confirmed && !hasStarted(booking.event.startsAt, now) && (
                <button className={button.secondary} onClick={() => setCancelling(booking)}>Cancel booking</button>
              )}
            </article>
          );
        })}
      </div>
      {cancelling && (
        <ConfirmDialog
          title="Cancel this booking?"
          message={`${plural(cancelling.tickets, 'ticket')} for ${cancelling.event.name} will be released.`}
          confirmLabel="Yes, cancel it"
          onConfirm={() => cancel(cancelling)}
          onClose={() => setCancelling(null)}
        />
      )}
      <Toast message={toast} />
    </>
  );
}

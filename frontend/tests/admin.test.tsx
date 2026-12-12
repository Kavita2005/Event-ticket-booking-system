import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { event, fakeApi, renderApp, signIn } from './fakeApi';

const listing = { 'GET /api/events': () => ({ body: [event()] }) };
const dialog = () => within(screen.getByRole('dialog'));

describe('admin tools', () => {
  it('are hidden from regular users', async () => {
    signIn('user');
    fakeApi(listing);
    renderApp('/admin');

    await screen.findByRole('article');
    expect(screen.queryByRole('link', { name: 'Manage' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add event' })).not.toBeInTheDocument();
  });

  it('adds an event', async () => {
    signIn('admin');
    const calls = fakeApi({ ...listing, 'POST /api/events': ({ body }) => ({ status: 201, body: event(body) }) });
    renderApp('/admin');

    await userEvent.click(await screen.findByRole('button', { name: 'Add event' }));
    await userEvent.type(dialog().getByLabelText('Event code'), 'JAZZ-1');
    await userEvent.type(dialog().getByLabelText('Name'), 'Jazz Night');
    await userEvent.type(dialog().getByLabelText('Venue'), 'Blue Room');
    await userEvent.type(dialog().getByLabelText('Date and time'), '2099-05-05T19:30');
    await userEvent.type(dialog().getByLabelText('Ticket price (₹)'), '750');
    await userEvent.type(dialog().getByLabelText('Seats'), '80');
    await userEvent.click(dialog().getByRole('button', { name: 'Save event' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Event added');
    expect(calls.find((c) => c.key === 'POST /api/events')?.body).toEqual({
      code: 'JAZZ-1',
      name: 'Jazz Night',
      venue: 'Blue Room',
      category: 'concert',
      startsAt: new Date('2099-05-05T19:30').toISOString(),
      ticketPrice: 750,
      seatsAvailable: 80,
    });
  });

  it('updates an event without resending its seat count', async () => {
    signIn('admin');
    const calls = fakeApi({
      ...listing,
      'PUT /api/events/1': () => ({ status: 409, body: { error: 'Event code JS is already in use' } }),
    });
    renderApp('/admin');

    await userEvent.click(await screen.findByRole('button', { name: 'Edit Monsoon Rock Night' }));
    await userEvent.clear(dialog().getByLabelText('Event code'));
    await userEvent.type(dialog().getByLabelText('Event code'), 'JS');
    await userEvent.click(dialog().getByRole('button', { name: 'Save event' }));

    expect(await dialog().findByRole('alert')).toHaveTextContent('already in use');
    expect(calls.find((c) => c.key === 'PUT /api/events/1')?.body).not.toHaveProperty('seatsAvailable');
  });

  it('adds seats', async () => {
    signIn('admin');
    const calls = fakeApi({ ...listing, 'POST /api/events/1/add-seats': () => ({ body: event() }) });
    renderApp('/admin');

    await userEvent.click(await screen.findByRole('button', { name: 'Add seats to Monsoon Rock Night' }));
    await userEvent.type(dialog().getByLabelText('Seats to add'), '50');
    await userEvent.click(dialog().getByRole('button', { name: 'Add seats' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Added 50 seats');
    expect(calls.find((c) => c.key === 'POST /api/events/1/add-seats')?.body).toEqual({ seats: 50 });
  });

  it('deletes an event after confirmation', async () => {
    signIn('admin');
    const calls = fakeApi({ ...listing, 'DELETE /api/events/1': () => ({ status: 204 }) });
    renderApp('/admin');

    await userEvent.click(await screen.findByRole('button', { name: 'Delete Monsoon Rock Night' }));
    await userEvent.click(dialog().getByRole('button', { name: 'Delete event' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Event deleted');
    expect(calls.some((c) => c.key === 'DELETE /api/events/1')).toBe(true);
  });
});

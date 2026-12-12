import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { booking, fakeApi, renderApp, signIn } from './fakeApi';

beforeEach(() => signIn());

const pastEvent = { ...booking().event, name: 'Old Show', startsAt: '2000-01-01T00:00:00.000Z' };

describe('my bookings', () => {
  it('offers cancellation only where it is still possible', async () => {
    fakeApi({
      'GET /api/bookings/me': () => ({
        body: [booking(), booking({ id: 2, status: 'cancelled' }), booking({ id: 3, event: pastEvent })],
      }),
    });
    renderApp('/bookings');

    expect(await screen.findAllByRole('article')).toHaveLength(3);
    expect(screen.getAllByRole('button', { name: 'Cancel booking' })).toHaveLength(1);
  });

  it('cancels a booking after confirmation', async () => {
    let status = 'confirmed';
    fakeApi({
      'GET /api/bookings/me': () => ({ body: [booking({ status })] }),
      'POST /api/bookings/1/cancel': () => {
        status = 'cancelled';
        return { body: booking({ status }) };
      },
    });
    renderApp('/bookings');

    await userEvent.click(await screen.findByRole('button', { name: 'Cancel booking' }));
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Yes, cancel it' }));

    expect(await screen.findByText('Cancelled')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cancel booking' })).not.toBeInTheDocument();
  });

  it('invites a user with no bookings to browse events', async () => {
    fakeApi({ 'GET /api/bookings/me': () => ({ body: [] }) });
    renderApp('/bookings');

    expect(await screen.findByRole('link', { name: /browse events/i })).toBeInTheDocument();
  });
});

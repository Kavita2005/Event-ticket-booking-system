import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { booking, event, fakeApi, renderApp, signIn } from './fakeApi';

const card = async (name: string) => within(await screen.findByRole('article', { name }));

beforeEach(() => signIn());

describe('events page', () => {
  it('shows each upcoming event with its details', async () => {
    fakeApi({ 'GET /api/events': () => ({ body: [event()] }) });
    renderApp();

    const rock = await card('Monsoon Rock Night');
    expect(rock.getByText('Phoenix Arena')).toBeInTheDocument();
    expect(rock.getByText('₹500')).toBeInTheDocument();
    expect(rock.getByText('10 seats left')).toBeInTheDocument();
  });

  it.each([
    ['sold out', { seatsAvailable: 0 }, 'Sold out'],
    ['already started', { startsAt: '2000-01-01T00:00:00.000Z' }, 'Started'],
  ])('disables booking when the event is %s', async (_label, override, caption) => {
    fakeApi({ 'GET /api/events': () => ({ body: [event(override)] }) });
    renderApp();

    expect((await card('Monsoon Rock Night')).getByRole('button', { name: caption })).toBeDisabled();
  });

  it('books the chosen number of tickets and refreshes the seats', async () => {
    let seats = 10;
    const calls = fakeApi({
      'GET /api/events': () => ({ body: [event({ seatsAvailable: seats })] }),
      'POST /api/events/1/book': ({ body }) => {
        seats -= body.tickets;
        return { status: 201, body: booking({ tickets: body.tickets }) };
      },
    });
    renderApp();

    await userEvent.click((await card('Monsoon Rock Night')).getByRole('button', { name: 'Book' }));
    const dialog = within(screen.getByRole('dialog'));
    await userEvent.clear(dialog.getByLabelText('Tickets'));
    await userEvent.type(dialog.getByLabelText('Tickets'), '3');
    expect(dialog.getByText('₹1,500')).toBeInTheDocument();
    await userEvent.click(dialog.getByRole('button', { name: 'Confirm booking' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Booked 3 tickets');
    expect(await screen.findByText('7 seats left')).toBeInTheDocument();
    expect(calls.find((c) => c.key === 'POST /api/events/1/book')?.body).toEqual({ tickets: 3 });
  });

  it('keeps the dialog open and explains a rejected booking', async () => {
    fakeApi({
      'GET /api/events': () => ({ body: [event()] }),
      'POST /api/events/1/book': () => ({ status: 409, body: { error: 'Only 1 seats are available' } }),
    });
    renderApp();

    await userEvent.click((await card('Monsoon Rock Night')).getByRole('button', { name: 'Book' }));
    await userEvent.click(screen.getByRole('button', { name: 'Confirm booking' }));

    expect(await within(screen.getByRole('dialog')).findByRole('alert')).toHaveTextContent('Only 1 seats');
  });

  it('searches with the chosen filters and can reset them', async () => {
    const calls = fakeApi({
      'GET /api/events': () => ({ body: [event()] }),
      'GET /api/events/search': () => ({ body: [] }),
    });
    renderApp();
    await card('Monsoon Rock Night');

    await userEvent.type(screen.getByLabelText('Name'), 'jazz');
    await userEvent.selectOptions(screen.getByLabelText('Category'), 'concert');
    await userEvent.type(screen.getByLabelText('Max price'), '900');
    await userEvent.type(screen.getByLabelText('From'), '2099-01-01');
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByText(/no events match/i)).toBeInTheDocument();
    const { url } = calls.find((c) => c.key === 'GET /api/events/search')!;
    expect(Object.fromEntries(url.searchParams)).toEqual({
      name: 'jazz',
      category: 'concert',
      maxPrice: '900',
      from: new Date('2099-01-01T00:00:00').toISOString(),
    });

    await userEvent.click(screen.getByRole('button', { name: 'Reset' }));
    await waitFor(() => expect(screen.getByRole('article', { name: 'Monsoon Rock Night' })).toBeInTheDocument());
  });
});

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { fakeApi, renderApp, signIn } from './fakeApi';

const session = { token: 't', user: { id: 1, name: 'Asha', email: 'asha@example.com', role: 'user' } };

describe('authentication', () => {
  it('sends visitors to the login form', () => {
    fakeApi({});
    renderApp('/bookings');

    expect(screen.getByRole('button', { name: 'Log in' })).toBeInTheDocument();
  });

  it('logs in and shows the events page', async () => {
    fakeApi({
      'POST /api/auth/login': () => ({ body: session }),
      'GET /api/events': () => ({ body: [] }),
    });
    renderApp();

    await userEvent.type(screen.getByLabelText('Email'), 'asha@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'password123');
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('heading', { name: /upcoming events/i })).toBeInTheDocument();
  });

  it('registers a new account', async () => {
    const calls = fakeApi({
      'POST /api/auth/register': () => ({ status: 201, body: session }),
      'GET /api/events': () => ({ body: [] }),
    });
    renderApp('/login');

    await userEvent.click(screen.getByRole('button', { name: /create an account/i }));
    await userEvent.type(screen.getByLabelText('Name'), 'Asha');
    await userEvent.type(screen.getByLabelText('Email'), 'asha@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'password123');
    await userEvent.click(screen.getByRole('button', { name: 'Sign up' }));

    await screen.findByRole('heading', { name: /upcoming events/i });
    expect(calls[0].body).toEqual({ name: 'Asha', email: 'asha@example.com', password: 'password123' });
  });

  it('shows the server error when login fails', async () => {
    fakeApi({ 'POST /api/auth/login': () => ({ status: 401, body: { error: 'Invalid email or password' } }) });
    renderApp('/login');

    await userEvent.type(screen.getByLabelText('Email'), 'asha@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'nope-nope');
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
  });

  it('returns to the login form when the token has expired', async () => {
    signIn();
    fakeApi({ 'GET /api/events': () => ({ status: 401, body: { error: 'expired' } }) });
    renderApp();

    expect(await screen.findByRole('button', { name: 'Log in' })).toBeInTheDocument();
  });

  it('logs out', async () => {
    signIn();
    fakeApi({ 'GET /api/events': () => ({ body: [] }) });
    renderApp();

    await userEvent.click(screen.getByRole('button', { name: 'Log out' }));

    expect(screen.getByRole('button', { name: 'Log in' })).toBeInTheDocument();
    expect(localStorage.getItem('session')).toBeNull();
  });
});

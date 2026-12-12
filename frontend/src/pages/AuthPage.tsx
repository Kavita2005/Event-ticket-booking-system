import { useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { button, ErrorNote, Field } from '../components/ui';
import { useSubmit } from '../components/useSubmit';

export function AuthPage() {
  const { api, signIn } = useAuth();
  const [registering, setRegistering] = useState(false);
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const bind = (key: keyof typeof values) => ({
    required: true,
    value: values[key],
    onChange: (e: { target: { value: string } }) => setValues({ ...values, [key]: e.target.value }),
  });

  const { submit, pending, error } = useSubmit(async () => {
    const { name, email, password } = values;
    signIn(await (registering ? api.register({ name, email, password }) : api.login({ email, password })));
  });

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="flex flex-col justify-center gap-4 bg-ink p-8 text-paper lg:p-16">
        <p className="font-display text-lg font-bold text-accent">Stubs</p>
        <h1 className="font-display text-4xl font-extrabold leading-tight sm:text-6xl">The best nights start with a ticket.</h1>
        <p className="max-w-md text-stone-300">Concerts, conferences, matches and theatre, booked in a few seconds.</p>
      </section>
      <section className="flex items-center justify-center p-8">
        <form onSubmit={submit} className="w-full max-w-sm space-y-4">
          <h2 className="font-display text-3xl font-bold">{registering ? 'Join Stubs' : 'Welcome back'}</h2>
          {registering && <Field label="Name" autoComplete="name" {...bind('name')} />}
          <Field label="Email" type="email" autoComplete="email" {...bind('email')} />
          <Field label="Password" type="password" minLength={registering ? 8 : undefined}
            autoComplete={registering ? 'new-password' : 'current-password'} {...bind('password')} />
          <ErrorNote message={error} />
          <button className={`${button.primary} w-full`} disabled={pending}>{registering ? 'Sign up' : 'Log in'}</button>
          <button type="button" className="w-full text-sm font-semibold text-accent" onClick={() => setRegistering(!registering)}>
            {registering ? 'I already have an account' : 'New here? Create an account'}
          </button>
        </form>
      </section>
    </main>
  );
}

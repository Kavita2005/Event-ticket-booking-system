const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 });

export const money = (value: number) => rupees.format(value);

export const dateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

export const hasStarted = (startsAt: string, now: number) => new Date(startsAt).getTime() <= now;

/** Converts an ISO instant to the local value expected by <input type="datetime-local">. */
export function toLocalInput(iso: string) {
  const date = new Date(iso);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

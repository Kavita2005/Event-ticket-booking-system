import { FormEvent, useState } from 'react';
import { CATEGORIES } from '../api/client';
import { button, Field, Select } from './ui';

const EMPTY = { name: '', venue: '', category: '', from: '', to: '', minPrice: '', maxPrice: '' };

/** Drops blank filters and turns local calendar days into exact instants. */
function toQuery(filters: typeof EMPTY): Record<string, string> {
  const query: Record<string, string> = { ...filters };
  if (filters.from) query.from = new Date(`${filters.from}T00:00:00`).toISOString();
  if (filters.to) query.to = new Date(`${filters.to}T23:59:59.999`).toISOString();
  return Object.fromEntries(Object.entries(query).filter(([, value]) => value.trim() !== ''));
}

export function SearchFilters({ onSearch }: { onSearch: (query: Record<string, string> | null) => void }) {
  const [filters, setFilters] = useState(EMPTY);
  const bind = (key: keyof typeof EMPTY) => ({
    value: filters[key],
    onChange: (e: { target: { value: string } }) => setFilters({ ...filters, [key]: e.target.value }),
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    const query = toQuery(filters);
    onSearch(Object.keys(query).length ? query : null);
  }

  function reset() {
    setFilters(EMPTY);
    onSearch(null);
  }

  return (
    <form onSubmit={submit} role="search" className="mb-8 *:min-w-0 grid grid-cols-2 gap-3 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-stone-200 sm:p-5 lg:grid-cols-4">
      <Field label="Name" placeholder="Any event" {...bind('name')} />
      <Field label="Venue" placeholder="Anywhere" {...bind('venue')} />
      <Select label="Category" {...bind('category')}>
        <option value="">All categories</option>
        {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
      </Select>
      <Field label="From" type="date" {...bind('from')} />
      <Field label="To" type="date" {...bind('to')} />
      <Field label="Min price" type="number" min={0} {...bind('minPrice')} />
      <Field label="Max price" type="number" min={0} {...bind('maxPrice')} />
      <div className="col-span-2 flex items-end gap-2 sm:col-span-1">
        <button className={`${button.primary} flex-1`}>Search</button>
        <button type="button" className={button.secondary} onClick={reset}>Reset</button>
      </div>
    </form>
  );
}

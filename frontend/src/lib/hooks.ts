import { DependencyList, useCallback, useEffect, useState } from 'react';

/** The current time, refreshed so buttons disable themselves when an event starts. */
export function useNow(intervalMs = 15_000) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);
  return now;
}

/** Loads data for a screen and offers a way to reload it after a change. */
export function useLoad<T>(load: () => Promise<T>, deps: DependencyList) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let stale = false; // ignore replies that a newer request has overtaken
    setError('');
    load().then(
      (result) => !stale && setData(result),
      (reason: Error) => !stale && setError(reason.message),
    );
    return () => {
      stale = true;
    };
  }, [...deps, version]); // eslint-disable-line react-hooks/exhaustive-deps

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { data, error, reload };
}

/** A short-lived confirmation message. */
export function useToast(durationMs = 5000) {
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(''), durationMs);
    return () => clearTimeout(timer);
  }, [message, durationMs]);
  return [message, setMessage] as const;
}

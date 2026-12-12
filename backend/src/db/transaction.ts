import type { Db } from './database';

/** Runs `work` atomically: either every write in it happens or none does. */
export type Transaction = <T>(work: () => T) => T;

export const transactionFor =
  (db: Db): Transaction =>
  (work) =>
    db.transaction(work)();

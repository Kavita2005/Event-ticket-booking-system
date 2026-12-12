import type { Db } from './database';

/** Runs `work` atomically: either every write in it happens or none does. */
export type Transaction = <T>(work: () => T) => T;

export const transactionFor =
  (db: Db): Transaction =>
  (work) => {
    // IMMEDIATE takes the write lock up front, so reads inside `work` cannot go stale.
    db.exec('BEGIN IMMEDIATE');
    try {
      const result = work();
      db.exec('COMMIT');
      return result;
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  };

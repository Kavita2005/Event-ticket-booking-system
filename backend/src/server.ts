import { createApp } from './app';
import { config } from './config';
import { openDatabase } from './db/database';

const app = createApp({ db: openDatabase(config.databasePath), jwtSecret: config.jwtSecret() });

app.listen(config.port, () => console.log(`API listening on http://localhost:${config.port}`));

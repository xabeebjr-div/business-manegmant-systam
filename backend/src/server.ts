import 'dotenv/config';
import { createApp } from './app';
import { config } from './config';
import { reset } from './repositories';

async function main() {
  await reset(); // load seed data into the in-memory repositories
  createApp().listen(config.port, () => {
    console.log(`API listening on http://localhost:${config.port}`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

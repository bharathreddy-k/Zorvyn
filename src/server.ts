import app from "./app";
import { env } from "./config/env";
import { initializeDatabase } from "./db/init";

async function start(): Promise<void> {
  await initializeDatabase();

  app.listen(env.port, () => {
    // eslint-disable-next-line no-console
    console.log(`Server running on http://localhost:${env.port}`);
  });
}

start().catch((error) => {
  // eslint-disable-next-line no-console
  console.error("Failed to start server", error);
  process.exit(1);
});

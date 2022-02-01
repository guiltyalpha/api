import express, { Application } from 'express';

import { getConfig } from './config';
import { router } from './routes';
import { logger } from './logger';
import { initDBConnection } from './db/initDBConnection';

const log = logger(__filename);

const init = async () => {
  const dbConnection = await initDBConnection();

  const { APP_PORT } = getConfig();

  const app: Application = express();

  const httpServer = app.listen(APP_PORT); //for websocket connection

  log.info(`APP Server is running on port: ${APP_PORT}`);

  app.use(router);

  const gracefulShutdown = async () => {
    try {
      await dbConnection.close();
      log.info('DB connection closed.');
    } catch (err) {
      log.error(`Server shutdown error: ${err.message}`);
    }
  };

  process.on('SIGINT', async () => {
    log.info('SIGINT signal received.');
    await gracefulShutdown();
    process.exit(1);
  });

  process.on('SIGTERM', async () => {
    log.info('SIGTERM signal received.');
    await gracefulShutdown();
    process.exit(0);
  });

  process.on('unhandledRejection', (reason, p) => {
    log.fatal(`Possibly Unhandled Rejection at: Promise  ${p}, reason: ${reason}`);
    console.log();
  });
};

init();

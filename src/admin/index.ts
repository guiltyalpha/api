import express, { Application } from 'express';

import { initDBConnection } from '../db/initDBConnection';
import { getConfig } from './config';
import { logger } from './../shared/logger';
import { router } from './routes';
import { validateABI } from '../shared/validateABI';
import { presaleEndHandler } from './presaleEndHandler';

const log = logger(__filename);

export const admin: Application = express();

const initAdmin = async () => {
  validateABI();

  const config = getConfig();

  const dbConnection = await initDBConnection({
    database: config.DB_NAME,
    host: config.DB_HOST,
    password: config.DB_PASSWORD,
    port: config.DB_PORT,
    username: config.DB_USER,
  });

  const httpServer = admin.listen(config.ADMIN_PORT); //for websocket connection

  log.info(`Admin Server is running on port: ${config.ADMIN_PORT}`);

  admin.use(router);

  presaleEndHandler();

  const gracefulShutdown = async () => {
    try {
      // await dbConnection.close();
      log.info('DB gracefulShutdown');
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
  });
};

initAdmin();

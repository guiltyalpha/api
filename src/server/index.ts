import { getConfig } from './config';
import { logger } from './../shared/logger';
import { initDBConnection } from '../db/initDBConnection';
import { server } from './app';
import { encodeEmailsInProgress } from './services/encodeEmails';
import { encodeWallets } from './services/encodeWallets';

const log = logger(__filename);

const init = async () => {
  const config = getConfig();
  const dbConnection = await initDBConnection({
    database: config.DB_NAME,
    host: config.DB_HOST,
    password: config.DB_PASSWORD,
    port: config.DB_PORT,
    username: config.DB_USER,
  });

  await encodeEmailsInProgress();
  await encodeWallets();

  const httpServer = server.listen(config.APP_PORT); //for websocket connection

  log.info(`APP Server is running on port: ${config.APP_PORT}`);

  // const gracefulShutdown = async () => {
  //   try {
  //     // await dbConnection.close();
  //     log.info('DB gracefulShutdown.');
  //   } catch (err) {
  //     log.error(`Server shutdown error: ${err.message}`);
  //   }
  // };

  // process.on('SIGINT', async () => {
  //   if (process.env.ENV === 'local') return process.exit(1);
  //   log.info('SIGINT signal received.');
  //   await gracefulShutdown();
  //   process.exit(1);
  // });

  // process.on('SIGTERM', async () => {
  //   log.info('SIGTERM signal received.');
  //   await gracefulShutdown();
  //   process.exit(0);
  // });

  // process.on('unhandledRejection', (reason, p) => {
  //   log.fatal(`Possibly Unhandled Rejection at: Promise  ${p}, reason: ${reason}`);
  // });
};

init();

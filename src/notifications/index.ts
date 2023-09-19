import { NotificationsConfig } from './src/config';
import { Notifications } from './app';
import { NotificationsLogger } from './src/services/logger';

const log = NotificationsLogger.logger(__filename);

const config = NotificationsConfig.getConfig();

Notifications.server.listen(config.APP_PORT, () => {
  const httpServer = Notifications.server.listen(config.APP_PORT);

  process.on('SIGINT', async () => {
    log.info('SIGINT signal received.');
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    log.info('SIGTERM signal received.');
    process.exit(1);
  });

  process.on('uncaughtException', (err) => {
    log.error(err, `Uncaught Exception: ${err.message}`);
    process.exit(1);
  });

  process.on('unhandledRejection', (reason, p) => {
    log.fatal(`Possibly Unhandled Rejection at: Promise  ${p}, reason: ${reason}`);
    p.catch((error) => log.error(error, 'unhandled error'));
  });
});

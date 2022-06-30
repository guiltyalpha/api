import express, { Application, Response } from 'express';
import * as swaggerUI from 'swagger-ui-express';
import bodyParser from 'body-parser';

import { initDBConnection } from '../db/initDBConnection';
import { getConfig } from './config';
import { logger } from './../shared/logger';
import { validateABI } from '../shared/validateABI';
import { presaleEndHandler } from './presaleEndHandler';
import { router } from './routes/index';
// import { RegisterRoutes } from './routes';
// import * as swaggerJson from './swagger.json';
// import { parseFormData } from './services/formDataParser';
// import { errorHandler } from './controllers/errorHandling';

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

  // admin.use(
  //   bodyParser.urlencoded({
  //     extended: false,
  //   }),
  // );
  // admin.use(bodyParser.json());
  // admin.use(parseFormData);

  // RegisterRoutes(admin);

  // if (config.ADMIN_NODE_ENV !== 'PROD')
  //   admin.use(
  //     ['/docs'],
  //     swaggerUI.serve,
  //     swaggerUI.setup(swaggerJson, {
  //       customSiteTitle: 'Admin',
  //     }),
  //   );

  // admin.use((_req, res: Response) => {
  //   res.status(404).send({
  //     message: 'Not Found',
  //   });
  // });
  // admin.use(errorHandler);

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

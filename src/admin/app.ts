import express, { Application } from 'express';
import * as swaggerUI from 'swagger-ui-express';
import bodyParser from 'body-parser';

import { RegisterRoutes } from './routes';
import * as swaggerJson from './swagger.json';
import { parseFormData } from './services/formDataParser';
import { errorHandler } from './controllers/errorHandling';
import { getConfig } from './config';
import { createNamespace } from 'cls-hooked';
const session = createNamespace('cls-session');
import { v4 as uuidv4 } from 'uuid';
import { Logger } from './helpers/dataDogLogger';
const dataDogLogger = new Logger();

const config = getConfig();
export const admin: Application = express();

admin.use(
  bodyParser.urlencoded({
    extended: false,
  }),
);
admin.use(bodyParser.json());
admin.use(parseFormData);

admin.use((req, _res, next) => {
  try {
    session.run(() => {
      const logTraceId = uuidv4();
      session.set('logTraceId', logTraceId);
      dataDogLogger.info(req, { logTraceId });
      next();
    });
  } catch (err) {
    next(err);
  }
});

RegisterRoutes(admin);

if (config.ADMIN_NODE_ENV !== 'PROD')
  admin.use(
    ['/docs'],
    swaggerUI.serve,
    swaggerUI.setup(swaggerJson, {
      customSiteTitle: 'Admin',
    }),
  );

admin.use((_req, res) => {
  res.status(404).send({
    message: 'Not Found',
  });
});
admin.use(errorHandler);

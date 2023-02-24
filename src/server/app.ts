import express, { Application } from 'express';
import cors from 'cors';
import 'express-async-errors';

import { router } from './routes';
import { getConfig } from './config';

const { FORNTEND_DOMAIN } = getConfig();

export const server: Application = express();

server.use(
  cors({
    origin: FORNTEND_DOMAIN,
  }),
);
server.use(router);

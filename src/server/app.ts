import express, { Application } from 'express';
import cors from 'cors';
import 'express-async-errors';

import { router } from './routes';
import helmet from 'helmet';

export const server: Application = express();

server.use(helmet());
server.use(
  cors({
    credentials: true,
    origin: [/^https?:\/\/(?:[a-zA-Z0-9_-]+\.)?alphaguilty\.io$/],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    preflightContinue: true,
    optionsSuccessStatus: 204,
  }),
);
server.use(router);

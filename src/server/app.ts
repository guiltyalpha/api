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
    origin: (origin, callback) => {
      if (!origin || origin.endsWith('alphaguilty.io')) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    preflightContinue: true,
    optionsSuccessStatus: 204,
  }),
);
server.use(router);

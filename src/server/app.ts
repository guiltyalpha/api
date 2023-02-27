import express, { Application } from 'express';
import cors from 'cors';
import 'express-async-errors';

import { router } from './routes';

export const server: Application = express();

server.use(cors());
server.options('*', cors());
server.use(router);

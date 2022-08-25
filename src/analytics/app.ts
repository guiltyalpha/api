import express, { Application } from 'express';
import cors from 'cors';

export const server: Application = express();

import { router } from './routes';

server.use(cors());
server.use(router);

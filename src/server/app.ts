import express, { Application } from 'express';
import cors from 'cors';

import { router } from './routes';

export const server: Application = express();

server.use(cors());
server.use(router);

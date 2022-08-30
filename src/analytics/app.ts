import express, { Application } from 'express';
import cors from 'cors';

export const analytics: Application = express();

import { router } from './routes';

analytics.use(cors());
analytics.use(router);

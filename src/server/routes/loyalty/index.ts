import { Router } from 'express';

import { tasks } from './tasks';

export const loyalty = Router();

loyalty.use('/loyalty', tasks);

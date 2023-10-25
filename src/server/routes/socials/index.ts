import express from 'express';

import { discord } from './discord';
import { telegram } from './telegram';

export const socials = express.Router();

socials.use('/', discord);
socials.use('/', telegram);

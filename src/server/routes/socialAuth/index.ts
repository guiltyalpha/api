import express from 'express';

import { twitter } from './twitter';
import { discord } from './discord';
import { telegram } from './telegram';
import { wallet } from './wallet';

export const socials = express.Router();

socials.use('/twitter', twitter);
socials.use('/discord', discord);
socials.use('/telegram', telegram);
socials.use('/wallet', wallet);

import * as express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import * as correlator from 'correlation-id';

import { logger } from '../services/logger';

import { errorRequestHandler } from './errorHandler';
import { project } from './project';
import { email } from './email';
import { abiFunctions } from './abi';
import { dashboard } from './dashboard';
import { network } from './network';
import { whitelist } from './whitelist';
import { getRepository } from 'typeorm';
import { ShortLink } from '../../db/entity/ShortLink';
import { partners } from './partner';
import { event } from './event';
import { loyaltyEvent } from './loyaltyEvent';
import { socials } from './socialAuth';
import { loyaltyTasks } from './loyalty/tasks';
import { reflinkLoyaltyTask } from './loyalty/reflinkTask';
import { loyaltyProject } from './loyalty/loyaltyProjects';
import { referral } from './referral';
import { entry } from './entry';
import { investor } from './investor';
import { twoFactorAuth } from './2fa';
import { resetPassword } from './resetPassword';
import { partnerProject } from './loyalty/partnerProjects';
import { token } from './token';
import { twitter } from './twitter';
import { quest as questAdminPanel } from './admin/loyalty/quest';
import { task } from './admin/loyalty/task';
import { project as loyaltyPartnerProject } from './admin/loyalty/project';
import { Logger } from '../helpers';
import { v4 as uuidv4 } from 'uuid';
import { createNamespace } from 'cls-hooked';
import { verifyAccessToken } from '../services/entry/jwt';
import { isExcludedToValidateRoutePath } from '../services/serverRouter.service';
import { games } from './games';
import { BadRequestError, BadRequestErrorKeys } from '../errors';
import { schedule } from 'node-cron';
import { checkIsCompletedOrResetTelegramTasks } from '../services/loyalty/loyaltyTask/loyaltyTaskTypes/joinTelegramLoyaltyTask';
import { checkIsCompletedOrResetDiscordTasks } from '../services/loyalty/loyaltyTask/loyaltyTaskTypes/joinDiscordLoyaltyTask';
const session = createNamespace('cls-session');

const dataDogLogger = new Logger();

const log = logger(__filename);

export const router = express.Router();

router.use(cors({ origin: '*' }));
router.use(bodyParser.urlencoded({ extended: false }));
router.use(bodyParser.json());

router.use((req, _res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (token && !isExcludedToValidateRoutePath(req.path)) {
      const { investorId } = verifyAccessToken(token);
      req['investorId'] = investorId;
    }
    session.run(() => {
      const logTraceId = uuidv4();
      session.set('logTraceId', logTraceId);
      dataDogLogger.info(req, { logTraceId });
      next();
    });
  } catch (err) {
    next(err);
  }
});

router.get('/healthcheck', async (req, res) => {
  return res.send({ success: true });
});

const api = express.Router();

router.use((req, res, next) => {
  correlator.withId(() => {
    const $log = log.child({
      traceId: correlator.getId(),
      method: req.method,
      path: req.path,
      queries: req.query,
      body: req.body,
    });
    $log.trace('new request');
    next();
  });
});

router.get('/:redirect', async (req, res, next) => {
  try {
    const shortName = req.params.redirect;

    if (!shortName) throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided, 'no short param');

    const shortLink = await getRepository(ShortLink).findOne({ where: { shortLink: shortName } });

    if (shortLink) {
      return res.send({ redirectUrl: shortLink.source });
    } else {
      return res.status(404).send(`Cannot GET /${shortName}`);
    }
  } catch (err) {
    next(err);
  }
});

schedule('*/3 * * * *', async () => {
  try {
    await checkIsCompletedOrResetDiscordTasks();
    await checkIsCompletedOrResetTelegramTasks();
  } catch (e) {
    throw Error('Error while running cron');
  }
});

router.use('/api', api);
router.use('/', reflinkLoyaltyTask);

api.use(entry);
api.use(investor);
api.use(project);
api.use(partners);
api.use(email);
api.use(abiFunctions);
api.use(dashboard);
api.use(network);
api.use(whitelist);
api.use(event);
api.use(loyaltyEvent);
api.use(loyaltyTasks);
api.use(loyaltyProject);
api.use(partnerProject);
api.use(referral);
api.use(socials);
api.use(twoFactorAuth);
api.use(resetPassword);
api.use(token);
api.use(twitter);
api.use(loyaltyPartnerProject);
api.use(questAdminPanel);
api.use(task);
api.use(games);
router.use(errorRequestHandler);

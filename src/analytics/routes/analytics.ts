import express from 'express';
import { verify } from 'jsonwebtoken';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import { logger } from '../../shared/logger';
import { RequestAnalyticsEventDto } from '../types/dto/AnalyticsEventDto';
import { PesonalDataIdsDto } from '../types/dto/GeneratePersonalDataDto';
import { LoginDto } from '../types/dto/LoginDto';
import { constants } from '../config/constants';
import { AuthenticationError, OriginError } from '../../shared/errors';
import { getConfig } from '../config';

import { setEvent } from './../services/event';
import { generateReport } from './../services/personalData';
import { generateToken } from './../../shared/services/generateToken';

export const analytics = express.Router();

const log = logger(__filename);
const { ANALYTICS_ALLOWED_ORIGINS, ANALYTICS_NODE_ENV } = getConfig();
const ALLOWED_ORIGINS = ANALYTICS_ALLOWED_ORIGINS.split(',');

analytics.post('/event', async (req, res, next) => {
  try {
    if (ANALYTICS_NODE_ENV !== 'LOCAL') {
      const origin = req.get('origin');

      log.info(`req - ${req}`);
      // if (!origin || !ALLOWED_ORIGINS.includes(origin)) {
      //   log.info(`Incorrect origin - ${origin}`);
      //   return next(new OriginError());
      // }
    }
    const analyticsEventDto = plainToClass(RequestAnalyticsEventDto, req.body, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    const validationErrors = await validate(analyticsEventDto, {
      validationError: { target: false, value: false },
    });

    if (validationErrors.length) {
      return next(validationErrors[0]);
    }

    await setEvent(analyticsEventDto);
    res.send(true);
  } catch (err) {
    next(err);
  }
});

analytics.post('/login', async (req, res, next) => {
  try {
    const loginDto = plainToClass(LoginDto, req.body, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    const validationErrors = await validate(loginDto, {
      validationError: { target: false, value: false },
    });

    if (validationErrors.length) {
      return next(validationErrors);
    }

    const token = generateToken(loginDto.login, loginDto.password, constants.AUTH_ENV);
    res.send({ token });
  } catch (err) {
    next(err);
  }
});

analytics.post('/generate_report', async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return next(new AuthenticationError('authorization header is required'));
    }
    const { ANALYTICS_LOGIN, ANALYTICS_SECRET } = getConfig();
    const payload = verify(token, ANALYTICS_SECRET) as { login: string };

    if (payload.login !== ANALYTICS_LOGIN) throw new Error();

    const pesonalDataIdsDto = plainToClass(PesonalDataIdsDto, req.body, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    const validationErrors = await validate(pesonalDataIdsDto, {
      validationError: { target: false, value: false },
    });

    if (validationErrors.length) {
      return next(validationErrors);
    }

    const result = await generateReport(pesonalDataIdsDto);
    res.send(result);
  } catch (err) {
    next(err);
  }
});

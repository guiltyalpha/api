import express from 'express';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import { logger } from '../../shared/logger';
import { RequestAnalyticsEventDto } from '../types/dto/AnalyticsEventDto';
import { PesonalDataIdsDto } from '../types/dto/GeneratePersonalDataDto';
<<<<<<< HEAD:src/analytics/routes/analytics.ts
import { LoginDto } from '../types/dto/LoginDto';
import { constants } from '../constants';
import { AuthenticationError, OriginError } from '../../shared/errors';
=======
import { OriginError } from '../../shared/errors';
import { authMiddleware } from '../middlewares/authValidating';
>>>>>>> feature/CNLP-736-statistics:src/analytics/routes/events.ts
import { getConfig } from '../config';

import { setEvent } from './../services/event';
import { generateReport } from './../services/personalData';

export const events = express.Router();

const log = logger(__filename);
const { ANALYTICS_ALLOWED_ORIGINS, ANALYTICS_NODE_ENV } = getConfig();
const ALLOWED_ORIGINS = ANALYTICS_ALLOWED_ORIGINS.split(',');

events.post('/event', async (req, res, next) => {
  try {
    if (ANALYTICS_NODE_ENV !== 'LOCAL') {
      const origin = req.get('origin');

      if (!origin || !ALLOWED_ORIGINS.includes(origin)) {
        log.info(`Incorrect origin - ${origin}`);
        return next(new OriginError());
      }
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

events.post('/generate_report', authMiddleware, async (req, res, next) => {
  try {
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

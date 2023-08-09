import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import express from 'express';

import { addCandidateToWhitelist, checkIsCandidateInWhitelist } from '../services/whitelist';
import { AddCandidateToWhitelistDto, CheckCandidateInWhitelistDto } from '../../db/types/interfaces/WhitelistDto';
import { Logger } from '../helpers/dataDogLogger';
const dataDogLogger = new Logger();

export const whitelist = express.Router();

whitelist.post('/whitelist/candidate', async (req, res, next) => {
  try {
    const addCandidateToWhitelistDto = plainToClass(AddCandidateToWhitelistDto, req.body, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    const validationErrors = await validate(addCandidateToWhitelistDto, {
      validationError: { target: false, value: false },
    });

    if (validationErrors.length) {
      return next(validationErrors);
    }

    await addCandidateToWhitelist(addCandidateToWhitelistDto);
    dataDogLogger.info(req, { response: { success: true } });
    return res.send({ success: true });
  } catch (err) {
    next(err);
  }
});

whitelist.post('/whitelist/candidate/check', async (req, res, next) => {
  try {
    const checkCandidateInWhitelistDto = plainToClass(CheckCandidateInWhitelistDto, req.body, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    const validationErrors = await validate(checkCandidateInWhitelistDto, {
      validationError: { target: false, value: false },
    });

    if (validationErrors.length) {
      return next(validationErrors);
    }

    const result = await checkIsCandidateInWhitelist(checkCandidateInWhitelistDto);
    dataDogLogger.info(req, { response: { result } });
    return res.send(result);
  } catch (err) {
    next(err);
  }
});

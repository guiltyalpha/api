import express from 'express';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';

import { Project } from '../../db/entity/Project';
import { UpdateClaimedAllocationDto } from '../../db/types/interfaces/UpdateClaimedAllocationDto';
import {
  dashboardUpdateClaimedAllocation,
  getDashboardAllocations,
  getDashboardApplications,
} from '../services/dashboard';
import { Logger } from '../helpers/dataDogLogger';
import { NotFoundError, NotFoundErrorKeys } from '../errors/NotFoundError';
import { BadRequestError, BadRequestErrorKeys } from '../errors';
const dataDogLogger = new Logger();

export const dashboard = express.Router();

dashboard.get('/dashboard/allocations', async (req, res, next) => {
  try {
    const wallet = req.query.wallet as string;
    const network = req.query.network as Project['network'];

    if (!wallet || !network)
      next(new BadRequestError(BadRequestErrorKeys.NotValidDataProvided, 'no wallet or network'));

    const result = await getDashboardAllocations(network, wallet);
    dataDogLogger.info(req, { response: { result } });
    res.send(result);
  } catch (err) {
    next(err);
  }
});

dashboard.get('/dashboard/applications', async (req, res, next) => {
  try {
    const wallet = req.query.wallet as string;

    if (!wallet) next(new NotFoundError(NotFoundErrorKeys.NotFound, 'no wallet'));

    const result = await getDashboardApplications(wallet);
    dataDogLogger.info(req, { response: { result } });
    res.send(result);
  } catch (err) {
    next(err);
  }
});

dashboard.put('/dashboard/update-claimed-allocation', async (req, res, next) => {
  try {
    const saveFulfilledAllocationForSaleDto = plainToClass(UpdateClaimedAllocationDto, req.body, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    const validationErrors = await validate(saveFulfilledAllocationForSaleDto, {
      validationError: { target: false, value: false },
    });

    if (validationErrors.length) {
      return next(validationErrors);
    }

    await dashboardUpdateClaimedAllocation(saveFulfilledAllocationForSaleDto);
    dataDogLogger.info(req, { response: { success: true } });
    res.send({ success: true });
  } catch (err) {
    next(err);
  }
});

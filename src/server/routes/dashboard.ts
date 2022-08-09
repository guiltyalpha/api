import express from 'express';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';

import { Project } from '../../db/entity/Project';
import { UpdateClaimedAllocationDto } from '../types/dto/UpdateClaimedAllocationDto';
import {
  dashboardUpdateClaimedAllocation,
  getDashboardAllocations,
  getDashboardApplications,
} from '../services/dashboard';

export const dashboard = express.Router();

// dashboard.get('/dashboard/allocations', async (req, res, next) => {
dashboard.get('/dashboard', async (req, res, next) => {
  try {
    const wallet = req.query.wallet as string;
    const network = req.query.network as Project['network'];

    if (!wallet || !network) next(new Error('no wallet or network'));

    const result = await getDashboardAllocations(network, wallet);

    res.send(result);
  } catch (err) {
    next(err);
  }
});

// dashboard.get('/dashboard/applications', async (req, res, next) => {
dashboard.get('/dashboard/projects', async (req, res, next) => {
  try {
    const wallet = req.query.wallet as string;

    if (!wallet) next(new Error('no wallet'));

    const result = await getDashboardApplications(wallet);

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
    res.send({ success: true });
  } catch (err) {
    next(err);
  }
});

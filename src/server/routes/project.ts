import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import express from 'express';

import {
  getProject,
  saveFulfilledAllocationForSale,
  getProjects,
  getProjectsStatuses,
  getTransactionData,
  heroSection,
  getWhitelistForProject,
  getProjectStatus,
} from '../services/project';
import { GenerateTransactionHashDto } from '../../db/types/interfaces/GenerateTransactionHashDto';
import { SaveFulfilledAllocationForSaleDto } from '../../db/types/interfaces/SaveFulfilledAllocationForSaleDto';
import { Logger } from '../helpers/dataDogLogger';
import { NotFoundError, NotFoundErrorKeys } from '../errors/NotFoundError';
const dataDogLogger = new Logger();

export const project = express.Router();

project.get('/project', async (req, res, next) => {
  try {
    const result = await getProjects();
    dataDogLogger.info(req, { response: { result } });
    res.send(result);
  } catch (err) {
    next(err);
  }
});

project.get('/project/:link', async (req, res, next) => {
  try {
    const projectLinkTitle = req.params.link;

    if (!projectLinkTitle) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'no link');

    const result = await getProject(projectLinkTitle);
    dataDogLogger.info(req, { response: { result } });
    res.send(result);
  } catch (err) {
    next(err);
  }
});

project.post('/sale/:id/fulfilled-allocation', async (req, res, next) => {
  try {
    const sale = parseInt(req.params.id, 10);
    if (!sale) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'no sale');

    const saveFulfilledAllocationForSaleDto = plainToClass(SaveFulfilledAllocationForSaleDto, req.body, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    const validationErrors = await validate(saveFulfilledAllocationForSaleDto, {
      validationError: { target: false, value: false },
    });

    if (validationErrors.length) {
      return next(validationErrors);
    }
    await saveFulfilledAllocationForSale(saveFulfilledAllocationForSaleDto, sale);
    dataDogLogger.info(req, { response: { success: true } });
    res.send({ success: true });
  } catch (err) {
    next(err);
  }
});

project.get('/project/:link/whitelist', async (req, res, next) => {
  try {
    const projectLinkTitle = req.params.link;

    if (!projectLinkTitle) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'no link');

    const result = await getWhitelistForProject(projectLinkTitle);
    dataDogLogger.info(req, { response: { result } });
    res.send(result);
  } catch (err) {
    next(err);
  }
});

project.get('/project/:id/status', async (req, res, next) => {
  try {
    const projectIdParam = req.params.id;

    if (!projectIdParam) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'no id');

    const projectId = parseInt(req.params.id, 10);

    const result = await getProjectStatus(projectId);
    dataDogLogger.info(req, { response: { result } });
    res.send(result);
  } catch (err) {
    next(err);
  }
});

project.get('/projects/statuses', async (req, res, next) => {
  try {
    const result = await getProjectsStatuses();
    dataDogLogger.info(req, { response: { result } });
    res.send(result);
  } catch (err) {
    next(err);
  }
});

project.post('/sale/:id/transaction', async (req, res, next) => {
  try {
    const sale = parseInt(req.params.id, 10);

    const transactionDto = plainToClass(GenerateTransactionHashDto, req.body, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    const validationErrors = await validate(transactionDto, {
      validationError: { target: false, value: false },
    });

    if (validationErrors.length) {
      return next(validationErrors);
    }

    const result = await getTransactionData(transactionDto, sale);
    dataDogLogger.info(req, { response: { result } });
    return res.send(result);
  } catch (err) {
    next(err);
  }
});

project.get('/main', async (req, res, next) => {
  try {
    const result = await heroSection();
    dataDogLogger.info(req, { response: { result } });
    res.send(result);
  } catch (err) {
    next(err);
  }
});

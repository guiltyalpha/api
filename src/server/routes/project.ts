import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import express from 'express';

import {
  getProject,
  getProjects,
  getTransactionData,
  heroSection,
  saveFulfilledAllocationForSale,
} from '../services/project';
import { GenerateTransactionHashDto } from '../types/dto/GenerateTransactionHashDto';
import { SaveFulfilledAllocationForSaleDto } from '../types/dto/SaveFulfilledAllocationForSaleDto';

export const project = express.Router();

project.get('/project', async (req, res, next) => {
  try {
    const result = await getProjects();

    res.send(result);
  } catch (err) {
    next(err);
  }
});

project.get('/project/:link', async (req, res, next) => {
  try {
    const projectLinkTitle = req.params.link;

    if (!projectLinkTitle) throw new Error('no link');

    const result = await getProject(projectLinkTitle);

    res.send(result);
  } catch (err) {
    next(err);
  }
});

project.post('/sale/:id/fulfilled-allocation', async (req, res, next) => {
  try {
    const sale = parseInt(req.params.id, 10);
    if (!sale) throw new Error('no sale');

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
    // await saveFulfilledAllocationForSale(saveFulfilledAllocationForSaleDto, sale);
    res.send({ success: true });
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

    return res.send(result);
  } catch (err) {
    next(err);
  }
});

project.get('/main', async (req, res, next) => {
  try {
    const result = await heroSection();

    res.send(result);
  } catch (err) {
    next(err);
  }
});

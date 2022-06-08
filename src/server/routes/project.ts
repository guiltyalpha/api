import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import express from 'express';

import {
  getProject,
  getProjects,
  getTotalAllocationForSales,
  getTransactionData,
  heroSection,
} from '../services/project';
import { GenerateTransactionHashDto } from '../types/dto/GenerateTransactionHashDto';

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

project.get('/project/:link/sale/totalAllocation', async (req, res, next) => {
  try {
    const projectLinkTitle = req.params.link;

    if (!projectLinkTitle) throw new Error('no link');

    const result = await getTotalAllocationForSales([1]);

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

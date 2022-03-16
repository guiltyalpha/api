import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import express from 'express';

import { getProject, getProjects, getTransactionData, heroSection } from '../services/project';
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

project.get('/project/:id', async (req, res, next) => {
  try {
    const projectId = parseInt(req.params.id, 10);

    const result = await getProject(projectId);

    res.send(result);
  } catch (err) {
    next(err);
  }
});

// project.post('/project/:id/transaction', async (req, res, next) => {
//   try {
//     const projectId = parseInt(req.params.id, 10);

//     const transactionDto = plainToClass(GenerateTransactionHashDto, req.body, {
//       enableImplicitConversion: true,
//       excludeExtraneousValues: true,
//     });

//     const validationErrors = await validate(transactionDto, {
//       validationError: { target: false, value: false },
//     });

//     if (validationErrors.length) {
//       return next(validationErrors);
//     }

//     const result = await getTransactionData(transactionDto, projectId);

//     return res.send(result);
//   } catch (err) {
//     next(err);
//   }
// });

project.get('/main', async (req, res, next) => {
  try {
    const result = await heroSection();

    res.send(result);
  } catch (err) {
    next(err);
  }
});

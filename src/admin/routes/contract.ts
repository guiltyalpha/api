import express from 'express';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import { SetupContractDto } from '../types/dto/SetupContractDto';
import { setupContract } from '../services/setupContract';

export const contract = express.Router();

contract.post('/setup', async (req, res, next) => {
  try {
    const setupContractDto = plainToClass(SetupContractDto, req.body, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    const validationErrors = await validate(setupContractDto, {
      validationError: { target: false, value: false },
    });

    if (validationErrors.length) {
      return next(validationErrors);
    }

    const projectAddress = await setupContract(setupContractDto);

    res.send(projectAddress);
  } catch (err) {
    next(err);
  }
});

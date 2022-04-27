import express from 'express';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import { SetupContractDto } from '../types/dto/SetupContractDto';
import { mintNfts, setupContract } from '../services/setupContract';
import { MintContractDto } from '../types/dto/MintContractDto';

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

contract.post('/mint', async (req, res, next) => {
  try {
    const mintContractDto = plainToClass(MintContractDto, req.body, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    const validationErrors = await validate(mintContractDto, {
      validationError: { target: false, value: false },
    });

    if (validationErrors.length) {
      return next(validationErrors);
    }

    await mintNfts(mintContractDto);

    res.send(true);
  } catch (err) {
    next(err);
  }
});

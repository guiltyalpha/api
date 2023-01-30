import express from 'express';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import { LoginDto } from '../types/dto/LoginDto';
import { constants } from '../config/constants';
import { generateToken } from './../../shared/services/generateToken';

export const auth = express.Router();

auth.post('/login', async (req, res, next) => {
  try {
    const loginDto = plainToClass(LoginDto, req.body, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    const validationErrors = await validate(loginDto, {
      validationError: { target: false, value: false },
    });

    if (validationErrors.length) {
      return next(validationErrors);
    }

    const token = generateToken(loginDto.login, loginDto.password, constants.AUTH_ENV);
    res.send({ token });
  } catch (err) {
    next(err);
  }
});

import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

export const bodyValidatingMidlleware = (validatedDto) => async (req, _res, next) => {
  const requestData = plainToInstance(validatedDto, req.body);

  const validationErrors = await validate(requestData, {
    validationError: { target: false, value: false },
  });

  if (validationErrors.length) {
    throw validationErrors;
  }

  next();
};

import { RequestHandler } from 'express';
import { plainToClass } from 'class-transformer';
import { validate, ValidationError } from 'class-validator';

export const dtoValidationMiddleware =
  (type: any, skipMissingProperties = false): RequestHandler =>
  async (req, res, next) => {
    const dtoObj = plainToClass(type, req.body);
    const errors = await validate(dtoObj, { skipMissingProperties });
    if (errors.length > 0) {
      const dtoErrors = errors.map((error: ValidationError) => (Object as any).values(error.constraints)).join(', ');
      next(dtoErrors);
    } else {
      req.body = dtoObj;
      next();
    }
  };

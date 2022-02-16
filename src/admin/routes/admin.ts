import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import express from 'express';

import { saveImage } from '../services/image';
import { createPresale } from '../services/presale';
import { CreatePresaleDto } from '../types/dto/CreatePresaleDto';
import { ImageDto } from '../types/dto/ImageDto';

export const admin = express.Router();

admin.post('/presale', async (req, res, next) => {
  try {
    const createPresaleDto = plainToClass(CreatePresaleDto, req.body, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    const validationErrors = await validate(createPresaleDto, {
      validationError: { target: false, value: false },
    });

    if (validationErrors.length) {
      return next(validationErrors);
    }

    const presaleId = await createPresale(createPresaleDto);

    res.send({ id: presaleId });
  } catch (err) {
    next(err);
  }
});

admin.post('/image', async (req, res, next) => {
  try {
    const { formData } = req.context;

    const saveImageDto = plainToClass(ImageDto, formData, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    const validationErrors = await validate(saveImageDto, { validationError: { target: false, value: false } });

    if (validationErrors.length) {
      return next(validationErrors);
    }

    const imageUrl = await saveImage(saveImageDto);

    res.send({ url: imageUrl });
  } catch (err) {
    next(err);
  }
});

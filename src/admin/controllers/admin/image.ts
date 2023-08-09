import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import { Request as ExpressRequest } from 'express';
import { Controller, Post, Route, Tags, Security, Request } from 'tsoa';
import { WrongParameterError } from '../../errors';

import { saveImage } from '../../services/image';
import { ImageDto } from '../../../db/types/interfaces/ImageDto';

@Route('admin/image')
@Tags('image')
@Security('jwt')
export class ImageController extends Controller {
  /**
   * save image
   */
  @Post()
  public async saveImage(@Request() req: ExpressRequest) {
    if (!req.context || !req.context.formData)
      throw new WrongParameterError('Check is request correct: body:form-data:image, header: multipart/form-data;');

    const { formData } = req.context;

    const saveImageDto = plainToClass(ImageDto, formData, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    const validationErrors = await validate(saveImageDto, { validationError: { target: false, value: false } });

    if (validationErrors.length) {
      throw validationErrors[0];
    }

    const imageUrl = await saveImage(saveImageDto);

    return { url: imageUrl };
  }
}

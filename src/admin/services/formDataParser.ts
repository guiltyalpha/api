import Busboy from 'busboy';
import { RequestHandler } from 'express';

import { ImageDto } from '../types/dto/ImageDto';

export const parseFormData: RequestHandler = (req, res, next) => {
  try {
    if (!req.is('multipart/form-data')) {
      return next();
    }

    let formData: Record<string, any> = {};

    const busboy = Busboy({ headers: req.headers });

    busboy.on('field', (fieldName, value: any) => {
      formData.image = value;
    });

    busboy.on('file', (fieldName, file, info) => {
      const { filename, encoding, mimeType } = info;

      let fileData = Buffer.from([]);

      file.on('data', (data) => {
        fileData = Buffer.concat([fileData, data as Buffer]);

        // if (fileData.length > config.maxMediaSize) {
        //   file.removeAllListeners('data');
        //   file.resume();
        // }
      });

      file.once('end', () => {
        formData = {
          data: fileData,
          name: filename,
          size: fileData.length,
          encoding,
          mimeType,
        } as ImageDto;
      });
    });

    busboy.once('finish', async () => {
      req.context = { ...req.context, formData };
      return next();
    });

    req.pipe(busboy);
  } catch (err) {
    console.error(err);
  }
};

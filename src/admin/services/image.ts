import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { nanoid } from 'nanoid';

import { ImageDto } from '../types/dto/ImageDto';
import { getConfig } from '../config';

export const saveImage = async (saveImageDto: ImageDto) => {
  const { S3_BUCKET } = getConfig();

  const uploadParams = {
    Bucket: S3_BUCKET,
    Key: nanoid(10) + '.' + saveImageDto.mimeType.split('/')[1],
    Body: saveImageDto.data,
    ContentType: saveImageDto.mimeType,
    CacheControl: 'max-age=31536000',
  };

  const data = await new S3Client({}).send(new PutObjectCommand(uploadParams));
  return data; // For unit tests.
};

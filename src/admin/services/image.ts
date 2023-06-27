import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { nanoid } from 'nanoid';

import { ImageDto } from '../types/dto/ImageDto';
import { getConfig } from '../config';

export const saveImage = async (saveImageDto: ImageDto) => {
  const { S3_BUCKET, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_SESSION_TOKEN } = getConfig();

  const Key = nanoid(10) + '.' + saveImageDto.mimeType.split('/')[1];

  const uploadParams = {
    Bucket: S3_BUCKET,
    Key,
    Body: saveImageDto.data,
    ContentType: saveImageDto.mimeType,
    CacheControl: 'max-age=31536000',
  };

  const data = await new S3Client({
    credentials: {
      accessKeyId: AWS_ACCESS_KEY_ID,
      secretAccessKey: AWS_SECRET_ACCESS_KEY,
      sessionToken: AWS_SESSION_TOKEN,
    },
  }).send(new PutObjectCommand(uploadParams));
  if (data?.$metadata?.httpStatusCode === 200) return Key;
  return false;
};

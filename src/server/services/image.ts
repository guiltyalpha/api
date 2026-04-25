import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { ImageDto } from '../../db/types/interfaces/ImageDto';
import { getConfig } from '../config';
import { nanoid } from 'nanoid';
import sharp from 'sharp';

export const saveImage = async (saveImageDto: ImageDto) => {
  const { S3_BUCKET, S3_ENDPOINT, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION } = getConfig();

  const Key = nanoid(10) + '.' + saveImageDto.mimeType.split('/')[1];

  const data = await new S3Client({
    endpoint: S3_ENDPOINT,
    forcePathStyle: true,
    region: AWS_REGION,
    credentials: {
      accessKeyId: AWS_ACCESS_KEY_ID,
      secretAccessKey: AWS_SECRET_ACCESS_KEY,
    },
  }).send(
    new PutObjectCommand({
      Bucket: S3_BUCKET,
      Key,
      Body: saveImageDto.data,
      ContentType: saveImageDto.mimeType,
      CacheControl: 'max-age=31536000',
    }),
  );

  if (data?.$metadata?.httpStatusCode === 200) return Key;
  return false;
};

export const compressImage = async (buffer: Buffer, width?: number) => {
  return await sharp(buffer)
    .resize({ width: width || 96 })
    .png({ quality: 50 })
    .toBuffer();
};

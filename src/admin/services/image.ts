import AWS from 'aws-sdk';
import { nanoid } from 'nanoid';

import { ImageDto } from '../types/dto/ImageDto';
import { getConfig } from '../config';
import { generateS3Path } from '../../server/services/generateS3Path';

export const saveImage = async (saveImageDto: ImageDto) => {
  const { S3_BUCKET } = getConfig();

  const params = {
    Bucket: S3_BUCKET,
    Key: nanoid(10) + '.' + saveImageDto.mimeType.split('/')[1],
    Body: saveImageDto.data,
    ContentType: saveImageDto.mimeType,
    CacheControl: 'max-age=31536000',
  };

  const s3 = new AWS.S3();

  const res = await s3.upload(params).promise();

  return { url: res.Key, urlForMarkdown: generateS3Path(res.Key) };
};

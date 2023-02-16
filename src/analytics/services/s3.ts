import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getConfig } from '../config';

export const uploadToS3 = async (csvData) => {
  const { S3_ANALYTICS_BUCKET } = getConfig();

  const uploadParams = {
    Bucket: S3_ANALYTICS_BUCKET,
    Key: 'personal-data.csv',
    Body: csvData,
    ContentType: 'text/csv',
  };

  await new S3Client({}).send(new PutObjectCommand(uploadParams));
  return 'personal-data.csv';
};

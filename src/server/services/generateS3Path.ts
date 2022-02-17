import { getConfig } from '../config';

export const generateS3Path = (fileName: string) => {
  const { S3_BUCKET } = getConfig();

  const fullUrl = 'https://' + S3_BUCKET + '.s3.amazonaws.com/' + fileName;

  return fullUrl;
};

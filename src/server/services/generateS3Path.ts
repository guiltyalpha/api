import { getConfig } from '../config';
const { S3_PUBLIC_URL, S3_BUCKET } = getConfig();

export const generateS3Path = (fileName: string | null | undefined) => {
  if (!fileName) return fileName;

  return `${S3_PUBLIC_URL}/${S3_BUCKET}/${fileName}`;
};

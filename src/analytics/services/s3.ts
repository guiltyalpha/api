import AWS from 'aws-sdk';

import { getConfig } from '../config';

export const uploadToS3 = async (csvData) => {
  const { S3_ANALYTICS_BUCKET } = getConfig();

  console.log(S3_ANALYTICS_BUCKET);
  const params = {
    Bucket: S3_ANALYTICS_BUCKET,
    Key: `personal-data.csv`,
    // ACL: 'public-read',
    Body: csvData,
    ContentType: 'text/csv',
  };

  const s3 = new AWS.S3();

  const res = await s3.upload(params).promise();

  return res.Key;
};

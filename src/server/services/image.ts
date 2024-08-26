// import { nanoid } from 'nanoid';
import { getConfig } from '../config';
// import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { ImageDto } from '../../db/types/interfaces/ImageDto';
import sharp from 'sharp';
import { initializeApp } from '@firebase/app';
import { getMetadata, getStorage, ref, uploadBytesResumable } from 'firebase/storage';
import { BadRequestError, BadRequestErrorKeys, InternalServerError } from '../errors';

const { FIREBASE_BUCKET_URL, FIREBASE_PROJECT_ID, FIREBASE_AUTH_URI, FIREBASE_GOOGLE_CLIENT_ID } = getConfig();

const json = {
  type: 'service_account',
  project_id: FIREBASE_PROJECT_ID,
  client_id: FIREBASE_GOOGLE_CLIENT_ID,
  auth_uri: FIREBASE_AUTH_URI,
  universe_domain: 'googleapis.com',
};

const defaultProject = initializeApp(json as any);
const storage = getStorage(defaultProject, FIREBASE_BUCKET_URL);

// if you provide a imageUrl, method will rewrite existing image
export const saveImage = async (saveImageDto: ImageDto, imageUrl?: string) => {
  //   const { S3_BUCKET, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION } = getConfig();

  const firebaseStorageUrlPattern =
    // eslint-disable-next-line no-useless-escape
    /^https:\/\/firebasestorage\.googleapis\.com\/v0\/b\/[^\/]+\/o\/[^\/?]+\.([^\/?#]+)(?:\?[^#]*)?(?:#.*)?$/;

  // Validate download URL structure
  if (imageUrl && !firebaseStorageUrlPattern.test(imageUrl)) {
    throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided, 'Image upload failed');
  }

  const imageNameWithExtension = imageUrl ? imageUrl.substring(imageUrl.lastIndexOf('/') + 1).split('?')[0] : null;
  const imageName = imageNameWithExtension?.substring(0, imageNameWithExtension.lastIndexOf('.'));

  try {
    const uniqueName = imageUrl ? imageName : `fireBase_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;

    const fileExtension = saveImageDto.name.split('.').pop();
    const storageRef = ref(storage, uniqueName + '.' + fileExtension);
    await uploadBytesResumable(storageRef, saveImageDto.data, {
      contentDisposition: 'inline',
      contentType: `image/${fileExtension}`,
    });
    const metadata = await getMetadata(storageRef);

    return metadata.fullPath;
  } catch (error) {
    throw new InternalServerError('ImageUploadFileTooFireBase', `uploadImage to fire base error:${error}`);
  }

  //   const Key = nanoid(10) + '.' + saveImageDto.mimeType.split('/')[1];

  //   const uploadParams = {
  //     Bucket: S3_BUCKET,
  //     Key,
  //     Body: saveImageDto.data,
  //     ContentType: saveImageDto.mimeType,
  //     CacheControl: 'max-age=31536000',
  //   };

  //   const data = await new S3Client({
  //     credentials: {
  //       accessKeyId: AWS_ACCESS_KEY_ID,
  //       secretAccessKey: AWS_SECRET_ACCESS_KEY,
  //     },
  //     region: AWS_REGION,
  //   }).send(new PutObjectCommand(uploadParams));
  //   if (data?.$metadata?.httpStatusCode === 200) return Key;
  //   return false;
};

export const compressImage = async (buffer: Buffer, width?: number) => {
  return await sharp(buffer)
    .resize({ width: width || 96 })
    .png({ quality: 50 })
    .toBuffer();
};

import { ImageMimeType } from '../../../../../db/types/interfaces/ImageDto';
import { saveImage } from '../../../image';

export const isImageLoyaltyTask = async (requestBody) => {
  const compressedSize = requestBody.buffer.toString().length;
  const fileName = `imageUploadTask_${requestBody.originalname}_${new Date().getTime()}`;
  const imageUrl = await saveImage({
    name: fileName,
    data: compressedSize.buffer,
    size: compressedSize,
    mimeType: ImageMimeType.PNG,
  });
  return {
    status: true,
    json: {
      imageUrl,
    },
  };
};

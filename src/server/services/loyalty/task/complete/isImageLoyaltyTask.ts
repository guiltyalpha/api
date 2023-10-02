import { saveImage } from '../../../image';

export const isImageLoyaltyTask = async (requestBody) => {
  const imgSrc = await saveImage(requestBody);

  return {
    status: true,
    json: {
      imgSrc,
    },
  };
};

import { getRepository } from 'typeorm';

import { Presale } from '../../db/entity/Presale';
import { generateS3Path } from './generateS3Path';

export const getPresales = async () => {
  const presales = await getRepository(Presale).find();

  const formatedPresales = presales.map((x) => {
    x.backgroundImage = generateS3Path(x.backgroundImage);
    x.avatar = generateS3Path(x.avatar);

    return x;
  });

  return formatedPresales;
};

export const getPresale = async (id: Presale['id']) => {
  const presale = await getRepository(Presale).findOne({ id });

  return presale;
};

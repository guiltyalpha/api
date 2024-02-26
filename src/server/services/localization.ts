import { getRepository } from 'typeorm';
import { Localization } from '../../db/entity';
import { RequestLogger } from './logger';

const log = new RequestLogger();
export const getLocalization = async (objId: string, language?: string, fieldType?: string) => {
  log.info(
    { originalUrl: 'getLocalization method called' },
    { message: 'getLocalization', objId: objId, lang: language, fieldType: fieldType },
  );
  if (language != 'en' && language != undefined) {
    return await getRepository(Localization)
      .findOne({
        where: {
          objId: objId,
          lang: language,
          fieldType: fieldType,
        },
      })
      .then((data) => {
        if (data != null) {
          return data.body;
        } else {
          return;
        }
      });
  }
  return;
};

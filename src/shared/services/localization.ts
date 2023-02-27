import { getRepository } from 'typeorm';
import { Localization } from '../../db/entity';
import { logger } from '../../shared/logger';

const log = logger(__filename);
export const getLocalization = async (objId: string, language?: string, fieldType?: string) => {
  const $log = log.child({ traceId: objId, method: 'getLocalization' });
  $log.trace('getLocalization');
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

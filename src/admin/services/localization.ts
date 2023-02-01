import { getRepository } from 'typeorm';
import { Localization } from '../../db/entity/Localization';
// @ts-ignore
import { v3 } from '@google-cloud/translate';
import { logger } from '../../shared/logger';

const log = logger(__filename);

interface CreateLocalization {
  objKey: string;
  body: string;
  sourceLanguage: string;
  objId: string;
}

export const getLocalization = async (objKey, language: string) => {
  return await getRepository(Localization).findOneOrFail({
    where: {
      objKey: objKey,
      lang: language,
    },
  });
};

// export const saveLocalization = async (localizationData: CreateLocalization) => {
//   await translate(localizationData.body, localizationData.targetLanguages).then((data) => {
//     for (let i = 0; i < data; i++) {
//       localizationData.body = await translation[0].promise();
//       await getRepository(Localization).save(localizationData);
//     };
//   });
//
// };

export const saveLocalization = async (localizationData: CreateLocalization, targetLanguages: string[]) => {
  const translationClient = new v3.TranslationServiceClient();
  return await translationClient
    .batchTranslateText({
      parent: localizationData.body,
      targetLanguageCodes: targetLanguages,
      sourceLanguageCode: localizationData.sourceLanguage || 'english',
      outputConfig: {},
      inputConfigs: [],
    })
    .then(async (data) => {
      if (data == undefined) {
        throw new Error(JSON.stringify('unable to translate '));
      }
      for (const record in data) {
        localizationData.body = record;
        await getRepository(Localization).save(localizationData);
      }
    })
    .catch((error) => log.error(error, 'ERROR'));
};

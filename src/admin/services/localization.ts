import { getRepository } from 'typeorm';
import { TranslationServiceClient } from '@google-cloud/translate';
import jsonfile = require('jsonfile');
import { Localization } from '../../db/entity';
import { getConfig } from '../config';
import { CreateLocalizationDto } from '../types/dto/LozalizationDto';

const loyaltyTaskMapping = (loyaltyTask: Localization, data: CreateLocalizationDto, text: string) => {
  loyaltyTask.body = text || null;
  loyaltyTask.lang = data.language;
  loyaltyTask.objId = data.objId;
  return loyaltyTask;
};

const dataToLocalization = (localization: CreateLocalizationDto, description: string) => {
  return loyaltyTaskMapping(new Localization(), localization, description);
};

export const saveLocalization = async (
  createLocalization: CreateLocalizationDto,
  targetLanguages: string[] | undefined,
) => {
  if (typeof createLocalization.body === 'string') {
    for (const language in targetLanguages) {
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      const body = await getTranslation(createLocalization.body!, targetLanguages[language]).then((data) => {
        if (data != null || data != undefined) {
          return data;
        } else {
          return 'unable to translate';
        }
      });
      createLocalization.language = targetLanguages[language];
      const localization = dataToLocalization(createLocalization, body);
      await getRepository(Localization).save(localization);
    }
  }
};

export const getTranslation = async (body: string, targetLanguage: string) => {
  const config = getConfig();
  const projectId = config.GOOGLE_TRANSLATE_PROJECT_ID;
  const location = 'global';
  await AuthorizeGoogleTranslate();
  const translationClient = new TranslationServiceClient({
    client_id: config.GOOGLE_TRANSLATION_CLIENT_ID,
    client_secret: config.GOOGLE_TRANSLATION_CLIENT_SECRET,
    quota_project_id: projectId,
    refresh_token: config.GOOGLE_TRANSLATION_REFRESH_TOKEN,
    type: 'authorized_user',
  });
  const request = {
    parent: `projects/${projectId}/locations/${location}`,
    contents: [body],
    mimeType: 'text/plain', // mime types: text/plain, text/html
    sourceLanguageCode: 'en',
    targetLanguageCode: targetLanguage,
  };
  return await translationClient.translateText(request).then(async (data) => {
    if (data != null || data != undefined) {
      if (data[0].translations != null || data[0].translations != undefined) {
        return data[0].translations[0].translatedText;
      }
    }
  });
};

export const AuthorizeGoogleTranslate = async () => {
  const config = await getConfig();

  await jsonfile.writeFile('application_default_credentials.json', {
    client_id: config.GOOGLE_TRANSLATION_CLIENT_ID,
  });
  await jsonfile.writeFile('application_default_credentials.json', {
    client_secret: config.GOOGLE_TRANSLATION_CLIENT_SECRET,
  });
  await jsonfile.writeFile('application_default_credentials.json', {
    quota_project_id: config.GOOGLE_TRANSLATE_PROJECT_ID,
  });
  await jsonfile.writeFile('application_default_credentials.json', {
    refresh_token: config.GOOGLE_TRANSLATION_REFRESH_TOKEN,
  });
  await jsonfile.writeFile('application_default_credentials.json', {
    client_id: config.GOOGLE_TRANSLATION_CLIENT_ID,
    client_secret: config.GOOGLE_TRANSLATION_CLIENT_SECRET,
    quota_project_id: config.GOOGLE_TRANSLATE_PROJECT_ID,
    refresh_token: config.GOOGLE_TRANSLATION_REFRESH_TOKEN,
    type: 'authorized_user',
  });
};

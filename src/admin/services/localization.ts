import fs from 'fs';
import { getRepository } from 'typeorm';
import { TranslationServiceClient } from '@google-cloud/translate';
import jsonfile = require('jsonfile');
import { Localization } from '../../db/entity';
import { getConfig } from '../config';
import { CreateLocalizationDto } from '../types/dto/LozalizationDto';

const LOCALIZATION_CRDS_FILE_PATH = 'application_default_credentials.json';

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
  if (targetLanguages && targetLanguages.length > 0) {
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
  }
};

export const getTranslation = async (body: string, targetLanguage: string) => {
  const config = getConfig();
  const projectId = config.GOOGLE_TRANSLATE_DEV_PROJECT;
  const client_email = config.GOOGLE_TRANSLATE_DEV_CLIENT_EMAIL;
  const location = 'global';
  await AuthorizeGoogleTranslate();
  const translationClient = new TranslationServiceClient();
  const request = {
    parent: `projects/${projectId}/locations/${location}`,
    client_email: client_email,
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
  const fileExist = fs.existsSync(LOCALIZATION_CRDS_FILE_PATH);
  let creds: any = {};
  if (fileExist) {
    creds = jsonfile.readFileSync(LOCALIZATION_CRDS_FILE_PATH);
  }
  if (
    creds.private_key_id !== config.GOOGLE_TRANSLATE_DEV_KEY_ID ||
    creds.private_key !== config.GOOGLE_TRANSLATE_DEV_KEY.replace(/\\n/g, `\n`)
  ) {
    await jsonfile.writeFile(LOCALIZATION_CRDS_FILE_PATH, {
      type: 'service_account',
      project_id: config.GOOGLE_TRANSLATE_DEV_PROJECT,
      private_key_id: config.GOOGLE_TRANSLATE_DEV_KEY_ID,
      private_key: String.raw`${config.GOOGLE_TRANSLATE_DEV_KEY.replace(/\\n/g, `\n`)}`,
      client_email: config.GOOGLE_TRANSLATE_DEV_CLIENT_EMAIL,
      client_id: config.GOOGLE_TRANSLATE_DEV_CLIENT_ID,
      auth_uri: config.GOOGLE_TRANSLATE_DEV_AUTH_URI,
      token_uri: config.GOOGLE_TRANSLATE_DEV_TOKEN_URI,
      auth_provider_x509_cert_url: config.GOOGLE_TRANSLATE_DEV_AUTH,
      client_x509_cert_url: config.GOOGLE_TRANSLATE_DEV_CLIENT,
    });
  }
};

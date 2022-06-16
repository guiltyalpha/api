import { createQueryBuilder } from 'typeorm';

import { EmailSubscription } from '../../db/entity/EmailSubscription';
import { EmailSubscriptionDto } from '../types/dto/EmailSubscriptionDto';
import { verifyCaptcha } from './recaptcha';

export const subscribeEmail = async (data: EmailSubscriptionDto) => {
  const recaptchaTokenVerified = await verifyCaptcha(data.reCaptchaToken);

  if (!recaptchaTokenVerified) throw new Error('captcha token is not verified');

  const emailSubsription = new EmailSubscription();

  emailSubsription.email = data.email;

  await createQueryBuilder().insert().into(EmailSubscription).values(emailSubsription).orIgnore(true).execute();
};

import { EmailUser } from '../../db/entity';
import { emailUserModel } from '../../db/models/emailUserModel';

import { getConfig } from '../../shared/config';
import { BadRequestError, BadRequestTypes } from '../../shared/errors/BadRequestError';
import { RateLimitError } from '../../shared/errors/RateLimitError';
import { getLimitInfo } from './2fa/2faSmsLimits';

const config = getConfig();

export const checkEmailAndSmsLimits = async (email: string): Promise<EmailUser> => {
  try {
    const emailUser = await emailUserModel.getByEmailJoinedWithTwoFactorAuth(email);
        
    if(emailUser && (!emailUser.investor || !emailUser.confirmed)) {
        throw new BadRequestError(BadRequestTypes.EmailIsNotVerified);
    }

    if(emailUser.investor && !emailUser.investor.twoFactorAuth) {
        throw new BadRequestError(BadRequestTypes.UserHasNotTwoFactorAuth);
    }

    if (emailUser.investor?.twoFactorAuth?.phoneNumber) {
        const { isLimitUsed, isRetryLimitUsed } = await getLimitInfo(emailUser.investor.id);
        if (isLimitUsed) throw new RateLimitError('Limit sms is used');
        if (isRetryLimitUsed) throw new BadRequestError(BadRequestTypes.RetrySendCodeLimit);
        return emailUser;
    } else {
        throw new BadRequestError(BadRequestTypes.EmailIsNotVerified);
    }
  } catch (error) {
    throw error;
  }
};

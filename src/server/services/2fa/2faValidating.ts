import { twoFactorAuthModel } from '../../../db/models/twoFactorAuthModel';
import { twoFactorCodeSendHistoryModel } from '../../../db/models/twoFactorCodeSendHistoryModel';
import { logger } from '../../../shared/logger';
import { twilioApiService } from '../../../shared/services/apis/twilioApiService';

const log = logger(__filename);

export const sendCodeToInvestor = async (investorId: number, phoneNumber: string) => {
  try {
    log.info(`Send auth code to investor: ${investorId}`);
    await twilioApiService.sendCode(phoneNumber);
  } catch (error) {
    log.error(error, 'When try to send verify sms twilio');
  }
  await twoFactorCodeSendHistoryModel.save(investorId);
};

export const codeValidating = async (phoneNumber: string, code: string) => {
  try {
    log.info(`Send validating request`);
    const result = await twilioApiService.fetchVerified(phoneNumber, code);
    return result.status === 'approved';
  } catch (error) {
    log.error(error, 'When try to verify sms twilio');
    return false;
  }
};

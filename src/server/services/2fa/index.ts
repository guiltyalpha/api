import { BadRequestError } from '../../../shared/errors/BadRequestError';
import { generateEntryResponse } from '../entry/jwt';
import {
  confirm2FALogin,
  confirm2FARecord,
  generateUniqueCode,
  getRecordByCode,
  getRecordByInvestorAndCode,
  isValidatedCode,
  saveCode,
  saveRecord,
} from './2faCode';
import { isLimitUsed } from './2faSmsLimits';
import { sendSmsToInvestor } from './2faSmsSending';

export const connect2FA = async (investorId: number, phoneNumber: string) => {
  const code = await generateUniqueCode();
  await saveRecord(investorId, code, phoneNumber);
  await sendSmsToInvestor(investorId, code);
};

export const confirm2FA = async (investorId: number, code: number) => {
  const record = await getRecordByCode(code);
  if (!isValidatedCode(record)) throw new BadRequestError(1001, 'Code is not correct');

  await confirm2FARecord(investorId);
};

export const confirmLogin = async (investorId: number, code: number) => {
  const record = await getRecordByInvestorAndCode(investorId, code);
  if (!record || !isValidatedCode(record)) throw new BadRequestError(1001, 'Code is not correct');

  await confirm2FALogin(record.investorId);
  return generateEntryResponse(record.investorId);
};

export const generateAndSendCode = async (investorId: number) => {
  const isUsedLimit = await isLimitUsed(investorId);
  if (isUsedLimit) throw new Error('Limit sms is used');

  const code = await generateUniqueCode();
  await saveCode(investorId, code);
  await sendSmsToInvestor(investorId, code);
};

import { TwoFactorAuth } from '../../../db/entity';
import { twoFactorAuthModel } from '../../../db/models/twoFactorAuthModel';

export const generateUniqueCode = async () => {
  let isGenerated = false;
  let code: number;
  do {
    code = generateRandomCode();

    const uniqueCode = await isUniqueCode(code);
    if (uniqueCode) isGenerated = true;
  } while (!isGenerated);

  return code;
};

export const saveRecord = async (investorId: number, code: number, phoneNumber: string) => {
  return twoFactorAuthModel.save({
    investorId,
    code,
    phoneNumber,
  });
};

export const saveCode = async (investorId: number, code: number) => {
  return twoFactorAuthModel.saveCode(investorId, code);
};

export const getRecordByCode = async (code: number) => {
  return twoFactorAuthModel.findByCode(code);
};
export const getRecordByInvestorAndCode = async (investorId: number, code: number) => {
  return twoFactorAuthModel.findByInvestorAndCode(investorId, code);
};

export const isValidatedCode = (record: TwoFactorAuth | undefined) => {
  if (!record) return false;
  return new Date(record.generatedAt.getTime() + 24 * 60_000) > new Date();
};

export const confirm2FARecord = (investorId: number) => {
  return twoFactorAuthModel.confirm(investorId);
};

export const confirm2FALogin = (investorId: number) => {
  return twoFactorAuthModel.confirmLogin(investorId);
};

const isUniqueCode = async (code: number) => {
  const recordWithCode = await twoFactorAuthModel.findByCode(code);

  return !recordWithCode;
};

const generateRandomCode = () => {
  return Math.floor(Math.random() * 900_000) + 100_000;
};

import { twoFactorAuthModel } from '../../../db/models/twoFactorAuthModel';
import { twoFactorCodeSendHistoryModel } from '../../../db/models/twoFactorCodeSendHistoryModel';

export const sendSmsToInvestor = async (investorId: number, code: number) => {
  const twoFactorRecord = await twoFactorAuthModel.findByInvestorId(investorId);
  if (!twoFactorRecord) throw new Error(`Investor id: ${investorId} did not connect 2fa`);
  // twilio send
  console.log(code);
  await twoFactorCodeSendHistoryModel.save(investorId);
};

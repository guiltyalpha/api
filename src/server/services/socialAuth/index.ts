import { emailUserModel, phoneUserModel, twitterUserModel, walletUserModel } from '../../../db/models';
import { googleUserModel } from '../../../db/models/googleUserModel';

export const countLoginConnections = async (investorId: number) => {
  const [twitterUser, walletUser, googleUser, emailUser, phoneUser] = await Promise.all([
    await twitterUserModel.getByInvestorId(investorId),
    await walletUserModel.getByInvestorId(investorId),
    await googleUserModel.getByInvestorId(investorId),
    await emailUserModel.getByInvestorId(investorId),
    await phoneUserModel.getByInvestorId(investorId),
  ]);

  const truthyValues = [twitterUser, walletUser, googleUser, emailUser, phoneUser].filter(Boolean);
  return truthyValues.length;
};

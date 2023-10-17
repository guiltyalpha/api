import { twitterTokenModel, walletUserModel } from '../../../db/models';
import { googleUserModel } from '../../../db/models/googleUserModel';

export const countLoginConnections = async (investorId: number) => {
  const [twitterUser, walletUser, googleUser] = await Promise.all([
    await twitterTokenModel.getByInvestorId(investorId),
    await walletUserModel.getByInvestorId(investorId),
    await googleUserModel.getByInvestorId(investorId),
  ]);

  const truthyValues = [twitterUser, walletUser, googleUser].filter(Boolean);
  return truthyValues.length;
};

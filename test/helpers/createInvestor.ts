import { dbConnection, TestDb } from '../testDb';

import { User, ReferralInfo } from '../../src/db/entity';

export const createInvestor = async (investorData) => {
  const connection = await dbConnection();
  const db = new TestDb(connection);
  const investor = await db.save<User>(User, investorData);
  const referralInfo = await db.save<ReferralInfo>(ReferralInfo, { investor });
  referralInfo.referrals = [];
  return { investor, referralInfo };
};

import 'jest';
import { Connection } from 'typeorm';

import { referralInfoModel } from '../../src/db/models/referralInfoModel';
import { createInvestor } from '../helpers/createInvestor';

import { Investor, ReferralInfo } from '../../src/db/entity';

import { investors } from '../assets/referral/inverstorsReferral';

import { dbConnection, TestDb } from '../testDb';

describe('test referralAdding', () => {
  let connection: Connection;
  let db: TestDb;

  beforeAll(async () => {
    connection = await dbConnection();
    db = new TestDb(connection);

    const referralInfoIds: number[] = await db.findAllIds(ReferralInfo);
    const investorIds: number[] = await db.findAllIds(Investor);

    await db.deleteByIds(ReferralInfo, referralInfoIds);
    await db.deleteByIds(Investor, investorIds);
  });

  afterEach(async () => {
    const referralInfoIds: number[] = await db.findAllIds(ReferralInfo);
    const investorIds: number[] = await db.findAllIds(Investor);

    await db.deleteByIds(ReferralInfo, referralInfoIds);
    await db.deleteByIds(Investor, investorIds);
  });

  afterAll(async () => {
    await connection.close();
  });

  test('successfully add referral', async () => {
    const mainInvestorData = await createInvestor(investors.main);

    const a1InvestorData = await createInvestor(investors.a1);

    await referralInfoModel.addReferral(mainInvestorData.referralInfo, a1InvestorData.referralInfo);
    const checkedReferralInfo: ReferralInfo = await db.findOneById(ReferralInfo, a1InvestorData.referralInfo.id);
    expect(checkedReferralInfo.referrersGroupIds[0]).toEqual(mainInvestorData.referralInfo.id);
  });

  test('successfully add referral tree', async () => {
    const mainInvestorData = await createInvestor(investors.main);

    const a1InvestorData = await createInvestor(investors.a1);
    const a2InvestorData = await createInvestor(investors.a2);
    const a3InvestorData = await createInvestor(investors.a3);

    await referralInfoModel.addReferral(mainInvestorData.referralInfo, a1InvestorData.referralInfo);
    await referralInfoModel.addReferral(a1InvestorData.referralInfo, a2InvestorData.referralInfo);
    await referralInfoModel.addReferral(a2InvestorData.referralInfo, a3InvestorData.referralInfo);
    const checkeda1ReferralInfo: ReferralInfo = await db.findOneById(ReferralInfo, a1InvestorData.referralInfo.id);

    expect(checkeda1ReferralInfo.referrersGroupIds[0]).toEqual(mainInvestorData.referralInfo.id);

    const checkeda2ReferralInfo: ReferralInfo = await db.findOneById(ReferralInfo, a2InvestorData.referralInfo.id);
    expect(checkeda2ReferralInfo.referrersGroupIds[0]).toEqual(mainInvestorData.referralInfo.id);
    expect(checkeda2ReferralInfo.referrersGroupIds[1]).toEqual(a1InvestorData.referralInfo.id);

    const checkeda3ReferralInfo: ReferralInfo = await db.findOneById(ReferralInfo, a3InvestorData.referralInfo.id);
    expect(checkeda3ReferralInfo.referrersGroupIds[0]).toEqual(mainInvestorData.referralInfo.id);
    expect(checkeda3ReferralInfo.referrersGroupIds[1]).toEqual(a1InvestorData.referralInfo.id);
    expect(checkeda3ReferralInfo.referrersGroupIds[2]).toEqual(a2InvestorData.referralInfo.id);
  });

  test('should not add referral with own tree', async () => {
    const mainInvestorData = await createInvestor(investors.main);

    const a1InvestorData = await createInvestor(investors.a1);
    const a2InvestorData = await createInvestor(investors.a2);
    const a3InvestorData = await createInvestor(investors.a3);

    await referralInfoModel.addReferral(a1InvestorData.referralInfo, a2InvestorData.referralInfo);
    await referralInfoModel.addReferral(a2InvestorData.referralInfo, a3InvestorData.referralInfo);

    const uppdateda1ReferralInfo: ReferralInfo = await db.findOneById(ReferralInfo, a1InvestorData.referralInfo.id, [
      'referrals',
    ]);

    await referralInfoModel.addReferral(mainInvestorData.referralInfo, uppdateda1ReferralInfo);

    const checkeda1ReferralInfo: ReferralInfo = await db.findOneById(ReferralInfo, a1InvestorData.referralInfo.id);
    expect(checkeda1ReferralInfo.referrersGroupIds.length).toEqual(0);
  });
});

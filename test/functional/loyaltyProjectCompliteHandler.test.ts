import 'jest';
import { Connection } from 'typeorm';

import { handleCompletedLoyaltyProjects } from '../../src/server/services/loyalty/loyaltyProjectCompliteHandler';
import { setTokensAvailableToClaim } from '../../src/admin/services/loyalty/setTokensAvailableToClaim';
import { getInvestorInfo } from '../../src/server/services/investor';
import { referralInfoModel } from '../../src/db/models/referralInfoModel';

import { createInvestor } from '../helpers/createInvestor';

import {
  Investor,
  LoyaltyProject,
  LoyaltyProjectProgress,
  ReferralInfo,
  LoyaltyProjectTokensEarnRule,
  ReferralRanksRule,
  TokensStorage,
  TokensStorageHistory,
  InvestorLevelsRule,
} from '../../src/db/entity';

import { calculateProfitTable } from '../../src/shared/services/loyaltyProjectTokensEarnRule';
import { claimReferralTokens } from '../../src/server/services/investor';

import { AssetLoyaltyProjectType, createLoyaltyProject } from '../assets/loyaltyProject';
import { investors } from '../assets/referral/inverstorsReferral';
import { loyaltyProjectProgressTemplate, earnedPoints } from '../assets/referral/loyaltyProjectsProgreses';
import { loyaltyProjectTokensEarnRules } from '../assets/referral/loyaltyProjectTokensEarnRules';
import { referralRanksRules } from '../assets/referral/referralRanksRule';
import { investorsLevels } from '../assets/referral/investorLevelsRule';

import { dbConnection, TestDb } from '../testDb';

describe('test loyaltyProjectCompliteHandler', () => {
  let connection: Connection;
  let db: TestDb;

  beforeAll(async () => {
    connection = await dbConnection();
    db = new TestDb(connection);

    const referralRanksRuleIds: number[] = await db.findAllIds(ReferralRanksRule);
    const loyaltyProjectTokensEarnRuleIds: number[] = await db.findAllIds(LoyaltyProjectTokensEarnRule);
    const referralInfoIds: number[] = await db.findAllIds(ReferralInfo);
    const loyaltyProjectProgressIds: number[] = await db.findAllIds(LoyaltyProjectProgress);
    const loyaltyProjectIds: number[] = await db.findAllIds(LoyaltyProject);
    const investorIds: number[] = await db.findAllIds(Investor);
    const tokensStorageIds: number[] = await db.findAllIds(TokensStorage);
    const tokensStorageHistoryIds: number[] = await db.findAllIds(TokensStorageHistory);
    const investorLevelsRuleIds: number[] = await db.findAllIds(InvestorLevelsRule);

    await db.deleteByIds(InvestorLevelsRule, investorLevelsRuleIds);
    await db.deleteByIds(LoyaltyProjectTokensEarnRule, loyaltyProjectTokensEarnRuleIds);
    await db.deleteByIds(LoyaltyProjectProgress, loyaltyProjectProgressIds);
    await db.deleteByIds(LoyaltyProject, loyaltyProjectIds);
    await db.deleteByIds(ReferralInfo, referralInfoIds);
    await db.deleteByIds(Investor, investorIds);
    await db.deleteByIds(TokensStorage, tokensStorageIds);
    await db.deleteByIds(TokensStorageHistory, tokensStorageHistoryIds);
    await db.deleteByIds(ReferralRanksRule, referralRanksRuleIds);

    for (const rule of loyaltyProjectTokensEarnRules.rules) {
      await db.save<LoyaltyProjectTokensEarnRule>(LoyaltyProjectTokensEarnRule, rule);
    }

    for (const rule of investorsLevels) {
      await db.save<InvestorLevelsRule>(InvestorLevelsRule, rule);
    }

    for (const rule of referralRanksRules) {
      await db.save<ReferralRanksRule>(ReferralRanksRule, rule);
    }
  });

  afterAll(async () => {
    await connection.close();
  });

  test('test calculateProfitTable', async () => {
    const loyaltyProject = createLoyaltyProject(AssetLoyaltyProjectType.Expired);
    const rules = await calculateProfitTable(loyaltyProject.alTokensAmountReward);

    expect(rules).not.toBeNull();
  });

  test('test loyaltyProjectCompliteHandler sshould correctly complite loyaltyProject', async () => {
    // Preparing test DATA

    const loyaltyProject = createLoyaltyProject(AssetLoyaltyProjectType.Expired);
    const activeLoyaltyProject = await db.save<LoyaltyProject>(LoyaltyProject, loyaltyProject);
    await db.save<LoyaltyProject>(LoyaltyProject, loyaltyProject);

    const mainInvestorData = await createInvestor(investors.main);
    await db.save<LoyaltyProjectProgress>(
      LoyaltyProjectProgress,
      loyaltyProjectProgressTemplate(mainInvestorData.investor, activeLoyaltyProject, earnedPoints.mainInvestor),
    );

    const a1InvestorData = await createInvestor(investors.a1);
    await db.save<LoyaltyProjectProgress>(
      LoyaltyProjectProgress,
      loyaltyProjectProgressTemplate(a1InvestorData.investor, activeLoyaltyProject, earnedPoints.a1Investor),
    );
    await referralInfoModel.addReferral(mainInvestorData.referralInfo, a1InvestorData.referralInfo);

    const a2InvestorData = await createInvestor(investors.a2);
    await db.save<LoyaltyProjectProgress>(
      LoyaltyProjectProgress,
      loyaltyProjectProgressTemplate(a2InvestorData.investor, activeLoyaltyProject, earnedPoints.a2Investor),
    );
    await referralInfoModel.addReferral(mainInvestorData.referralInfo, a2InvestorData.referralInfo);

    const a3InvestorData = await createInvestor(investors.a3);
    await db.save<LoyaltyProjectProgress>(
      LoyaltyProjectProgress,
      loyaltyProjectProgressTemplate(a3InvestorData.investor, activeLoyaltyProject, earnedPoints.a3Investor),
    );
    await referralInfoModel.addReferral(mainInvestorData.referralInfo, a3InvestorData.referralInfo);

    const b1a1InvestorData = await createInvestor(investors.b1a1);
    await db.save<LoyaltyProjectProgress>(
      LoyaltyProjectProgress,
      loyaltyProjectProgressTemplate(b1a1InvestorData.investor, activeLoyaltyProject, earnedPoints.b1a1Investor),
    );
    await referralInfoModel.addReferral(a1InvestorData.referralInfo, b1a1InvestorData.referralInfo);

    const b2a1InvestorData = await createInvestor(investors.b2a1);
    await db.save<LoyaltyProjectProgress>(
      LoyaltyProjectProgress,
      loyaltyProjectProgressTemplate(b2a1InvestorData.investor, activeLoyaltyProject, earnedPoints.b2a1Investor),
    );
    await referralInfoModel.addReferral(a1InvestorData.referralInfo, b2a1InvestorData.referralInfo);

    const b3a1InvestorData = await createInvestor(investors.b3a1);
    await db.save<LoyaltyProjectProgress>(
      LoyaltyProjectProgress,
      loyaltyProjectProgressTemplate(b3a1InvestorData.investor, activeLoyaltyProject, earnedPoints.b3a1Investor),
    );
    await referralInfoModel.addReferral(a1InvestorData.referralInfo, b3a1InvestorData.referralInfo);

    const b1a2InvestorData = await createInvestor(investors.b1a2);
    await db.save<LoyaltyProjectProgress>(
      LoyaltyProjectProgress,
      loyaltyProjectProgressTemplate(b1a2InvestorData.investor, activeLoyaltyProject, earnedPoints.b1a2Investor),
    );
    await referralInfoModel.addReferral(a2InvestorData.referralInfo, b1a2InvestorData.referralInfo);

    const b2a2InvestorData = await createInvestor(investors.b2a2);
    await db.save<LoyaltyProjectProgress>(
      LoyaltyProjectProgress,
      loyaltyProjectProgressTemplate(b2a2InvestorData.investor, activeLoyaltyProject, earnedPoints.b2a2Investor),
    );
    await referralInfoModel.addReferral(a2InvestorData.referralInfo, b2a2InvestorData.referralInfo);

    const b3a2InvestorData = await createInvestor(investors.b3a2);
    await db.save<LoyaltyProjectProgress>(
      LoyaltyProjectProgress,
      loyaltyProjectProgressTemplate(b3a2InvestorData.investor, activeLoyaltyProject, earnedPoints.b3a2Investor),
    );
    await referralInfoModel.addReferral(a3InvestorData.referralInfo, b3a2InvestorData.referralInfo);

    const b1a3InvestorData = await createInvestor(investors.b1a3);
    await referralInfoModel.addReferral(a3InvestorData.referralInfo, b1a3InvestorData.referralInfo);

    const b2a3InvestorData = await createInvestor(investors.b2a3);
    await referralInfoModel.addReferral(a3InvestorData.referralInfo, b2a3InvestorData.referralInfo);

    const b3a3InvestorData = await createInvestor(investors.b3a3);
    await db.save<LoyaltyProjectProgress>(
      LoyaltyProjectProgress,
      loyaltyProjectProgressTemplate(b3a3InvestorData.investor, activeLoyaltyProject, earnedPoints.b3a3Investor),
    );
    await referralInfoModel.addReferral(a3InvestorData.referralInfo, b3a3InvestorData.referralInfo);

    // RUN TESTED UNIT
    await handleCompletedLoyaltyProjects();

<<<<<<< HEAD
    await getInvestorInfo(mainInvestorData.investor.id);
=======
    const investor = await getInvestorInfo(mainInvestorData.investor.id);
    investor;
>>>>>>> bugfix/CNLP-986-questprogress

    const tokenStorages: TokensStorage[] = await db.findAll(TokensStorage);
    expect(tokenStorages.length).toEqual(loyaltyProjectTokensEarnRules.rules[2].endPlace);
    const emptyStorages = tokenStorages.find((ts) => {
      ts.amount === 0;
    });
    expect(emptyStorages).toEqual(undefined);
    const tokenStoragesHistory: TokensStorageHistory[] = await db.findAll(TokensStorageHistory);
    expect(tokenStoragesHistory.length).toEqual(loyaltyProjectTokensEarnRules.rules[2].endPlace);

    const updatedMainReferalInfo: ReferralInfo = await db.findOneById(ReferralInfo, mainInvestorData.referralInfo.id);

    const rules = await calculateProfitTable(loyaltyProject.alTokensAmountReward);

    expect(updatedMainReferalInfo.personalVolume).toEqual(rules[0].rewardPerPlace);
    const mainInvestorExpertedGroupVolume =
      rules[1].numberOfPlces * rules[1].rewardPerPlace + rules[2].numberOfPlces * rules[2].rewardPerPlace;

    expect(updatedMainReferalInfo.groupVolume).toEqual(mainInvestorExpertedGroupVolume);

    const updatedReferralInfos = await setTokensAvailableToClaim();
    const updatedAvailableMainReferalInfo = updatedReferralInfos.find(
      (ri) => ri.id === mainInvestorData.referralInfo.id,
    );
    if (updatedAvailableMainReferalInfo) {
      expect(updatedAvailableMainReferalInfo.availableToClaim).toEqual(updatedMainReferalInfo.monthlyReferralVolume);
      expect(updatedAvailableMainReferalInfo.monthlyReferralVolume).toEqual(0);
      expect(updatedAvailableMainReferalInfo.groupVolume).toEqual(0);
      expect(updatedAvailableMainReferalInfo.personalVolume).toEqual(0);
    }

    claimReferralTokens(mainInvestorData.investor.id);
  });
});

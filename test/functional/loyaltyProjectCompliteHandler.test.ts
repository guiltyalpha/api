import 'jest';
import { Connection } from 'typeorm';

import { handleCompletedLoyaltyProjects } from '../../src/server/services/loyalty/loyaltyProjectCompliteHandler';
import { getInvestorInfo } from '../../src/server/services/investor';
import { setTokensAvailableToClaim } from '../../src/server/services/loyalty/setTokensAvailableToClaim';

import { createOrReplaceReferralRanksRule } from '../../src/admin/services/referralRanksRule';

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

import { calculateProfitTable } from '../../src/server/services/loyalty/loyaltyProjectTokensEarnRule';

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

    for (const rule of loyaltyProjectTokensEarnRules) {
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
    const rules = await calculateProfitTable(loyaltyProject.tokensAmount, 10);

    expect(rules).not.toBeNull();
    expect(rules[2].endPlace).toBe(loyaltyProjectTokensEarnRules[1].totalUsers);
  });

  test('test loyaltyProjectCompliteHandler sshould correctly complite loyaltyProject', async () => {
    // Preparing test DATA

    const loyaltyProject = createLoyaltyProject(AssetLoyaltyProjectType.Expired);
    const activeLoyaltyProject = await db.save<LoyaltyProject>(LoyaltyProject, loyaltyProject);
    await db.save<LoyaltyProject>(LoyaltyProject, loyaltyProject);

    const mainInvestor = await db.save<Investor>(Investor, investors.main);

    await db.save<LoyaltyProjectProgress>(
      LoyaltyProjectProgress,
      loyaltyProjectProgressTemplate(mainInvestor, activeLoyaltyProject, earnedPoints.mainInvestor),
    );
    const mainRefInfo = await db.save<ReferralInfo>(ReferralInfo, { investor: mainInvestor });

    const a1Investor = await db.save<Investor>(Investor, investors.a1);
    await db.save<LoyaltyProjectProgress>(
      LoyaltyProjectProgress,
      loyaltyProjectProgressTemplate(a1Investor, activeLoyaltyProject, earnedPoints.a1Investor),
    );
    const a1RefInfo = await db.save<ReferralInfo>(ReferralInfo, {
      investor: a1Investor,
      referrer: mainRefInfo,
      referrersGroupIds: [mainRefInfo.id],
    });
    const a2Investor = await db.save<Investor>(Investor, investors.a2);
    await db.save<LoyaltyProjectProgress>(
      LoyaltyProjectProgress,
      loyaltyProjectProgressTemplate(a2Investor, activeLoyaltyProject, earnedPoints.a2Investor),
    );
    const a2RefInfo = await db.save<ReferralInfo>(ReferralInfo, {
      investor: a2Investor,
      referrer: mainRefInfo,
      referrersGroupIds: [mainRefInfo.id],
    });
    const a3Investor = await db.save<Investor>(Investor, investors.a3);
    await db.save<LoyaltyProjectProgress>(
      LoyaltyProjectProgress,
      loyaltyProjectProgressTemplate(a3Investor, activeLoyaltyProject, earnedPoints.a3Investor),
    );
    const a3RefInfo = await db.save<ReferralInfo>(ReferralInfo, {
      investor: a3Investor,
      referrer: mainRefInfo,
      referrersGroupIds: [mainRefInfo.id],
    });

    const b1a1Investor = await db.save<Investor>(Investor, investors.b1a1);
    await db.save<LoyaltyProjectProgress>(
      LoyaltyProjectProgress,
      loyaltyProjectProgressTemplate(b1a1Investor, activeLoyaltyProject, earnedPoints.b1a1Investor),
    );
    await db.save<ReferralInfo>(ReferralInfo, {
      investor: b1a1Investor,
      referrer: a1RefInfo,
      referrersGroupIds: [mainRefInfo.id, a1RefInfo.id],
    });
    const b2a1Investor = await db.save<Investor>(Investor, investors.b2a1);
    await db.save<LoyaltyProjectProgress>(
      LoyaltyProjectProgress,
      loyaltyProjectProgressTemplate(b2a1Investor, activeLoyaltyProject, earnedPoints.b2a1Investor),
    );
    await db.save<ReferralInfo>(ReferralInfo, {
      investor: b2a1Investor,
      referrer: a1RefInfo,
      referrersGroupIds: [mainRefInfo.id, a1RefInfo.id],
    });
    const b3a1Investor = await db.save<Investor>(Investor, investors.b3a1);
    await db.save<LoyaltyProjectProgress>(
      LoyaltyProjectProgress,
      loyaltyProjectProgressTemplate(b3a1Investor, activeLoyaltyProject, earnedPoints.b3a1Investor),
    );
    await db.save<ReferralInfo>(ReferralInfo, {
      investor: b3a1Investor,
      referrer: a1RefInfo,
      referrersGroupIds: [mainRefInfo.id, a1RefInfo.id],
    });

    const b1a2Investor = await db.save<Investor>(Investor, investors.b1a2);
    await db.save<LoyaltyProjectProgress>(
      LoyaltyProjectProgress,
      loyaltyProjectProgressTemplate(b1a2Investor, activeLoyaltyProject, earnedPoints.b1a2Investor),
    );
    await db.save<ReferralInfo>(ReferralInfo, {
      investor: b1a2Investor,
      referrer: a2RefInfo,
      referrersGroupIds: [mainRefInfo.id, a2RefInfo.id],
    });
    const b2a2Investor = await db.save<Investor>(Investor, investors.b2a2);
    await db.save<LoyaltyProjectProgress>(
      LoyaltyProjectProgress,
      loyaltyProjectProgressTemplate(b2a2Investor, activeLoyaltyProject, earnedPoints.b2a2Investor),
    );
    await db.save<ReferralInfo>(ReferralInfo, {
      investor: b2a2Investor,
      referrer: a2RefInfo,
      referrersGroupIds: [mainRefInfo.id, a2RefInfo.id],
    });
    const b3a2Investor = await db.save<Investor>(Investor, investors.b3a2);
    await db.save<LoyaltyProjectProgress>(
      LoyaltyProjectProgress,
      loyaltyProjectProgressTemplate(b3a2Investor, activeLoyaltyProject, earnedPoints.b3a2Investor),
    );
    await db.save<ReferralInfo>(ReferralInfo, {
      investor: b3a2Investor,
      referrer: a2RefInfo,
      referrersGroupIds: [mainRefInfo.id, a2RefInfo.id],
    });

    const b1a3Investor = await db.save<Investor>(Investor, investors.b1a3);
    await db.save<ReferralInfo>(ReferralInfo, {
      investor: b1a3Investor,
      referrer: a3RefInfo,
      referrersGroupIds: [mainRefInfo.id, a3RefInfo.id],
    });
    const b2a3Investor = await db.save<Investor>(Investor, investors.b2a3);
    await db.save<ReferralInfo>(ReferralInfo, {
      investor: b2a3Investor,
      referrer: a3RefInfo,
      referrersGroupIds: [mainRefInfo.id, a3RefInfo.id],
    });
    const b3a3Investor = await db.save<Investor>(Investor, investors.b3a3);
    await db.save<LoyaltyProjectProgress>(
      LoyaltyProjectProgress,
      loyaltyProjectProgressTemplate(b3a3Investor, activeLoyaltyProject, earnedPoints.b3a3Investor),
    );
    await db.save<ReferralInfo>(ReferralInfo, {
      investor: b3a3Investor,
      referrer: a3RefInfo,
      referrersGroupIds: [mainRefInfo.id, a3RefInfo.id],
    });

    // RUN TESTED UNIT
    await handleCompletedLoyaltyProjects();

    const tokenStorages: TokensStorage[] = await db.findAll(TokensStorage);
    expect(tokenStorages.length).toEqual(loyaltyProjectTokensEarnRules[1].rules[2].endPlace);
    const emptyStorages = tokenStorages.find((ts) => {
      ts.amount === 0;
    });
    expect(emptyStorages).toEqual(undefined);
    const tokenStoragesHistory: TokensStorageHistory[] = await db.findAll(TokensStorageHistory);
    expect(tokenStoragesHistory.length).toEqual(loyaltyProjectTokensEarnRules[1].rules[2].endPlace);

    const updatedMainReferalInfo: ReferralInfo = await db.findOneById(ReferralInfo, mainRefInfo.id);
    const loyaltyProjectProgress: LoyaltyProjectProgress[] = await db.findAll(LoyaltyProjectProgress);

    const rules = await calculateProfitTable(loyaltyProject.tokensAmount, loyaltyProjectProgress.length);

    expect(updatedMainReferalInfo.personalVolume).toEqual(rules[0].rewardPerPlace);
    const mainInvestorExpertedGroupVolume =
      rules[1].numberOfPlces * rules[1].rewardPerPlace + rules[2].numberOfPlces * rules[2].rewardPerPlace;

    expect(updatedMainReferalInfo.groupVolume).toEqual(mainInvestorExpertedGroupVolume);

    const updatedReferralInfos = await setTokensAvailableToClaim();
    const updatedAvailableMainReferalInfo = updatedReferralInfos.find((ri) => ri.id === mainRefInfo.id);
    if (updatedAvailableMainReferalInfo) {
      expect(updatedAvailableMainReferalInfo.availableToClaim).toEqual(updatedMainReferalInfo.monthlyReferralVolume);
      expect(updatedAvailableMainReferalInfo.monthlyReferralVolume).toEqual(0);
      expect(updatedAvailableMainReferalInfo.groupVolume).toEqual(0);
      expect(updatedAvailableMainReferalInfo.personalVolume).toEqual(0);
    }
    const investor = await getInvestorInfo(mainInvestor.id);
    const ranksRules = {
      rules: [
        { name: 'A', tokensFrom: 1, profit: 5 },
        { name: 'B', tokensFrom: 101, profit: 10 },
        { name: 'C', tokensFrom: 301, profit: 15 },
      ],
    };
    await createOrReplaceReferralRanksRule(ranksRules);
    investor;
  });
});

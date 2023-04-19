import 'jest';
import request from 'supertest';
import { Connection, In } from 'typeorm';
import {
  Investor,
  LoyaltyProject,
  LoyaltyProjectProgress,
  LoyaltyTask,
  Token,
  Reward,
  TokenAmountReward,
  PartnerProject,
  LoyaltyProjectTokensEarnRule,
} from '../../../../src/db/entity';

import { server } from '../../../../src/server/app';
import { LoyaltyTaskType } from '../../../../src/shared/types/interfaces/loyalty';
import { getAuthToken } from '../../../assets/authToken';
import { AssetLoyaltyProjectType, createLoyaltyProject } from '../../../assets/loyaltyProject';
import { AssetLoyaltyTaskStatus, createAssetLoyaltyTask } from '../../../assets/loyaltyTask';
import { busdToken } from '../../../assets/token';
import { createRewards } from '../../../assets/rewards';
import { createTokenAmountRewards } from '../../../assets/tokenAmountsRewards';
import { projectPartner } from '../../../assets/projectPartners';

import { dbConnection, TestDb } from '../../../testDb';
import { loyaltyProjectTokensEarnRules } from '../../../assets/referral/loyaltyProjectTokensEarnRules';

const sumPoints = (tasks: LoyaltyTask[]) => tasks.reduce((prevValue, aTask) => prevValue + aTask.points, 0);

describe('test server loyalty projects endpoint', () => {
  let connection: Connection;
  let bearer;
  let db: TestDb;

  beforeAll(async () => {
    bearer = getAuthToken();
    connection = await dbConnection();
    db = new TestDb(connection);

    const partnerProjectsIds: number[] = await db.findAllIds(PartnerProject);
    const tokenAmountRewardsIds: number[] = await db.findAllIds(TokenAmountReward);
    const rewardsIds: number[] = await db.findAllIds(Reward);
    const LoyaltyTasksIds: number[] = await db.findAllIds(LoyaltyTask);
    const loyaltyProjectIds: number[] = await db.findAllIds(LoyaltyProject);

    const tokensSIds: number[] = await db.findAllIds(Token);
    const investorIds: number[] = await db.findAllIds(Investor);

    await db.deleteByIds(TokenAmountReward, tokenAmountRewardsIds);
    await db.deleteByIds(Reward, rewardsIds);
    await db.deleteByIds(LoyaltyTask, LoyaltyTasksIds);
    await db.deleteByIds(LoyaltyProject, loyaltyProjectIds);

    await db.deleteByIds(Investor, investorIds);
    await db.deleteByIds(Token, tokensSIds);
    await db.deleteByIds(PartnerProject, partnerProjectsIds);
  });

  afterAll(async () => {
    await connection.close();
  });

  test('test loyaltyProject response', async () => {
    const partner = await db.save<PartnerProject>(PartnerProject, projectPartner);

    const activeLoyaltyProject = await db.save<LoyaltyProject>(
      LoyaltyProject,
      createLoyaltyProject(AssetLoyaltyProjectType.Active, [partner]),
    );

    const fulfilledAvailableTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.Fulfilled, AssetLoyaltyTaskStatus.Active, activeLoyaltyProject.id),
    );

    const visitLinkAvailableTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.VisitLink, AssetLoyaltyTaskStatus.Active, activeLoyaltyProject.id),
    );

    const referralLinkAvailableTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.ReferralLink, AssetLoyaltyTaskStatus.Active, activeLoyaltyProject.id),
    );

    const token = await db.save<Token>(Token, busdToken);

    const rewardsIds: number[] = [];
    for (const reward of createRewards(activeLoyaltyProject.id)) {
      const createdReward = await db.save<Reward>(Reward, reward);
      rewardsIds.push(createdReward.id);
    }

    //await db.save<LoyaltyProjectTokensEarnRule>(LoyaltyProjectTokensEarnRule, loyaltyProjectTokensEarnRules);
    for (const tokenAmountReward of createTokenAmountRewards(rewardsIds, token.id)) {
      await db.save<TokenAmountReward>(TokenAmountReward, tokenAmountReward);
    }

    const res = await request(server)
      .get(`/api/loyalty-project/${activeLoyaltyProject.linkTitle}`)
      .set('Authorization', 'bearer ' + bearer);
    expect(res.statusCode).toBe(200);

    // const respondedActiveLoyaltyProject = res.body.find(
    //   (aProject) => aProject.linkTitle === activeLoyaltyProject.linkTitle,
    // );

    // expect(respondedActiveLoyaltyProject).toEqual(
    //   // expect.objectContaining(expectedLoyaltyProject(activeLoyaltyProject, 'Soon', rewards)),
    // );
  });
});

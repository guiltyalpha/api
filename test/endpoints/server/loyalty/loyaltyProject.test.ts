import 'jest';
import request from 'supertest';
import { Connection } from 'typeorm';
import { Investor, LoyaltyProject, LoyaltyTask, Token, PartnerProject } from '../../../../src/db/entity';

import { server } from '../../../../src/server/app';

import { getAuthToken } from '../../../assets/authToken';
import { AssetLoyaltyProjectType, createLoyaltyProject } from '../../../assets/loyaltyProject';
import { AssetLoyaltyTaskStatus, createAssetLoyaltyTask } from '../../../assets/loyaltyTask';
import { busdToken } from '../../../assets/token';
import { createTokenAmountRewards } from '../../../assets/tokenAmountsRewards';
import { projectPartner } from '../../../assets/projectPartners';

import { dbConnection, TestDb } from '../../../testDb';
import { LoyaltyTaskType } from '../../../../src/db/types/interfaces/loyalty';

describe('test server loyalty projects endpoint', () => {
  let connection: Connection;
  let bearer;
  let db: TestDb;

  beforeAll(async () => {
    bearer = getAuthToken();
    connection = await dbConnection();
    db = new TestDb(connection);

    const partnerProjectsIds: number[] = await db.findAllIds(PartnerProject);
    const LoyaltyTasksIds: number[] = await db.findAllIds(LoyaltyTask);
    const loyaltyProjectIds: number[] = await db.findAllIds(LoyaltyProject);

    const tokensSIds: number[] = await db.findAllIds(Token);
    const investorIds: number[] = await db.findAllIds(Investor);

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

    const QuizAvailableTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.Quiz, AssetLoyaltyTaskStatus.Active, activeLoyaltyProject.id),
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

    //await db.save<LoyaltyProjectTokensEarnRule>(LoyaltyProjectTokensEarnRule, loyaltyProjectTokensEarnRules);
    for (const tokenAmountReward of createTokenAmountRewards(rewardsIds, token.id)) {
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

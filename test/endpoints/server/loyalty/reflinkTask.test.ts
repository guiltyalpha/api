import 'jest';
import request from 'supertest';
import { Connection, In } from 'typeorm';
import { Investor, LoyaltyProject, LoyaltyProjectProgress, LoyaltyTask } from '../../../../src/db/entity';
import { getConfig } from '../../../../src/server/config';

import { server } from '../../../../src/server/app';
import { LoyaltyTaskType } from '../../../../src/shared/interfaces';
import { getAuthToken, testWallet } from '../../../assets/authToken';
import { AssetLoyaltyProjectType, createLoyaltyProject, frontendLoyaltyTask } from '../../../assets/loyaltyProject';
import { AssetLoyaltyTaskStatus, createAssetLoyaltyTask, doneAssetLoyaltyTask } from '../../../assets/loyaltyTask';

import { dbConnection, TestDb } from '../../../testDb';

describe('test server loyalty projects endpoint', () => {
  let connection: Connection;
  let bearer;
  let db: TestDb;

  beforeAll(async () => {
    bearer = getAuthToken();
    connection = await dbConnection();
    db = new TestDb(connection);
  });

  afterAll(async () => {
    await connection.close();
  });

  test('test reflinkTask successful completion and redirect on task link', async () => {

    const investor = await db.save<Investor>(Investor, {
      wallet: testWallet,
    });

    const loyaltyProject = await db.save<LoyaltyProject>(
      LoyaltyProject,
      createLoyaltyProject(AssetLoyaltyProjectType.Active),
    );

    const referralLinkAvailableTask = await db.save<LoyaltyTask>(
      LoyaltyTask,
      createAssetLoyaltyTask(LoyaltyTaskType.ReferralLink, AssetLoyaltyTaskStatus.Active, loyaltyProject.id),
    );

    const loyaltyProjectRes = await request(server)
      .get(`/api/loyalty-project/${loyaltyProject.linkTitle}`)
      .set('Authorization', 'bearer ' + bearer);  
 
    const redirectLink = loyaltyProjectRes.body.loyaltyTasks[0].body.redirectLink;
    const code = redirectLink.split('/').slice(-1)

    const res = await request(server)
      .get(`/reflink/${code}`)
      .set('Authorization', 'bearer ' + bearer);

    const loyaltyProjectProgress =  await db.findByCondition(LoyaltyProjectProgress, {
      where: {
        investorId: investor.id,
      } as LoyaltyProjectProgress
    });  

    expect(res.statusCode).toBe(302);
    expect(res.header.location).toEqual(
        createAssetLoyaltyTask(LoyaltyTaskType.ReferralLink, AssetLoyaltyTaskStatus.Active, referralLinkAvailableTask.id).body.redirectLink,
    );

    expect(loyaltyProjectProgress[0].earnedPoints).toBe(referralLinkAvailableTask.points);
    expect(loyaltyProjectProgress[0].completedLoyaltyTasks[0].loyaltyTaskId).toBe(referralLinkAvailableTask.id);
          
    await db.deleteByIds(LoyaltyProject, [loyaltyProject.id]);
    await db.deleteByIds(LoyaltyProjectProgress, [loyaltyProjectProgress[0].id]);
    await db.deleteByIds(LoyaltyTask, [referralLinkAvailableTask.id]);

    await db.deleteById(Investor, investor.id);
  });


  test('test reflinkTask redirect on main url if fake  code', async () => {
  
    const res = await request(server)
      .get(`/reflink/fakeCode}`)
      .set('Authorization', 'bearer ' + bearer);

    const config = getConfig();

    expect(res.statusCode).toBe(302);
    expect(res.header.location).toEqual(config.FORNTEND_DOMAIN);

  });


});

import 'jest';
import request from 'supertest';
import { Connection } from 'typeorm';
import { TestDb, dbConnection } from '../../testDb';
import { Investor, LoyaltyProject, PartnerProject, QuestProgress } from '../../../src/db/entity';
import { projectPartner } from '../../assets/projectPartners';
import { AssetLoyaltyProjectType, createLoyaltyProject } from '../../assets/loyaltyProject';
import { testWallet } from '../../assets/authToken';
import { earnedPoints, loyaltyProjectProgressTemplate } from '../../assets/referral/loyaltyProjectsProgreses';
import { server } from '../../../src/server/app';

describe('test server partner projects endpoint', () => {
  let connection: Connection;
  let db: TestDb;

  beforeAll(async () => {
    connection = await dbConnection();
    db = new TestDb(connection);

    const partnerProjectsIds: number[] = await db.findAllIds(PartnerProject);
    const loyaltyProjectIds: number[] = await db.findAllIds(LoyaltyProject);
    const questProgressIds: number[] = await db.findAllIds(QuestProgress);
    const investorIds: number[] = await db.findAllIds(Investor);

    await db.deleteByIds(QuestProgress, questProgressIds);
    await db.deleteByIds(LoyaltyProject, loyaltyProjectIds);
    await db.deleteByIds(PartnerProject, partnerProjectsIds);
    await db.deleteByIds(Investor, investorIds);
  });

  afterAll(async () => {
    await connection.close();
  });

  test('test partnerProject response', async () => {
    const partner = await db.save<PartnerProject>(PartnerProject, { ...projectPartner, linkTitle: 'test' });

    const activeLoyaltyProject = await db.save<LoyaltyProject>(LoyaltyProject, {
      ...createLoyaltyProject(AssetLoyaltyProjectType.Active, [partner]),
      id: 1,
    });

    const investor = await db.save<Investor>(Investor, {
      wallet: testWallet,
      username: 'testUsername',
    });

    await db.save<QuestProgress>(
      QuestProgress,
      loyaltyProjectProgressTemplate(investor, activeLoyaltyProject, earnedPoints.mainInvestor),
    );

    const res = await request(server).get(`/api/partner-projects/${partner.linkTitle}`);

    expect(res.statusCode).toBe(200);
  });
});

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
import { getConfig } from '../../../src/server/config';
import { sign } from 'jsonwebtoken';
import { constants } from '../../../src/server/config/constants';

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
    const investor = await db.save<Investor>(Investor, {
      wallet: testWallet,
      username: 'testUsername',
    });

    const partner = await db.save<PartnerProject>(PartnerProject, {
      ...projectPartner,
      linkTitle: 'test',
      investorId: investor.id,
    });

    const activeLoyaltyProject = await db.save<LoyaltyProject>(LoyaltyProject, {
      ...createLoyaltyProject(AssetLoyaltyProjectType.Active, [partner]),
      id: 1,
    });

    await db.save<QuestProgress>(
      QuestProgress,
      loyaltyProjectProgressTemplate(investor, activeLoyaltyProject, earnedPoints.mainInvestor),
    );

    const res = await request(server).get(`/api/partner-projects/${partner.linkTitle}`);

    expect(res.statusCode).toBe(200);
  });

  test('test partnerProject update endpoint', async () => {
    const { APP_SECRET } = getConfig();

    const investor = await db.save<Investor>(Investor, {
      username: 'testUsername1',
    });
    const investorToken = sign({ investorId: investor.id }, APP_SECRET, { expiresIn: constants.jwt.accessExpiresIn });

    const partner = await db.save<PartnerProject>(PartnerProject, {
      ...projectPartner,
      linkTitle: 'test1',
      investorId: investor.id,
    });

    const res = await request(server)
      .put(`/api/partner-projects/${partner.linkTitle}`)
      .set('Authorization', `bearer' ` + investorToken)
      .send({
        shortDescription: 'test',
        projectDescription: 'test',
        name: 'test',
      });

    expect(res.statusCode).toBe(200);
  });
});

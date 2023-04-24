import 'jest';
import { Connection } from 'typeorm';

// import { referralInfoModel } from '../../src/db/models/referralInfoModel';
import { createUser } from '../helpers/createUser';

import { User, ReferralInfo, Project } from '../../src/db/entity';

// import { investors } from '../assets/referral/inverstorsReferral';

import { dbConnection, TestDb } from '../testDb';
import { getDashboardAllocatedSales } from '../../src/server/services/dashboard/allocations';
import { investors } from '../assets/referral/inverstorsReferral';
import { AssetProjectType, createProject } from '../assets/project';

describe('test getDashboardAllocatedSales', () => {
  let connection: Connection;
  let db: TestDb;

  let user;
  let project;

  beforeAll(async () => {
    connection = await dbConnection();
    db = new TestDb(connection);

    const referralInfoIds: number[] = await db.findAllIds(ReferralInfo);
    const investorIds: number[] = await db.findAllIds(User);

    await db.deleteByIds(ReferralInfo, referralInfoIds);
    await db.deleteByIds(User, investorIds);

    project = await db.save<Project>(Project, createProject(AssetProjectType.active));
    user = await createUser(investors.a1);
  });

  afterEach(async () => {
    const referralInfoIds: number[] = await db.findAllIds(ReferralInfo);
    const investorIds: number[] = await db.findAllIds(User);

    await db.deleteByIds(ReferralInfo, referralInfoIds);
    await db.deleteByIds(User, investorIds);
  });

  afterAll(async () => {
    await connection.close();
  });

  test('getDashboardAllocatedSales', async () => {
    const dashboards = await getDashboardAllocatedSales(user.investor as User, project, user.wallet);
    expect(Array.isArray(dashboards.active)).toEqual(true);
    expect(Array.isArray(dashboards.finished)).toEqual(true);
  });
});

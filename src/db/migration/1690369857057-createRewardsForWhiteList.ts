import { MigrationInterface, QueryRunner } from 'typeorm';

export class createRewardsForWhiteList1690369857057 implements MigrationInterface {
  name = 'createRewardsForWhiteList1690369857057';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`INSERT INTO "token" ("name", "symbol", "type") VALUES ('WL', 'WL', 'whitelist');`);
    const tokens = await queryRunner.query(`SELECT * FROM "token" where name = 'whitelist'`);
    const whitelistToken = tokens[0];
    await queryRunner.query(`
        INSERT INTO "loyalty_reward" ("amount", "isClaimable", "description", "startPlace", "endPlace", "loyaltyProjectId", "tokenId")
        SELECT
        1 as "amount",
        true AS "isClaimable",
        'whitelist' AS "description",
        (reward->>'startPlace')::numeric AS "startPlace",
        (reward->>'endPlace')::numeric AS "endPlace",
        (lp."id") AS "loyaltyProjectId",
        ${whitelistToken.id} AS "tokenId"
    FROM
        "loyalty_project" lp,
        jsonb_array_elements(lp."body"->'luckyDrawRewards'->'rewards') WITH ORDINALITY AS reward(reward, i)
    WHERE
        lp."projectType" = 'luckyDraw'
        AND reward->>'whitelisting' = 'true';
    `);

    await queryRunner.query(`
    INSERT INTO "loyalty_reward" ("amount", "isClaimable", "description", "startPlace", "endPlace", "loyaltyProjectId", "tokenId")
    SELECT
    1 as "amount",
    true AS "isClaimable",
    'whitelist' AS "description",
    (reward->>'startPlace')::numeric AS "startPlace",
    (reward->>'endPlace')::numeric AS "endPlace",
    (lp."id") AS "loyaltyProjectId",
    ${whitelistToken.id} AS "tokenId"
FROM
    "loyalty_project" lp,
    jsonb_array_elements(lp."body"->'scoreboardRewards'->'rewards') WITH ORDINALITY AS reward(reward, i)
WHERE
    lp."projectType" = 'scoreboard'
    AND reward->>'whitelisting' = 'true';
`);
  }

  // eslint-disable-next-line @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}

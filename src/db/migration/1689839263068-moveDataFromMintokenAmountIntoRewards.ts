import { MigrationInterface, QueryRunner } from 'typeorm';

export class moveDataFromMintokenAmountIntoRewards1689839263068 implements MigrationInterface {
  name = 'moveDataFromMintokenAmountIntoRewards1689839263068';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`INSERT INTO "token" ("name", "symbol") VALUES ('AG', 'AG');`);
    const tokens = await queryRunner.query(`SELECT * FROM "token" where name = 'AG'`);
    const agToken = tokens[0];
    await queryRunner.query(`
        INSERT INTO "rewards" ("amount", "isClaimable", "description", "startPlace", "endPlace", "tokenId")
        SELECT 
            CAST(COALESCE(lp."body"->'scoreboardRewards'->>'minTokenAmount', lp."body"->'guaranteedRewards'->>'minTokenAmount', lp."body"->'luckyDrawRewards'->>'minTokenAmount') AS numeric) * 0.1 AS "amount",
            true AS "isClaimable",
            '1st place' AS "description",
            1 AS "startPlace",
            1 AS "endPlace",
            ${agToken.id} AS "tokenId"
        FROM 
            "loyalty_project" lp
        WHERE 
            lp."projectType" IN ('scoreboard', 'guaranteed', 'luckyDraw');

        INSERT INTO "rewards" ("amount", "isClaimable", "description", "startPlace", "endPlace", "tokenId")
        SELECT 
            CAST(COALESCE(lp."body"->'scoreboardRewards'->>'minTokenAmount', lp."body"->'guaranteedRewards'->>'minTokenAmount', lp."body"->'luckyDrawRewards'->>'minTokenAmount') AS numeric) * 0.08 AS "amount",
            true AS "isClaimable",
            '2nd place' AS "description",
            2 AS "startPlace",
            2 AS "endPlace",
            ${agToken.id} AS "tokenId"
        FROM 
            "loyalty_project" lp
        WHERE 
            lp."projectType" IN ('scoreboard', 'guaranteed', 'luckyDraw');

        INSERT INTO "rewards" ("amount", "isClaimable", "description", "startPlace", "endPlace", "tokenId")
        SELECT 
            CAST(COALESCE(lp."body"->'scoreboardRewards'->>'minTokenAmount', lp."body"->'guaranteedRewards'->>'minTokenAmount', lp."body"->'luckyDrawRewards'->>'minTokenAmount') AS numeric) * 0.05 AS "amount",
            true AS "isClaimable",
            '3rd place' AS "description",
            3 AS "startPlace",
            3 AS "endPlace",
            ${agToken.id} AS "tokenId"
        FROM 
            "loyalty_project" lp
        WHERE 
            lp."projectType" IN ('scoreboard', 'guaranteed', 'luckyDraw');

        INSERT INTO "rewards" ("amount", "isClaimable", "description", "startPlace", "endPlace", "tokenId")
        SELECT 
            CAST(COALESCE(lp."body"->'scoreboardRewards'->>'minTokenAmount', lp."body"->'guaranteedRewards'->>'minTokenAmount', lp."body"->'luckyDrawRewards'->>'minTokenAmount') AS numeric) * 0.03571428571 AS "amount",
            true AS "isClaimable",
            '4-10 places' AS "description",
            4 AS "startPlace",
            10 AS "endPlace",
            ${agToken.id} AS "tokenId"
        FROM 
            "loyalty_project" lp
        WHERE 
            lp."projectType" IN ('scoreboard', 'guaranteed', 'luckyDraw');

        INSERT INTO "rewards" ("amount", "isClaimable", "description", "startPlace", "endPlace", "tokenId")
        SELECT 
            CAST(COALESCE(lp."body"->'scoreboardRewards'->>'minTokenAmount', lp."body"->'guaranteedRewards'->>'minTokenAmount', lp."body"->'luckyDrawRewards'->>'minTokenAmount') AS numeric) * 0.02 AS "amount",
            true AS "isClaimable",
            '11-20 places' AS "description",
            11 AS "startPlace",
            20 AS "endPlace",
            ${agToken.id} AS "tokenId"
        FROM 
            "loyalty_project" lp
        WHERE 
            lp."projectType" IN ('scoreboard', 'guaranteed', 'luckyDraw');

        INSERT INTO "rewards" ("amount", "isClaimable", "description", "startPlace", "endPlace", "tokenId")
        SELECT 
            CAST(COALESCE(lp."body"->'scoreboardRewards'->>'minTokenAmount', lp."body"->'guaranteedRewards'->>'minTokenAmount', lp."body"->'luckyDrawRewards'->>'minTokenAmount') AS numeric) * 0.00666666666 AS "amount",
            true AS "isClaimable",
            '21-50 places' AS "description",
            21 AS "startPlace",
            50 AS "endPlace",
            ${agToken.id} AS "tokenId"
        FROM 
            "loyalty_project" lp
        WHERE 
            lp."projectType" IN ('scoreboard', 'guaranteed', 'luckyDraw');

        INSERT INTO "rewards" ("amount", "isClaimable", "description", "startPlace", "endPlace", "tokenId")
        SELECT 
            CAST(COALESCE(lp."body"->'scoreboardRewards'->>'minTokenAmount', lp."body"->'guaranteedRewards'->>'minTokenAmount', lp."body"->'luckyDrawRewards'->>'minTokenAmount') AS numeric) * 0.0024 AS "amount",
            true AS "isClaimable",
            '51-100 places' AS "description",
            51 AS "startPlace",
            100 AS "endPlace",
            ${agToken.id} AS "tokenId"
        FROM 
            "loyalty_project" lp
        WHERE 
            lp."projectType" IN ('scoreboard', 'guaranteed', 'luckyDraw');
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const agToken = await queryRunner.query(`SELECT FROM "token" where name = 'AG'`);
    await queryRunner.query(`DELETE FROM "rewards" where "tokenId" = ${agToken.id}`);
    await queryRunner.query(`DELETE FROM "token" where name = 'AG'`);
  }
}

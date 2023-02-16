import { MigrationInterface, QueryRunner } from 'typeorm';

export class updateTokens1676306270620 implements MigrationInterface {
  name = 'updateTokens1676306270620';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "loyalty_project" DROP COLUMN "tokensAmount"`);
    await queryRunner.query(`ALTER TABLE "reward" ADD "whitelistng" boolean NOT NULL DEFAULT false`);
    await queryRunner.query(`ALTER TABLE "loyalty_project" ADD "alTokensAmountReward" numeric NOT NULL DEFAULT '0'`);
    await queryRunner.query(`ALTER TABLE "token_amount_reward" DROP CONSTRAINT "FK_5a676f39181be7b72dfcf527fae"`);
    await queryRunner.query(`ALTER TABLE "token_amount_reward" ALTER COLUMN "tokenId" SET NOT NULL`);
    await queryRunner.query(
      `ALTER TABLE "token_amount_reward" ADD CONSTRAINT "FK_5a676f39181be7b72dfcf527fae" FOREIGN KEY ("tokenId") REFERENCES "token"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "token_amount_reward" DROP CONSTRAINT "FK_5a676f39181be7b72dfcf527fae"`);
    await queryRunner.query(`ALTER TABLE "token_amount_reward" ALTER COLUMN "tokenId" DROP NOT NULL`);
    await queryRunner.query(
      `ALTER TABLE "token_amount_reward" ADD CONSTRAINT "FK_5a676f39181be7b72dfcf527fae" FOREIGN KEY ("tokenId") REFERENCES "token"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(`ALTER TABLE "loyalty_project" DROP COLUMN "alTokensAmountReward"`);
    await queryRunner.query(`ALTER TABLE "reward" DROP COLUMN "whitelistng"`);
    await queryRunner.query(`ALTER TABLE "loyalty_project" ADD "tokensAmount" numeric NOT NULL DEFAULT '0'`);
  }
}

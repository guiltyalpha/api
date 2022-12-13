import { MigrationInterface, QueryRunner } from 'typeorm';

export class addComplitedFiedToLoyaltyProject1670927493122 implements MigrationInterface {
  name = 'addComplitedFiedToLoyaltyProject1670927493122';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "loyalty_project" ADD "complited" boolean NOT NULL DEFAULT false`);
    await queryRunner.query(`ALTER TABLE "loyalty_project" ALTER COLUMN "tokensAmount" SET NOT NULL`);
    await queryRunner.query(`ALTER TABLE "loyalty_project" ALTER COLUMN "tokensAmount" SET DEFAULT '0'`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "loyalty_project" ALTER COLUMN "tokensAmount" DROP DEFAULT`);
    await queryRunner.query(`ALTER TABLE "loyalty_project" ALTER COLUMN "tokensAmount" DROP NOT NULL`);
    await queryRunner.query(`ALTER TABLE "loyalty_project" DROP COLUMN "complited"`);
  }
}

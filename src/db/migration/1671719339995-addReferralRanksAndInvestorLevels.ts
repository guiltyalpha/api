import { MigrationInterface, QueryRunner } from 'typeorm';

export class addReferralRanksAndInvestorLevels1671719339995 implements MigrationInterface {
  name = 'addReferralRanksAndInvestorLevels1671719339995';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "referral_ranks_rule" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "tokensFrom" numeric NOT NULL, "tokensTo" numeric NOT NULL, "profit" numeric NOT NULL, CONSTRAINT "PK_700e5f111cfdc33da005743a6f1" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "investor_levels_rule" ("id" SERIAL NOT NULL, "number" numeric NOT NULL, "tokensFrom" numeric NOT NULL, "tokensTo" numeric NOT NULL, "name" character varying NOT NULL, CONSTRAINT "PK_6f833315fcc6f787bfc5e24e486" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(`ALTER TABLE "referral_info" ADD "monthlyReferralVolume" numeric NOT NULL DEFAULT '0'`);
    await queryRunner.query(`ALTER TABLE "referral_info" ADD "referralRankReachedVolume" numeric NOT NULL DEFAULT '0'`);
    await queryRunner.query(`ALTER TABLE "referral_info" ADD "referralRanksRuleId" integer`);
    await queryRunner.query(
      `ALTER TABLE "referral_info" ADD CONSTRAINT "FK_781930048dc1170af50883be738" FOREIGN KEY ("referralRanksRuleId") REFERENCES "referral_ranks_rule"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "referral_info" DROP CONSTRAINT "FK_781930048dc1170af50883be738"`);
    await queryRunner.query(`ALTER TABLE "referral_info" DROP COLUMN "referralRanksRuleId"`);
    await queryRunner.query(`ALTER TABLE "referral_info" DROP COLUMN "referralRankReachedVolume"`);
    await queryRunner.query(`ALTER TABLE "referral_info" DROP COLUMN "monthlyReferralVolume"`);
    await queryRunner.query(`DROP TABLE "investor_levels_rule"`);
    await queryRunner.query(`DROP TABLE "referral_ranks_rule"`);
  }
}

import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddQuestProgressRefCode1688563986782 implements MigrationInterface {
  name = 'addQuestProgressRefCode1688563986782';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "quest_progress" ADD COLUMN IF NOT EXISTS "questInvitationCode" character varying`,
    );
    await queryRunner.query(`ALTER TABLE "quest_progress" ADD COLUMN IF NOT EXISTS "questInviterInvestorId" integer`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "quest_progress" DROP COLUMN "questInviterInvestorId"`);
    await queryRunner.query(`ALTER TABLE "quest_progress" DROP COLUMN "questInvitationCode"`);
  }
}

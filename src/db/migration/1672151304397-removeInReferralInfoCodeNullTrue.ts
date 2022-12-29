import { MigrationInterface, QueryRunner } from 'typeorm';

export class removeLPreferenceOnLpRule1672151304397 implements MigrationInterface {
  name = 'removeLPreferenceOnLpRule1672151304397';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "referral_info" ALTER COLUMN "code" DROP NOT NULL`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "referral_info" ALTER COLUMN "code" SET NOT NULL`);
  }
}

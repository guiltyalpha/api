import { MigrationInterface, QueryRunner } from 'typeorm';

export class addedAdditionalColumnsIntoLoyaltyProjectRelatedWithReWardsRefactoring1689703791800
  implements MigrationInterface
{
  name = 'addedAdditionalColumnsIntoLoyaltyProjectRelatedWithReWardsRefactoring1689703791800';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "rewards" ADD "threshold" numeric DEFAULT null`);
    await queryRunner.query(`ALTER TABLE "rewards" ADD "eligibleUsersCount" numeric DEFAULT null`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "rewards" DROP COLUMN "threshold"`);
    await queryRunner.query(`ALTER TABLE "rewards" DROP COLUMN "eligibleUsersCount"`);
  }
}

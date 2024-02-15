import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddedMetadataIntoQuest1707988615916 implements MigrationInterface {
  name = 'AddedMetadataIntoQuest1707988615916';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "loyalty_project" ADD "metadata" jsonb NOT NULL DEFAULT '{}'`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "loyalty_project" DROP COLUMN "metadata"`);
  }
}

import { MigrationInterface, QueryRunner } from 'typeorm';

export class addFieldTypeToLocalization1676981631776 implements MigrationInterface {
  name = 'addFieldTypeToLocalization1676981631776';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "localization" ADD "fieldType" character varying NOT NULL`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "localization" ADD "fieldType" character`);
  }
}

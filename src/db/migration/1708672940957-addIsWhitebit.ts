import { MigrationInterface, QueryRunner } from 'typeorm';

export class addIsWhitebit1708672940957 implements MigrationInterface {
  name = 'addIsWhitebit1708672940957';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "loyalty_project" ADD "isWhitebit" boolean NOT NULL DEFAULT false`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "loyalty_project" DROP COLUMN "isWhitebit"`);
  }
}

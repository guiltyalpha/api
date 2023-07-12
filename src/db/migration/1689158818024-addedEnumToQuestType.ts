import { MigrationInterface, QueryRunner } from 'typeorm';

export class addedEnumToQuestType1689158818024 implements MigrationInterface {
  name = 'addedEnumToQuestType1689158818024';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TYPE "public"."loyalty_project_projecttype_enum" ADD VALUE 'guaranteed'`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TYPE "public"."loyalty_project_projecttype_enum" DROP VALUE 'guaranteed'`);
  }
}

import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddLoyaltyProjectTypeColumn1686045316914 implements MigrationInterface {
  name = 'AddLoyaltyProjectTypeColumn1686045316914';
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."new_loyalty_project_projecttype_enum" AS ENUM('scoreboard', 'luckyDraw', 'scoreboardAndLuckyDraw')`,
    );
    await queryRunner.query(
      `ALTER TABLE "loyalty_project" ADD "newProjectType" "public"."new_loyalty_project_projecttype_enum" NOT NULL DEFAULT 'scoreboard'`,
    );
    await queryRunner.query(`UPDATE "loyalty_project" SET "newProjectType" = "projectType"`);
    await queryRunner.query(`ALTER TABLE "loyalty_project" DROP COLUMN "projectType"`);
    await queryRunner.query(`ALTER TABLE "loyalty_project" RENAME COLUMN "newProjectType" TO "projectType"`);
    await queryRunner.query(`DROP TYPE "public"."loyalty_project_projecttype_enum"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."loyalty_project_projecttype_enum" AS ENUM('scoreboard', 'luckyDraw')`,
    );
    await queryRunner.query(
      `ALTER TABLE "loyalty_project" ADD "oldProjectType" "public"."loyalty_project_projecttype_enum" NOT NULL DEFAULT 'scoreboard'`,
    );
    await queryRunner.query(
      `UPDATE "loyalty_project" SET "oldProjectType" = "projectType" WHERE "projectType" IN ('scoreboard', 'luckyDraw')`,
    );
    await queryRunner.query(`ALTER TABLE "loyalty_project" DROP COLUMN "projectType"`);
    await queryRunner.query(`ALTER TABLE "loyalty_project" RENAME COLUMN "oldProjectType" TO "projectType"`);
    await queryRunner.query(`DROP TYPE "public"."new_loyalty_project_projecttype_enum"`);
  }
}

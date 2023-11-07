import { MigrationInterface, QueryRunner } from 'typeorm';

export class createInvestorExperienceLevel1699291837381 implements MigrationInterface {
  name = 'createInvestorExperienceLevel1699291837381';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "investor_experience_level" ("id" SERIAL NOT NULL, "investorId" integer, "experienceLevelId" integer, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_5aca01f45695c2d0f4c208ea2a8" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_ef6ca755cf34b5f3344446dcfa" ON "investor_experience_level" ("investorId", "experienceLevelId") `,
    );
    await queryRunner.query(
      `ALTER TABLE "investor_experience_level" ADD CONSTRAINT "FK_0f0a38f546caf1e0dafa8a249ce" FOREIGN KEY ("investorId") REFERENCES "investor"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "investor_experience_level" ADD CONSTRAINT "FK_9e27d0431faa9fb6d5703280f6b" FOREIGN KEY ("experienceLevelId") REFERENCES "experience_level"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "investor_experience_level" DROP CONSTRAINT "FK_9e27d0431faa9fb6d5703280f6b"`);
    await queryRunner.query(`ALTER TABLE "investor_experience_level" DROP CONSTRAINT "FK_0f0a38f546caf1e0dafa8a249ce"`);
    await queryRunner.query(`DROP TABLE "investor_experience_level"`);
  }
}

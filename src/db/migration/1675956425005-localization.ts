import { MigrationInterface, QueryRunner } from 'typeorm';

export class localization1675956425005 implements MigrationInterface {
  name = 'localization1675956425005';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "localization" ("id" SERIAL NOT NULL, "body" character varying, "lang" character varying NOT NULL, "objId" character varying NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_660870960a68bff85eb121bfd8a" PRIMARY KEY ("id"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "localization"`);
  }
}

import { MigrationInterface, QueryRunner } from 'typeorm';

export class addLoyaltyProjectTokensEarnTokensTokensStorage1670936688864 implements MigrationInterface {
  name = 'addLoyaltyProjectTokensEarnTokensTokensStorage1670936688864';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "loyalty_project_tokens_earn_rule" ("id" SERIAL NOT NULL, "startPlace" numeric NOT NULL, "endPlace" numeric NOT NULL, "profit" numeric NOT NULL, "loyaltyProjectId" integer NOT NULL, CONSTRAINT "PK_c4a75e9b68733e1c3c0aa95580c" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "tokens_storage" ("id" SERIAL NOT NULL, "amount" character varying NOT NULL, "investorId" integer NOT NULL, "tokenId" integer NOT NULL, CONSTRAINT "REL_3bf7a59c50b819a0c170f5548e" UNIQUE ("investorId"), CONSTRAINT "PK_142cd050fe21b0382aaa8e694cd" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "token" ("id" SERIAL NOT NULL, "symbol" character varying NOT NULL, "name" character varying NOT NULL, CONSTRAINT "PK_82fae97f905930df5d62a702fc9" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "tokens_storage" ADD CONSTRAINT "FK_3bf7a59c50b819a0c170f5548ea" FOREIGN KEY ("investorId") REFERENCES "investor"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "tokens_storage" DROP CONSTRAINT "FK_3bf7a59c50b819a0c170f5548ea"`);
    await queryRunner.query(`DROP TABLE "token"`);
    await queryRunner.query(`DROP TABLE "tokens_storage"`);
    await queryRunner.query(`DROP TABLE "loyalty_project_tokens_earn_rule"`);
  }
}

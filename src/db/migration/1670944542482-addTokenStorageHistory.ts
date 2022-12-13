import {MigrationInterface, QueryRunner} from "typeorm";

export class addTokenStorageHistory1670944542482 implements MigrationInterface {
    name = 'addTokenStorageHistory1670944542482'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "tokens_storage_history" ("id" SERIAL NOT NULL, "amount" numeric NOT NULL DEFAULT '0', "investorId" integer NOT NULL, "tokenId" integer NOT NULL, "loyaltyProjectId" integer NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_5d4ce2c6c409a6cdc4a8ea558b5" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "tokens_storage_history" ADD CONSTRAINT "FK_844f3c2ca3c6235e18bc0d3cac7" FOREIGN KEY ("investorId") REFERENCES "investor"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "tokens_storage_history" ADD CONSTRAINT "FK_34d47dba8961184cc95d2bc197c" FOREIGN KEY ("tokenId") REFERENCES "token"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "tokens_storage_history" ADD CONSTRAINT "FK_7c4ddccf486c15ccdae4c53acf9" FOREIGN KEY ("loyaltyProjectId") REFERENCES "loyalty_project"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "tokens_storage_history" DROP CONSTRAINT "FK_7c4ddccf486c15ccdae4c53acf9"`);
        await queryRunner.query(`ALTER TABLE "tokens_storage_history" DROP CONSTRAINT "FK_34d47dba8961184cc95d2bc197c"`);
        await queryRunner.query(`ALTER TABLE "tokens_storage_history" DROP CONSTRAINT "FK_844f3c2ca3c6235e18bc0d3cac7"`);
        await queryRunner.query(`DROP TABLE "tokens_storage_history"`);
    }

}

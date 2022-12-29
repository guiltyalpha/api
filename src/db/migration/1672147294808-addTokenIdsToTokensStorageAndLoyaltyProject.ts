import {MigrationInterface, QueryRunner} from "typeorm";

export class addTokenIdsToTokensStorageAndLoyaltyProject1672147294808 implements MigrationInterface {
    name = 'addTokenIdsToTokensStorageAndLoyaltyProject1672147294808'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "loyalty_project" ADD "tokenId" integer`);
        await queryRunner.query(`ALTER TABLE "tokens_storage" ADD CONSTRAINT "FK_45ed4ef25b1992ca7f08251ca0c" FOREIGN KEY ("tokenId") REFERENCES "token"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "loyalty_project" ADD CONSTRAINT "FK_da25e4a968178259b09e8b3c52f" FOREIGN KEY ("tokenId") REFERENCES "token"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "loyalty_project" DROP CONSTRAINT "FK_da25e4a968178259b09e8b3c52f"`);
        await queryRunner.query(`ALTER TABLE "tokens_storage" DROP CONSTRAINT "FK_45ed4ef25b1992ca7f08251ca0c"`);
        await queryRunner.query(`ALTER TABLE "loyalty_project" DROP COLUMN "tokenId"`);
    }

}

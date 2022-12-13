import {MigrationInterface, QueryRunner} from "typeorm";

export class fixTokenStorage1670937278686 implements MigrationInterface {
    name = 'fixTokenStorage1670937278686'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "tokens_storage" DROP COLUMN "amount"`);
        await queryRunner.query(`ALTER TABLE "tokens_storage" ADD "amount" numeric NOT NULL DEFAULT '0'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "tokens_storage" DROP COLUMN "amount"`);
        await queryRunner.query(`ALTER TABLE "tokens_storage" ADD "amount" character varying NOT NULL`);
    }

}

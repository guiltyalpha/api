import {MigrationInterface, QueryRunner} from "typeorm";

export class gasSale1651834670991 implements MigrationInterface {
    name = 'gasSale1651834670991'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "sale" ADD "gasLimit" numeric NOT NULL DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "sale" ADD "gasPrice" numeric NOT NULL DEFAULT '0'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "sale" DROP COLUMN "gasPrice"`);
        await queryRunner.query(`ALTER TABLE "sale" DROP COLUMN "gasLimit"`);
    }

}

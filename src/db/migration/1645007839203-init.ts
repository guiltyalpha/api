import {MigrationInterface, QueryRunner} from "typeorm";

export class init1645007839203 implements MigrationInterface {
    name = 'init1645007839203'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "presale" ADD "visible" boolean NOT NULL DEFAULT true`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "presale" DROP COLUMN "visible"`);
    }

}

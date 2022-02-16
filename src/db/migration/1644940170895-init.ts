import {MigrationInterface, QueryRunner} from "typeorm";

export class init1644940170895 implements MigrationInterface {
    name = 'init1644940170895'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "presale" DROP COLUMN "softCap"`);
        await queryRunner.query(`ALTER TABLE "presale" ALTER COLUMN "raised" SET DEFAULT '0'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "presale" ALTER COLUMN "raised" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "presale" ADD "softCap" numeric NOT NULL`);
    }

}

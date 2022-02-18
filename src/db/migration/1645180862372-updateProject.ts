import {MigrationInterface, QueryRunner} from "typeorm";

export class updateProject1645180862372 implements MigrationInterface {
    name = 'updateProject1645180862372'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "project" ADD "shortDescription" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "project" ADD "previewImage" character varying NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "project" DROP COLUMN "previewImage"`);
        await queryRunner.query(`ALTER TABLE "project" DROP COLUMN "shortDescription"`);
    }

}

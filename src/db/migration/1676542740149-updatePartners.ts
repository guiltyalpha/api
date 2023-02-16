import {MigrationInterface, QueryRunner} from "typeorm";

export class updatePartners1676542740149 implements MigrationInterface {
    name = 'updatePartners1676542740149'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "partner_project" DROP COLUMN "media"`);
        await queryRunner.query(`ALTER TABLE "loyalty_project" ADD "socialDescription" character varying NOT NULL DEFAULT ''`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "loyalty_project" DROP COLUMN "socialDescription"`);
        await queryRunner.query(`ALTER TABLE "partner_project" ADD "media" jsonb NOT NULL`);
    }

}

import {MigrationInterface, QueryRunner} from "typeorm";

export class addAnalyticsEventFields1669991546190 implements MigrationInterface {
    name = 'addAnalyticsEventFields1669991546190'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "personal_data" ADD "wallet_connected" character varying`);
        await queryRunner.query(`ALTER TABLE "personal_data" ADD "wallet_verifyed" character varying`);
        await queryRunner.query(`ALTER TABLE "analytics_event" ADD "previous_page" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "analytics_event" DROP COLUMN "previous_page"`);
        await queryRunner.query(`ALTER TABLE "personal_data" DROP COLUMN "wallet_verifyed"`);
        await queryRunner.query(`ALTER TABLE "personal_data" DROP COLUMN "wallet_connected"`);
    }

}

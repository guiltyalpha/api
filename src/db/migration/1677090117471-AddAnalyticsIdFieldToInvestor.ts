import { MigrationInterface, QueryRunner } from "typeorm";

export class AddAnalyticsIdFieldToInvestor1677090117471 implements MigrationInterface {
    name = 'AddAnalyticsIdFieldToInvestor1677090117471'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "investor" ADD "analytics_id" character varying`);
        await queryRunner.query(`ALTER TABLE "investor" ADD CONSTRAINT "UQ_521be14f282e156f44465aa757b" UNIQUE ("analytics_id")`);

        const investors = await queryRunner.query(`SELECT * FROM "investor"`);

        for (const investor of investors) {
            await queryRunner.query(
                `UPDATE "investor" SET "analytics_id" = $1 WHERE "id" = $2`,
                [
                    `${Date.now().toString(36)}-${Math.random().toString(36).substring(2)}`,
                    investor.id
                ],
            );
        }

        await queryRunner.query(`ALTER TABLE "investor" ALTER COLUMN "analytics_id" SET NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "investor" DROP CONSTRAINT "UQ_521be14f282e156f44465aa757b"`);
        await queryRunner.query(`ALTER TABLE "investor" DROP COLUMN "analytics_id"`);
    }

}

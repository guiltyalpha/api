import { MigrationInterface, QueryRunner } from 'typeorm';

export class removeAnalyticsEvent1682016959438 implements MigrationInterface {
  name = 'removeAnalyticsEvent1682016959438';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "investor" DROP COLUMN "nonce"`);
    await queryRunner.query(`ALTER TABLE "investor" ALTER COLUMN "analytics_id" DROP DEFAULT`);
    await queryRunner.query(`DROP COLUMN "analytics_event" IF EXISTS`);
    await queryRunner.query(`DROP SEQUENCE "investor_analytics_id_seq"`);
    await queryRunner.query(`ALTER TABLE "investor" ALTER COLUMN "analytics_id" SET DEFAULT uuid_generate_v4()`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "investor" ALTER COLUMN "analytics_id" DROP DEFAULT`);
    await queryRunner.query(
      `CREATE SEQUENCE IF NOT EXISTS "investor_analytics_id_seq" OWNED BY "investor"."analytics_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "investor" ALTER COLUMN "analytics_id" SET DEFAULT nextval('"investor_analytics_id_seq"')`,
    );
    await queryRunner.query(`ALTER TABLE "investor" ADD "nonce" uuid NOT NULL DEFAULT uuid_generate_v4()`);
  }
}

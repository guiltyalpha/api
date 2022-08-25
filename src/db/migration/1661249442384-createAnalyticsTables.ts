import { MigrationInterface, QueryRunner } from 'typeorm';

export class createAnalyticsTables1661249442384 implements MigrationInterface {
  name = 'createAnalyticsTables1661249442384';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "browser_data" ("id" SERIAL NOT NULL, "cookie_ag" character varying NOT NULL, "ip_address" character varying, "country" character varying NOT NULL, "lang" character varying, "timezone" character varying, "user_agent" character varying, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_1b567286dc5594c9fc34fbac5bd" UNIQUE ("cookie_ag"), CONSTRAINT "PK_5b65b476cb96d66220ab7cfcfe6" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "personal_data" ("id" SERIAL NOT NULL, "cookie_ag" character varying NOT NULL, "wallet_type" character varying, "wallet_address" character varying, "email" character varying, "push_notofocation_id" character varying, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_fb05fecd126ebd3f0a161a3901c" UNIQUE ("cookie_ag"), CONSTRAINT "PK_1e2cf868aa2878d017400387a89" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "analytics_event" ("id" SERIAL NOT NULL, "type" character varying, "cookie_ag" character varying NOT NULL, "cookie_ga" character varying, "from_address" character varying, "current_page" character varying, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "browser_data_id" integer, "personal_data_id" integer, CONSTRAINT "PK_29d5b2021997dfc387aa5a05ae6" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "analytics_event" ADD CONSTRAINT "FK_287fa8794157c79af72bdbcdc38" FOREIGN KEY ("browser_data_id") REFERENCES "browser_data"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "analytics_event" ADD CONSTRAINT "FK_bb37d94d16bfd97e6ecc0c7330a" FOREIGN KEY ("personal_data_id") REFERENCES "personal_data"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "analytics_event" DROP CONSTRAINT "FK_bb37d94d16bfd97e6ecc0c7330a"`);
    await queryRunner.query(`ALTER TABLE "analytics_event" DROP CONSTRAINT "FK_287fa8794157c79af72bdbcdc38"`);
    await queryRunner.query(`DROP TABLE "analytics_event"`);
    await queryRunner.query(`DROP TABLE "personal_data"`);
    await queryRunner.query(`DROP TABLE "browser_data"`);
  }
}

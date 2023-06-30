import { MigrationInterface, QueryRunner } from 'typeorm';

export class removeCheckedTwitterUsers1688126086453 implements MigrationInterface {
  name = 'removeCheckedTwitterUsers1688126086453';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "checked_twitter_users_stats_history"`);
    await queryRunner.query(`DROP TABLE "checked_twitter_users"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
        CREATE TABLE "public"."checked_twitter_users" (
            "id" integer DEFAULT nextval('checked_twitter_users_id_seq') NOT NULL,
            "twitterId" character varying NOT NULL,
            "score" numeric,
            "createdAt" timestamp DEFAULT now() NOT NULL,
            CONSTRAINT "PK_3253501eada297d819723edd0e4" PRIMARY KEY ("id"),
            CONSTRAINT "UQ_2977ceb68f8ac143081af11cb06" UNIQUE ("twitterId")
        ) WITH (oids = false);
    `);

    await queryRunner.query(`
        CREATE TABLE "public"."checked_twitter_users_stats_history" (
            "id" integer DEFAULT nextval('checked_twitter_users_stats_history_id_seq') NOT NULL,
            "type" checked_twitter_users_stats_history_type_enum NOT NULL,
            "points" numeric NOT NULL,
            "createdAt" timestamp DEFAULT now() NOT NULL,
            "checkedTwitterUsersId" integer NOT NULL,
            "questCompletedTwitterUnlimitedTasksId" integer NOT NULL,
            CONSTRAINT "PK_05f4082186b5c30093e9b944ae1" PRIMARY KEY ("id")
        ) WITH (oids = false);
    `);
  }
}

import {MigrationInterface, QueryRunner} from "typeorm";

export class questOnChainTasksEnum1682605625037 implements MigrationInterface {
    name = 'questOnChainTasksEnum1682605625037'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TYPE "public"."loyalty_task_type_enum" RENAME TO "loyalty_task_type_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."loyalty_task_type_enum" AS ENUM('visitLink', 'medium', 'referralLink', 'fulfilled', 'suggestion', 'multipleSuggestion', 'email', 'followTwitter', 'mentionTwitter', 'tweetTwitter', 'reTweetTwitter', 'reTweetQuoteTwitter', 'checkSpaceTwitter', 'joinDiscord', 'roleDiscord', 'partner', 'joinTelegram', 'signUp', 'watchVideo', 'completedOnboarding', 'token', 'nft', 'blockchainUser', 'valueHolder')`);
        await queryRunner.query(`ALTER TABLE "loyalty_task" ALTER COLUMN "type" TYPE "public"."loyalty_task_type_enum" USING "type"::"text"::"public"."loyalty_task_type_enum"`);
        await queryRunner.query(`DROP TYPE "public"."loyalty_task_type_enum_old"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "loyalty_project_partner_projects_partner_project" DROP CONSTRAINT "FK_a0b434f05d512bf60c8ebaa631b"`);
        await queryRunner.query(`ALTER TABLE "loyalty_project_partner_projects_partner_project" DROP CONSTRAINT "FK_a1fbaa68759174f3508beb6de9c"`);
        await queryRunner.query(`ALTER TABLE "analytics_event" DROP CONSTRAINT "FK_bb37d94d16bfd97e6ecc0c7330a"`);
        await queryRunner.query(`ALTER TABLE "analytics_event" DROP CONSTRAINT "FK_287fa8794157c79af72bdbcdc38"`);
        await queryRunner.query(`ALTER TABLE "candidate" DROP CONSTRAINT "FK_8ba53e4de93414d6af2de67835f"`);
        await queryRunner.query(`ALTER TABLE "candidate" DROP CONSTRAINT "FK_ecdeaaeaacb36efd2f8c36b0640"`);
        await queryRunner.query(`ALTER TABLE "phone_user" DROP CONSTRAINT "FK_593e759ff2381c92f61b118a392"`);
        await queryRunner.query(`ALTER TABLE "email_user" DROP CONSTRAINT "FK_4a7c1146366a5066a71e5b87ce1"`);
        await queryRunner.query(`ALTER TABLE "google_user" DROP CONSTRAINT "FK_cf95fe5995ab52157612b6fd988"`);
        await queryRunner.query(`ALTER TABLE "discord_token" DROP CONSTRAINT "FK_d4fcdd0b1af829fb283157725e1"`);
        await queryRunner.query(`ALTER TABLE "discord_user" DROP CONSTRAINT "FK_f6e5f9f853571cc3e387194aa2a"`);
        await queryRunner.query(`ALTER TABLE "quest_completed_fulfilled_tasks" DROP CONSTRAINT "FK_d8694642249b20038ad156ce655"`);
        await queryRunner.query(`ALTER TABLE "quest_completed_fulfilled_tasks" DROP CONSTRAINT "FK_94045f6bead2f26f51e78d15d4d"`);
        await queryRunner.query(`ALTER TABLE "quest_completed_twitter_unlimited_tasks" DROP CONSTRAINT "FK_f37db6ed87d7dbe64ff3fa5c3c0"`);
        await queryRunner.query(`ALTER TABLE "quest_completed_twitter_unlimited_tasks" DROP CONSTRAINT "FK_6221d374f6ea46431ca2cad44f8"`);
        await queryRunner.query(`ALTER TABLE "quest_completed_twitter_unlimited_tasks" DROP CONSTRAINT "FK_dbee63f3eb30376e8570d33dcb5"`);
        await queryRunner.query(`ALTER TABLE "checked_twitter_users_stats_history" DROP CONSTRAINT "FK_eebc5c6b9b905406ca6d76f721f"`);
        await queryRunner.query(`ALTER TABLE "checked_twitter_users_stats_history" DROP CONSTRAINT "FK_99941bfb2657af8ba19441e9852"`);
        await queryRunner.query(`ALTER TABLE "quest_completed_tasks" DROP CONSTRAINT "FK_77851de67acd91d94488ea85a9e"`);
        await queryRunner.query(`ALTER TABLE "quest_completed_tasks" DROP CONSTRAINT "FK_452316b7480bb582af6a523ec58"`);
        await queryRunner.query(`ALTER TABLE "participation" DROP CONSTRAINT "FK_312794cb4d910fa6c7697f15382"`);
        await queryRunner.query(`ALTER TABLE "participation" DROP CONSTRAINT "FK_f308cb0b3a7472b2bfc61c7b555"`);
        await queryRunner.query(`ALTER TABLE "hero_section" DROP CONSTRAINT "FK_2c0c32f0f4e7515b03aba3e09c7"`);
        await queryRunner.query(`ALTER TABLE "deploy_history" DROP CONSTRAINT "FK_5f07d3f46b75b2536fe8eb323bd"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_2420753f47474eb54a27befe25"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_0a493aaf87511dfdc3220389ef"`);
        await queryRunner.query(`ALTER TABLE "localization" ALTER COLUMN "fieldType" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "investor" ALTER COLUMN "analytics_id" DROP DEFAULT`);
        await queryRunner.query(`CREATE SEQUENCE IF NOT EXISTS "investor_analytics_id_seq" OWNED BY "investor"."analytics_id"`);
        await queryRunner.query(`ALTER TABLE "investor" ALTER COLUMN "analytics_id" SET DEFAULT nextval('"investor_analytics_id_seq"')`);
        await queryRunner.query(`CREATE TYPE "public"."loyalty_task_type_enum_old" AS ENUM('visitLink', 'medium', 'referralLink', 'fulfilled', 'suggestion', 'multipleSuggestion', 'email', 'followTwitter', 'mentionTwitter', 'tweetTwitter', 'reTweetTwitter', 'reTweetQuoteTwitter', 'checkSpaceTwitter', 'joinDiscord', 'roleDiscord', 'partner', 'joinTelegram', 'signUp', 'watchVideo', 'completedOnboarding')`);
        await queryRunner.query(`ALTER TABLE "loyalty_task" ALTER COLUMN "type" TYPE "public"."loyalty_task_type_enum_old" USING "type"::"text"::"public"."loyalty_task_type_enum_old"`);
        await queryRunner.query(`DROP TYPE "public"."loyalty_task_type_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."loyalty_task_type_enum_old" RENAME TO "loyalty_task_type_enum"`);
        await queryRunner.query(`ALTER TABLE "investor" ADD "nonce" uuid NOT NULL DEFAULT uuid_generate_v4()`);
        await queryRunner.query(`ALTER TABLE "candidate" ADD CONSTRAINT "IDX_2420753f47474eb54a27befe25" UNIQUE ("investorId", "projectId")`);
        await queryRunner.query(`ALTER TABLE "participation" ADD CONSTRAINT "IDX_0a493aaf87511dfdc3220389ef" UNIQUE ("saleId", "investorId")`);
    }

}

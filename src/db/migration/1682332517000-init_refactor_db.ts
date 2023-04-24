import { MigrationInterface, QueryRunner} from "typeorm";

export class InitRefactorDb1682332517000 implements MigrationInterface {
    name = 'InitRefactorDb1682332517000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "tokens_storage_history" DROP CONSTRAINT "FK_7c4ddccf486c15ccdae4c53acf9"`);
        await queryRunner.query(`CREATE TYPE "public"."quest_task_type_enum" AS ENUM('signUp', 'watchVideo', 'completedOnboarding', 'email', 'OpenAnswerTask', 'visitLink', 'referralLink', 'followTwitter', 'reTweetTwitter', 'quoteReTweetTwitter', 'mentionTwitter', 'roleDiscord', 'joinDiscord', 'joinTelegram', 'openQuiz', 'partnerQuest')`);
        await queryRunner.query(`CREATE TABLE "quest_task" ("id" SERIAL NOT NULL, "title" character varying NOT NULL, "points" numeric NOT NULL, "startAt" TIMESTAMP, "endAt" TIMESTAMP, "type" "public"."quest_task_type_enum" NOT NULL, "description" character varying, "body" jsonb NOT NULL, "projectId" integer NOT NULL, CONSTRAINT "PK_7c35dfd2f8deb2f9d8fdb029e8d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "quest_project" ("id" SERIAL NOT NULL, "linkTitle" character varying, "title" character varying, "shortDescription" character varying, "localizationId" character varying, "projectName" character varying NOT NULL, "backgroundImage" character varying, "previewImage" character varying, "projectDescription" character varying NOT NULL DEFAULT '', "socialDescription" character varying NOT NULL DEFAULT '', "sortOrder" numeric, "startAt" TIMESTAMP, "endAt" TIMESTAMP, "claimingStartAt" TIMESTAMP, "claimingEndAt" TIMESTAMP, "tokensAmount" numeric NOT NULL DEFAULT '0', "complited" boolean NOT NULL DEFAULT false, "featured" boolean NOT NULL DEFAULT true, "preview_img" character varying, "visible" boolean NOT NULL DEFAULT true, CONSTRAINT "UQ_3fa3a01275a53c933e9afd71991" UNIQUE ("linkTitle"), CONSTRAINT "UQ_3d4d5f9b65e51da8cb00e971ee1" UNIQUE ("sortOrder"), CONSTRAINT "PK_47e1a092079c761496efd03dd1b" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "quest_project_progress" ("id" SERIAL NOT NULL, "questId" integer NOT NULL, "userId" integer NOT NULL, "taskId" integer NOT NULL, "earnedPoints" numeric NOT NULL DEFAULT '0', "earnedAdditionalPoints" numeric NOT NULL DEFAULT '0', "pointsPerLike" numeric NOT NULL DEFAULT '0', "pointsPerRetweet" numeric NOT NULL DEFAULT '0', "updatedDate" TIMESTAMP NOT NULL DEFAULT now(), "createdDate" TIMESTAMP NOT NULL DEFAULT now(), "completedAt" TIMESTAMP, "body" jsonb NOT NULL, "questProjectId" integer NOT NULL, CONSTRAINT "PK_ac0e700f45c50e6c48aabde1a68" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "quest_project_partner_projects_partner_project" ("questProjectId" integer NOT NULL, "partnerProjectId" integer NOT NULL, CONSTRAINT "PK_58bd1023cea3aac017996e3fa6f" PRIMARY KEY ("questProjectId", "partnerProjectId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_77283dd1d33a13dce53966317b" ON "quest_project_partner_projects_partner_project" ("questProjectId") `);
        await queryRunner.query(`CREATE INDEX "IDX_284132ec8b1801a20c6563dba9" ON "quest_project_partner_projects_partner_project" ("partnerProjectId") `);
        await queryRunner.query(`ALTER TABLE "quest_progress" DROP COLUMN "loyaltyProjectId"`);
        await queryRunner.query(`ALTER TABLE "quest_progress" DROP COLUMN "investorId"`);
        await queryRunner.query(`ALTER TABLE "quest_progress" ADD "questId" integer NOT NULL`);
        await queryRunner.query(`ALTER TABLE "quest_progress" ADD "userId" integer NOT NULL`);
        await queryRunner.query(`ALTER TABLE "quest_progress" ADD "taskId" integer NOT NULL`);
        await queryRunner.query(`ALTER TABLE "quest_progress" ADD "earnedAdditionalPoints" numeric NOT NULL DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "quest_progress" ADD "pointsPerLike" numeric NOT NULL DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "quest_progress" ADD "pointsPerRetweet" numeric NOT NULL DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "quest_progress" ADD "completedAt" TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "quest_progress" ADD "body" jsonb NOT NULL`);
        await queryRunner.query(`ALTER TABLE "quest_progress" ADD "questProjectId" integer NOT NULL`);
        await queryRunner.query(`ALTER TABLE "investor" ALTER COLUMN "analytics_id" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "investor" ALTER COLUMN "analytics_id" SET DEFAULT uuid_generate_v4()`);
        await queryRunner.query(`ALTER TABLE "localization" ALTER COLUMN "fieldType" SET NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "localization" ALTER COLUMN "fieldType" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "investor" ALTER COLUMN "analytics_id" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "investor" ALTER COLUMN "analytics_id" SET DEFAULT nextval('"investor_analytics_id_seq"')`);
        await queryRunner.query(`ALTER TABLE "quest_progress" DROP COLUMN "questProjectId"`);
        await queryRunner.query(`ALTER TABLE "quest_progress" DROP COLUMN "body"`);
        await queryRunner.query(`ALTER TABLE "quest_progress" DROP COLUMN "completedAt"`);
        await queryRunner.query(`ALTER TABLE "quest_progress" DROP COLUMN "pointsPerRetweet"`);
        await queryRunner.query(`ALTER TABLE "quest_progress" DROP COLUMN "pointsPerLike"`);
        await queryRunner.query(`ALTER TABLE "quest_progress" DROP COLUMN "earnedAdditionalPoints"`);
        await queryRunner.query(`ALTER TABLE "quest_progress" DROP COLUMN "taskId"`);
        await queryRunner.query(`ALTER TABLE "quest_progress" DROP COLUMN "userId"`);
        await queryRunner.query(`ALTER TABLE "quest_progress" DROP COLUMN "questId"`);
        await queryRunner.query(`ALTER TABLE "quest_progress" ADD "investorId" integer NOT NULL`);
        await queryRunner.query(`ALTER TABLE "quest_progress" ADD "loyaltyProjectId" integer NOT NULL`);
        await queryRunner.query(`DROP INDEX "public"."IDX_284132ec8b1801a20c6563dba9"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_77283dd1d33a13dce53966317b"`);
        await queryRunner.query(`DROP TABLE "quest_project_partner_projects_partner_project"`);
        await queryRunner.query(`DROP TABLE "quest_project_progress"`);
        await queryRunner.query(`DROP TABLE "quest_project"`);
        await queryRunner.query(`DROP TABLE "quest_task"`);
        await queryRunner.query(`DROP TYPE "public"."quest_task_type_enum"`);
    }

}

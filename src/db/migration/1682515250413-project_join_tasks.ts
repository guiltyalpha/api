import {MigrationInterface, QueryRunner} from "typeorm";

export class ProjectJoinTasks1682515250413 implements MigrationInterface {
    name = 'ProjectJoinTasks1682515250413'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "twitter_user" DROP CONSTRAINT "FK_a06b29eca647894493219871ff2"`);
        await queryRunner.query(`ALTER TABLE "participation" DROP CONSTRAINT "IDX_0a493aaf87511dfdc3220389ef"`);
        await queryRunner.query(`ALTER TABLE "candidate" DROP CONSTRAINT "IDX_2420753f47474eb54a27befe25"`);
        await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "analytics_id" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "analytics_id" SET DEFAULT uuid_generate_v4()`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_0a493aaf87511dfdc3220389ef" ON "participation" ("saleId", "investorId") `);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_2420753f47474eb54a27befe25" ON "candidate" ("projectId", "investorId") `);
        await queryRunner.query(`ALTER TABLE "quest_task" ADD CONSTRAINT "FK_4eee503484470041147d0ce8743" FOREIGN KEY ("projectId") REFERENCES "quest_project"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "quest_progress" ADD CONSTRAINT "FK_eea73369dab67c2fc8f6f32ff5f" FOREIGN KEY ("questProjectId") REFERENCES "quest_project"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "quest_progress" ADD CONSTRAINT "FK_e6bcb2d5aac8c60d38f67f32dec" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "quest_progress" ADD CONSTRAINT "FK_10785cadc116b8b365706f273df" FOREIGN KEY ("taskId") REFERENCES "quest_task"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "twitter_user" ADD CONSTRAINT "FK_7d673244a5384aa7a51f7fb22be" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        // await queryRunner.query(`ALTER TABLE "quest_completed_twitter_unlimited_tasks" ADD CONSTRAINT "FK_dbee63f3eb30376e8570d33dcb5" FOREIGN KEY ("questProgressId") REFERENCES "quest_progress"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        // await queryRunner.query(`ALTER TABLE "quest_completed_twitter_unlimited_tasks" ADD CONSTRAINT "FK_6221d374f6ea46431ca2cad44f8" FOREIGN KEY ("loyaltyTaskId") REFERENCES "quest_task"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        // await queryRunner.query(`ALTER TABLE "quest_completed_twitter_unlimited_tasks" ADD CONSTRAINT "FK_418844a22b54b7e815f5ba589b1" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        // await queryRunner.query(`ALTER TABLE "suggestion" ADD CONSTRAINT "FK_3c3e6d88ccc72c68ca8573e82fa" FOREIGN KEY ("investorId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        // await queryRunner.query(`ALTER TABLE "suggestion" ADD CONSTRAINT "FK_c3b849b4678fbfeaf1fbfae6b2c" FOREIGN KEY ("loyaltyTaskId") REFERENCES "quest_task"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        // await queryRunner.query(`ALTER TABLE "suggestion" ADD CONSTRAINT "FK_c45a4dcc1fce4d832321b6a1237" FOREIGN KEY ("loyaltyProjectProgressId") REFERENCES "quest_progress"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        // await queryRunner.query(`ALTER TABLE "suggestion" ADD CONSTRAINT "FK_6081a5e3fd23bbca0cb5128f874" FOREIGN KEY ("questProgressId") REFERENCES "quest_progress"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        // await queryRunner.query(`ALTER TABLE "quest_completed_tasks" ADD CONSTRAINT "FK_452316b7480bb582af6a523ec58" FOREIGN KEY ("questProgressId") REFERENCES "quest_progress"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "quest_completed_tasks" ADD CONSTRAINT "FK_77851de67acd91d94488ea85a9e" FOREIGN KEY ("loyaltyTaskId") REFERENCES "quest_task"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "quest_project_partner_projects_partner_project" ADD CONSTRAINT "FK_77283dd1d33a13dce53966317bb" FOREIGN KEY ("questProjectId") REFERENCES "quest_project"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "quest_project_partner_projects_partner_project" ADD CONSTRAINT "FK_284132ec8b1801a20c6563dba9b" FOREIGN KEY ("partnerProjectId") REFERENCES "partner_project"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "quest_project_partner_projects_partner_project" DROP CONSTRAINT "FK_284132ec8b1801a20c6563dba9b"`);
        await queryRunner.query(`ALTER TABLE "quest_project_partner_projects_partner_project" DROP CONSTRAINT "FK_77283dd1d33a13dce53966317bb"`);
        await queryRunner.query(`ALTER TABLE "quest_completed_tasks" DROP CONSTRAINT "FK_77851de67acd91d94488ea85a9e"`);
        await queryRunner.query(`ALTER TABLE "quest_completed_tasks" DROP CONSTRAINT "FK_452316b7480bb582af6a523ec58"`);
        await queryRunner.query(`ALTER TABLE "suggestion" DROP CONSTRAINT "FK_6081a5e3fd23bbca0cb5128f874"`);
        await queryRunner.query(`ALTER TABLE "suggestion" DROP CONSTRAINT "FK_c45a4dcc1fce4d832321b6a1237"`);
        await queryRunner.query(`ALTER TABLE "suggestion" DROP CONSTRAINT "FK_c3b849b4678fbfeaf1fbfae6b2c"`);
        await queryRunner.query(`ALTER TABLE "suggestion" DROP CONSTRAINT "FK_3c3e6d88ccc72c68ca8573e82fa"`);
        await queryRunner.query(`ALTER TABLE "quest_completed_twitter_unlimited_tasks" DROP CONSTRAINT "FK_418844a22b54b7e815f5ba589b1"`);
        await queryRunner.query(`ALTER TABLE "quest_completed_twitter_unlimited_tasks" DROP CONSTRAINT "FK_6221d374f6ea46431ca2cad44f8"`);
        await queryRunner.query(`ALTER TABLE "quest_completed_twitter_unlimited_tasks" DROP CONSTRAINT "FK_dbee63f3eb30376e8570d33dcb5"`);
        await queryRunner.query(`ALTER TABLE "twitter_user" DROP CONSTRAINT "FK_7d673244a5384aa7a51f7fb22be"`);
        await queryRunner.query(`ALTER TABLE "quest_progress" DROP CONSTRAINT "FK_10785cadc116b8b365706f273df"`);
        await queryRunner.query(`ALTER TABLE "quest_progress" DROP CONSTRAINT "FK_e6bcb2d5aac8c60d38f67f32dec"`);
        await queryRunner.query(`ALTER TABLE "quest_progress" DROP CONSTRAINT "FK_eea73369dab67c2fc8f6f32ff5f"`);
        await queryRunner.query(`ALTER TABLE "quest_task" DROP CONSTRAINT "FK_4eee503484470041147d0ce8743"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_2420753f47474eb54a27befe25"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_0a493aaf87511dfdc3220389ef"`);
        await queryRunner.query(`ALTER TABLE "localization" ALTER COLUMN "fieldType" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "updatedAt" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "createdAt" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "analytics_id" DROP DEFAULT`);
        await queryRunner.query(`CREATE SEQUENCE IF NOT EXISTS "user_analytics_id_seq" OWNED BY "user"."analytics_id"`);
        await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "analytics_id" SET DEFAULT nextval('"user_analytics_id_seq"')`);
        await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "analytics_id" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "quest_progress" ALTER COLUMN "questProjectId" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "quest_progress" ALTER COLUMN "body" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "quest_progress" ALTER COLUMN "pointsPerRetweet" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "quest_progress" ALTER COLUMN "pointsPerLike" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "quest_progress" ALTER COLUMN "earnedAdditionalPoints" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "quest_progress" ALTER COLUMN "taskId" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "quest_progress" ALTER COLUMN "userId" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "quest_progress" ALTER COLUMN "questId" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "quest_project" ALTER COLUMN "visible" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "quest_project" ALTER COLUMN "featured" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "quest_project" ALTER COLUMN "complited" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "quest_project" ALTER COLUMN "tokensAmount" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "quest_project" ALTER COLUMN "socialDescription" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "quest_project" ALTER COLUMN "projectDescription" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "quest_project" ALTER COLUMN "projectName" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "quest_task" ALTER COLUMN "projectId" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "quest_task" ALTER COLUMN "body" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "quest_task" ALTER COLUMN "type" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "quest_task" ALTER COLUMN "points" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "quest_task" ALTER COLUMN "title" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "candidate" ADD CONSTRAINT "IDX_2420753f47474eb54a27befe25" UNIQUE ("investorId", "projectId")`);
        await queryRunner.query(`ALTER TABLE "participation" ADD CONSTRAINT "IDX_0a493aaf87511dfdc3220389ef" UNIQUE ("saleId", "investorId")`);
        await queryRunner.query(`ALTER TABLE "twitter_user" ADD CONSTRAINT "FK_a06b29eca647894493219871ff2" FOREIGN KEY ("userId") REFERENCES "investor"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

}

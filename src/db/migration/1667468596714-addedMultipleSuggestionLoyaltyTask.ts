import {MigrationInterface, QueryRunner} from "typeorm";

export class addedMultipleSuggestionLoyaltyTask1667468596714 implements MigrationInterface {
    name = 'addedMultipleSuggestionLoyaltyTask1667468596714'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "suggestion" ADD "investorId" integer NOT NULL`);
        await queryRunner.query(`ALTER TABLE "suggestion" ADD "loyaltyTaskId" integer NOT NULL`);
        await queryRunner.query(`ALTER TABLE "suggestion" ADD CONSTRAINT "FK_3c3e6d88ccc72c68ca8573e82fa" FOREIGN KEY ("investorId") REFERENCES "investor"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "suggestion" ADD CONSTRAINT "FK_c3b849b4678fbfeaf1fbfae6b2c" FOREIGN KEY ("loyaltyTaskId") REFERENCES "loyalty_task"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "suggestion" DROP CONSTRAINT "FK_c3b849b4678fbfeaf1fbfae6b2c"`);
        await queryRunner.query(`ALTER TABLE "suggestion" DROP CONSTRAINT "FK_3c3e6d88ccc72c68ca8573e82fa"`);
        await queryRunner.query(`ALTER TABLE "suggestion" DROP COLUMN "loyaltyTaskId"`);
        await queryRunner.query(`ALTER TABLE "suggestion" DROP COLUMN "investorId"`);
    }

}

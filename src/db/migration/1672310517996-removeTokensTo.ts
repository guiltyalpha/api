import {MigrationInterface, QueryRunner} from "typeorm";

export class removeTokensTo1672310517996 implements MigrationInterface {
    name = 'removeTokensTo1672310517996'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "referral_ranks_rule" DROP COLUMN "tokensTo"`);
        await queryRunner.query(`ALTER TABLE "investor_levels_rule" DROP COLUMN "tokensTo"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "investor_levels_rule" ADD "tokensTo" numeric NOT NULL`);
        await queryRunner.query(`ALTER TABLE "referral_ranks_rule" ADD "tokensTo" numeric NOT NULL`);
    }

}

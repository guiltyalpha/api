import { MigrationInterface, QueryRunner } from 'typeorm';

export class onDeleteCascade implements MigrationInterface {
  name = 'onDeleteCascade1696861994846';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "contract" ADD CONSTRAINT "FK_1a696776d2fd23b72c88c9e13e2" FOREIGN KEY ("investorId") REFERENCES "investor"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "loyalty_reward" ADD CONSTRAINT "FK_4ddd91337dea6ed3016c2d7a7bf" FOREIGN KEY ("loyaltyProjectId") REFERENCES "loyalty_project"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "loyalty_reward" ADD CONSTRAINT "FK_2ad717a54f3f7ff827cc71e654e" FOREIGN KEY ("contractId") REFERENCES "contract"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "nft" ADD CONSTRAINT "FK_56837dbd73abdd996108e955162" FOREIGN KEY ("contractId") REFERENCES "contract"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "notification" ADD CONSTRAINT "FK_31c39aff3b1d7a320ad585591f8" FOREIGN KEY ("investorId") REFERENCES "investor"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "experience_progress" ADD CONSTRAINT "FK_da0ec5f48c95f6d65eeb983a81d" FOREIGN KEY ("experienceTaskId") REFERENCES "experience_task"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "onchain_transactions_history" ADD CONSTRAINT "FK_63b8ffa1494cb7aba1baeca7905" FOREIGN KEY ("loyaltyRewardId") REFERENCES "loyalty_reward"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "partner_project_loyalty_projects_loyalty_project" ADD CONSTRAINT "FK_ad7f24fd62df3b0785195e61507" FOREIGN KEY ("partnerProjectId") REFERENCES "partner_project"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "partner_project_loyalty_projects_loyalty_project" ADD CONSTRAINT "FK_a13971b412ab4b6c5d029d3011a" FOREIGN KEY ("loyaltyProjectId") REFERENCES "loyalty_project"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "partner_project_loyalty_projects_loyalty_project" DROP CONSTRAINT "FK_a13971b412ab4b6c5d029d3011a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "partner_project_loyalty_projects_loyalty_project" DROP CONSTRAINT "FK_ad7f24fd62df3b0785195e61507"`,
    );
    await queryRunner.query(
      `ALTER TABLE "onchain_transactions_history" DROP CONSTRAINT "FK_63b8ffa1494cb7aba1baeca7905"`,
    );
    await queryRunner.query(`ALTER TABLE "experience_progress" DROP CONSTRAINT "FK_da0ec5f48c95f6d65eeb983a81d"`);
    await queryRunner.query(`ALTER TABLE "notification" DROP CONSTRAINT "FK_31c39aff3b1d7a320ad585591f8"`);
    await queryRunner.query(`ALTER TABLE "nft" DROP CONSTRAINT "FK_56837dbd73abdd996108e955162"`);
    await queryRunner.query(`ALTER TABLE "loyalty_reward" DROP CONSTRAINT "FK_2ad717a54f3f7ff827cc71e654e"`);
    await queryRunner.query(`ALTER TABLE "loyalty_reward" DROP CONSTRAINT "FK_4ddd91337dea6ed3016c2d7a7bf"`);
    await queryRunner.query(`ALTER TABLE "contract" DROP CONSTRAINT "FK_1a696776d2fd23b72c88c9e13e2"`);
  }
}

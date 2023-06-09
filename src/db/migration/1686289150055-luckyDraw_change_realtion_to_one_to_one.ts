import { MigrationInterface, QueryRunner } from 'typeorm';

export class LuckyDrawChangeRealtionToOneToOne1686289150055 implements MigrationInterface {
  name = 'luckyDrawChangeRealtionToOneToOne1686289150055';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "lucky_draw_progress" DROP CONSTRAINT "FK_22be60cde82ab61d565d2067d80"`);
    await queryRunner.query(`ALTER TABLE "lucky_draw_progress" DROP CONSTRAINT "FK_8bbbc85bf249dd7e03ad3f62985"`);
    await queryRunner.query(
      `ALTER TABLE "lucky_draw_progress" ADD CONSTRAINT "UQ_22be60cde82ab61d565d2067d80" UNIQUE ("loyaltyProjectId")`,
    );
    await queryRunner.query(
      `ALTER TABLE "lucky_draw_progress" ADD CONSTRAINT "UQ_8bbbc85bf249dd7e03ad3f62985" UNIQUE ("investorId")`,
    );
    await queryRunner.query(
      `ALTER TABLE "lucky_draw_progress" ADD CONSTRAINT "FK_22be60cde82ab61d565d2067d80" FOREIGN KEY ("loyaltyProjectId") REFERENCES "loyalty_project"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "lucky_draw_progress" ADD CONSTRAINT "FK_8bbbc85bf249dd7e03ad3f62985" FOREIGN KEY ("investorId") REFERENCES "investor"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "lucky_draw_progress" DROP CONSTRAINT "FK_8bbbc85bf249dd7e03ad3f62985"`);
    await queryRunner.query(`ALTER TABLE "lucky_draw_progress" DROP CONSTRAINT "FK_22be60cde82ab61d565d2067d80"`);
    await queryRunner.query(`ALTER TABLE "lucky_draw_progress" DROP CONSTRAINT "UQ_8bbbc85bf249dd7e03ad3f62985"`);
    await queryRunner.query(`ALTER TABLE "lucky_draw_progress" DROP CONSTRAINT "UQ_22be60cde82ab61d565d2067d80"`);
    await queryRunner.query(
      `ALTER TABLE "lucky_draw_progress" ADD CONSTRAINT "FK_8bbbc85bf249dd7e03ad3f62985" FOREIGN KEY ("investorId") REFERENCES "investor"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "lucky_draw_progress" ADD CONSTRAINT "FK_22be60cde82ab61d565d2067d80" FOREIGN KEY ("loyaltyProjectId") REFERENCES "loyalty_project"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }
}

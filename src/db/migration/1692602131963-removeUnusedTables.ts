import { MigrationInterface, QueryRunner } from 'typeorm';

export class removeUnusedTables1692602131963 implements MigrationInterface {
  name = 'removeUnusedTables1692602131963';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS personal_data;`);
    await queryRunner.query(`DROP TABLE IF EXISTS social_task;`);
    await queryRunner.query(`DROP TABLE IF EXISTS project;`);
    await queryRunner.query(`DROP TABLE IF EXISTS participation;`);
    await queryRunner.query(`DROP TABLE IF EXISTS hero_section;`);
    await queryRunner.query(`DROP TABLE IF EXISTS candidate;`);
    await queryRunner.query(`DROP TABLE IF EXISTS sale;`);
    await queryRunner.query(`DROP TABLE IF EXISTS participation;`);
    await queryRunner.query(`DROP TABLE IF EXISTS deploy_history;`);
    await queryRunner.query(`DROP TABLE IF EXISTS browser_data;`);
    await queryRunner.query(`DROP TABLE IF EXISTS botometer_requests;`);
  }

  // eslint-disable-next-line @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}

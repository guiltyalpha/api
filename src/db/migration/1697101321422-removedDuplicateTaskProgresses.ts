import { MigrationInterface, QueryRunner, getRepository } from 'typeorm';
import { TaskProgress } from '../entity';

export class removedDuplicateTaskProgresses1697101321422 implements MigrationInterface {
  name = 'removedDuplicateTaskProgresses1697101321422';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const repository = getRepository(TaskProgress);

    const duplicateRows = await repository
      .createQueryBuilder()
      .select(['"loyaltyTaskId"', '"investorId"', '"loyaltyProjectId"'])
      .addSelect('MIN(id) as id') // Keep the row with the minimum ID
      .groupBy('"loyaltyTaskId", "investorId", "loyaltyProjectId"')
      .having('COUNT(*) > 1')
      .getRawMany();

    for (const row of duplicateRows) {
      // Delete duplicate rows except for the one with the minimum ID
      await repository.delete({ id: row.id });
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // No need to revert this migration
  }
}

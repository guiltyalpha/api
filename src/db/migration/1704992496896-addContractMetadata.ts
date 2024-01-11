import { MigrationInterface, QueryRunner } from 'typeorm';

export class addContractMetadata1704992496896 implements MigrationInterface {
  name = 'addContractMetadata1704992496896';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "contract" ADD "metadata" jsonb NOT NULL DEFAULT '{"scores":0,"votes":{"up":0,"down":0},"isContractVerified":false,"isHoneypot":false,"tax":{"buy":0,"sell":0},"description":"","auditsLink":""}'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "contract" DROP COLUMN "metadata"`);
  }
}

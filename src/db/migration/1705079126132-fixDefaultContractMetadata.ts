import { MigrationInterface, QueryRunner } from 'typeorm';

export class fixDefaultContractMetadata1705079126132 implements MigrationInterface {
  name = 'fixDefaultContractMetadata1705079126132';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "contract" ALTER COLUMN "metadata" SET DEFAULT '{"scores":0,"votes":{"up":1,"down":1},"isContractVerified":false,"isHoneypot":false,"tax":{"buy":0,"sell":0},"description":"","auditsLink":""}'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "contract" ALTER COLUMN "metadata" SET DEFAULT '{"tax": {"buy": 0, "sell": 0}, "votes": {"up": 0, "down": 0}, "scores": 0, "auditsLink": "", "isHoneypot": false, "description": "", "isContractVerified": false}'`,
    );
  }
}

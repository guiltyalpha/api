import {MigrationInterface, QueryRunner} from "typeorm";

export class tradingLoyaltyProject1676623538121 implements MigrationInterface {
    name = 'tradingLoyaltyProject1676623538121'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "trading_loyalty_projects" ("id" SERIAL NOT NULL, "loyaltyProjectId" integer NOT NULL, "updatedDate" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_d3f7b34394c2f0b700010418d0d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "quest_progress" ADD "createdDate" TIMESTAMP NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "trading_loyalty_projects" ADD CONSTRAINT "FK_d24b7751fc41dd813ec8156c16b" FOREIGN KEY ("loyaltyProjectId") REFERENCES "loyalty_project"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "trading_loyalty_projects" DROP CONSTRAINT "FK_d24b7751fc41dd813ec8156c16b"`);
        await queryRunner.query(`ALTER TABLE "quest_progress" DROP COLUMN "createdDate"`);
        await queryRunner.query(`DROP TABLE "trading_loyalty_projects"`);
    }

}

import {MigrationInterface, QueryRunner} from "typeorm";

export class init1675445251041 implements MigrationInterface {
    name = 'init1675445251041'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "localization" ("id" SERIAL NOT NULL, "objKey" character varying, "body" character varying, "lang" character varying NOT NULL, "loyaltyTaskId" integer NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_660870960a68bff85eb121bfd8a" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "localization" ADD CONSTRAINT "FK_002ca417f2db8568851e2d48e1c" FOREIGN KEY ("loyaltyTaskId") REFERENCES "loyalty_task"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "localization" DROP CONSTRAINT "FK_002ca417f2db8568851e2d48e1c"`);
        await queryRunner.query(`DROP TABLE "localization"`);
    }

}

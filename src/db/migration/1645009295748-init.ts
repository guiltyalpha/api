import {MigrationInterface, QueryRunner} from "typeorm";

export class init1645009295748 implements MigrationInterface {
    name = 'init1645009295748'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "presale" ("id" SERIAL NOT NULL, "visible" boolean NOT NULL DEFAULT true, "projectName" character varying NOT NULL, "tokenSymbol" character varying NOT NULL, "presaleType" character varying NOT NULL, "presaleAddress" character varying NOT NULL, "tokenAddress" character varying, "totalSupply" integer NOT NULL, "backgroundImage" character varying NOT NULL, "avatar" character varying NOT NULL, "status" character varying NOT NULL, "subscribeStartAt" TIMESTAMP, "subscribeEndAt" TIMESTAMP, "creatorName" character varying NOT NULL, "media" jsonb NOT NULL, "projectDescription" character varying NOT NULL, "hardCap" numeric NOT NULL, "raised" numeric NOT NULL DEFAULT '0', "vesting" character varying NOT NULL, "presaleCurrency" character varying NOT NULL, "accessType" character varying NOT NULL, "minAllocation" character varying NOT NULL, "maxAllocation" character varying NOT NULL, "presaleStartAt" TIMESTAMP, "presaleEndAt" TIMESTAMP, "tierCondition" jsonb NOT NULL, CONSTRAINT "PK_1d6954a97caaa5e1ce29dfd3a19" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "presale"`);
    }

}
